import React, { useCallback, useRef, useState } from 'react';
import { Globe, Receipt, Shield, Volume2, VolumeX } from 'lucide-react';
import { DropZone, type GeneratePayload } from './components/DropZone';
import { ErrorBanner } from './components/ErrorBanner';
import { PresetBar } from './components/PresetBar';
import { ThermalReceipt } from './components/ThermalReceipt';
import { PRESET_SCENARIOS, type PresetScenario } from './data/presets';
import { parseChatFile, parseRawPaste } from './lib/parsers';
import {
  playRegisterClick,
  playTearAndStamp,
  playThermalPrintStart,
} from './lib/printerSfx';
import { normalizeReceiptAnalysis } from './lib/redaction';
import { anonymizeAndSample } from './lib/sampler';
import { buildLocalFallbackReceipt, computeLocalStats } from './lib/stats';
import type {
  LocalStats,
  PrivacyMode,
  ReceiptAnalysis,
  ReceiptLanguage,
  RoastLens,
} from './types/receipt';

interface ApiErrorState {
  code?: string;
  message: string;
  hasLocalFallback: boolean;
}

interface SavedCustomReceiptState {
  receipt: ReceiptAnalysis;
  localStats: LocalStats | null;
  displayNames?: { personA: string; personB: string };
  lastPayload: GeneratePayload;
}

export const App: React.FC = () => {
  const defaultPreset = PRESET_SCENARIOS[0];

  const [activePresetId, setActivePresetId] = useState<string | null>(defaultPreset.id);
  const [activeTab, setActiveTab] = useState<'screenshots' | 'text'>('screenshots');
  const [selectedLens, setSelectedLens] = useState<RoastLens>('classic');
  const [language, setLanguage] = useState<ReceiptLanguage>('zh');
  const [privacyMode, setPrivacyMode] = useState<PrivacyMode>('inside_joke');
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('dm-receipt-sfx');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [receipt, setReceipt] = useState<ReceiptAnalysis>(defaultPreset.cachedReceipt);
  const [localStats, setLocalStats] = useState<LocalStats | null>(defaultPreset.localStats);
  const [displayNames, setDisplayNames] = useState<
    { personA: string; personB: string } | undefined
  >(defaultPreset.displayNames);

  const [savedCustom, setSavedCustom] = useState<SavedCustomReceiptState | null>(null);
  const [presetCustomPrinted, setPresetCustomPrinted] = useState<boolean>(false);
  const [lastAttemptPayload, setLastAttemptPayload] = useState<GeneratePayload | null>(null);
  const [blockingError, setBlockingError] = useState<{ code?: string; message: string } | null>(
    null,
  );
  const [printCount, setPrintCount] = useState<number>(0);
  const [printedAtTime, setPrintedAtTime] = useState<string | null>(null);
  const [pendingUploadSummary, setPendingUploadSummary] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [apiError, setApiError] = useState<ApiErrorState | null>(null);

  const receiptPaneRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const toggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    try {
      window.localStorage.setItem('dm-receipt-sfx', String(next));
    } catch {
      // Ignore storage error
    }
    if (next) playRegisterClick(true);
  };

  const handlePendingChange = useCallback((hasPending: boolean, summary: string) => {
    setPendingUploadSummary(hasPending ? summary : '');
  }, []);

  const applyLanguageSwitch = (nextLang: ReceiptLanguage) => {
    setLanguage(nextLang);
    if (activePresetId && !presetCustomPrinted) {
      const preset = PRESET_SCENARIOS.find((p) => p.id === activePresetId);
      if (preset) {
        setReceipt(nextLang === 'zh' ? preset.zhCachedReceipt : preset.cachedReceipt);
        setDisplayNames(nextLang === 'zh' ? preset.zhDisplayNames : preset.displayNames);
      }
    }
  };

  const handleSelectPreset = (preset: PresetScenario) => {
    playRegisterClick(sfxEnabled);
    setActivePresetId(preset.id);
    setPresetCustomPrinted(false);
    setReceipt(language === 'zh' ? preset.zhCachedReceipt : preset.cachedReceipt);
    setLocalStats(preset.localStats);
    setDisplayNames(language === 'zh' ? preset.zhDisplayNames : preset.displayNames);
    setApiError(null);
    setBlockingError(null);
  };

  const handleRestoreCustomReceipt = () => {
    if (!savedCustom) return;
    setActivePresetId(null);
    setReceipt(savedCustom.receipt);
    setLocalStats(savedCustom.localStats);
    setDisplayNames(savedCustom.displayNames);
    setApiError(null);
    setBlockingError(null);
  };

  const handleCancelGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort('USER_CANCELLED');
    }
  };

  const scrollToReceiptOnMobile = () => {
    if (window.innerWidth < 1024 && receiptPaneRef.current) {
      receiptPaneRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const runReceiptGeneration = async (
    payload: GeneratePayload,
    options?: { preservePresetId?: string | null },
  ) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    // Hard client-side 29s ceiling so the browser never hangs indefinitely
    const clientTimeoutId = window.setTimeout(() => controller.abort('CLIENT_TIMEOUT'), 29_000);

    setLastAttemptPayload(payload);
    setIsLoading(true);
    setApiError(null);
    setBlockingError(null);
    playThermalPrintStart(sfxEnabled);
    scrollToReceiptOnMobile();

    const targetPresetId =
      options?.preservePresetId !== undefined ? options.preservePresetId : null;

    let computedStats: LocalStats | null = null;
    let computedNames: { personA: string; personB: string } | undefined;

    try {
      let requestBody: Record<string, unknown>;

      if (payload.mode === 'text') {
        const parsedResult = payload.uploadedFile
          ? await parseChatFile(payload.uploadedFile)
          : { messages: parseRawPaste(payload.rawText), sourceType: 'paste' as const };

        if (parsedResult.messages.length === 0) {
          const emptyMsg =
            payload.language === 'zh'
              ? '没有检测到有效的聊天内容，请至少粘贴 2 行对话！'
              : 'Could not detect any chat messages in your input. Paste at least 2 lines or try a preset demo!';
          setApiError({
            code: 'EMPTY_CHAT',
            message: emptyMsg,
            hasLocalFallback: false,
          });
          setBlockingError({ code: 'EMPTY_CHAT', message: emptyMsg });
          return;
        }

        const { stats, displayNames: names } = computeLocalStats(
          parsedResult.messages,
          parsedResult.sourceType,
        );
        const { sampledTranscript } = anonymizeAndSample(parsedResult.messages, 120, 11500);

        computedStats = stats;
        computedNames = names;

        requestBody = {
          mode: 'text',
          lens: payload.lens,
          language: payload.language,
          privacyMode: payload.privacyMode,
          localStats: stats,
          sampledTranscript,
        };
      } else {
        requestBody = {
          mode: 'screenshots',
          lens: payload.lens,
          language: payload.language,
          privacyMode: payload.privacyMode,
          images: payload.screenshots.map((s) => s.dataUrl),
        };
      }

      const res = await fetch('/api/analyze', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data || data.error_code) {
        const errCode = data?.error_code || `HTTP_${res.status}`;
        const errMsg =
          data?.message ||
          (payload.language === 'zh'
            ? 'AI 收银机连接超时或繁忙，本次新小票未生成，请点击「立即重试」！'
            : 'Cashier register hit a temporary snag. Click Retry or try a preset demo!');

        if (computedStats) {
          const fallbackReceipt = buildLocalFallbackReceipt(computedStats, payload.lens);
          setActivePresetId(targetPresetId);
          setReceipt(fallbackReceipt);
          setLocalStats(computedStats);
          setDisplayNames(computedNames);
          setPrintCount((c) => c + 1);
          setPrintedAtTime(new Date().toTimeString().slice(0, 8));
          playTearAndStamp(sfxEnabled);

          if (!targetPresetId) {
            setSavedCustom({
              receipt: fallbackReceipt,
              localStats: computedStats,
              displayNames: computedNames,
              lastPayload: payload,
            });
          }

          setApiError({
            code: errCode,
            message: errMsg,
            hasLocalFallback: true,
          });
        } else {
          // Screenshot mode has no local text transcript fallback -> MUST show unmistakable blocking modal on receipt!
          setApiError({
            code: errCode,
            message: errMsg,
            hasLocalFallback: false,
          });
          setBlockingError({ code: errCode, message: errMsg });
        }
        return;
      }

      const normalized = normalizeReceiptAnalysis(
        data.receipt ?? data,
        computedStats ?? undefined,
        payload.language,
      );
      normalized.cashier_lens = payload.lens;
      normalized.privacy_mode = payload.privacyMode;

      setActivePresetId(targetPresetId);
      if (targetPresetId) setPresetCustomPrinted(true);
      setReceipt(normalized);
      setLocalStats(computedStats);
      setDisplayNames(computedNames);
      setPrintCount((c) => c + 1);
      setPrintedAtTime(new Date().toTimeString().slice(0, 8));
      setBlockingError(null);
      playTearAndStamp(sfxEnabled);

      if (!targetPresetId) {
        setSavedCustom({
          receipt: normalized,
          localStats: computedStats,
          displayNames: computedNames,
          lastPayload: payload,
        });
      }
    } catch (err) {
      const abortReason = controller.signal.aborted ? controller.signal.reason : null;
      const isUserCancel = abortReason === 'USER_CANCELLED';
      const isClientTimeout =
        abortReason === 'CLIENT_TIMEOUT' || (err instanceof Error && err.name === 'AbortError');

      const code = isUserCancel
        ? 'CANCELLED'
        : isClientTimeout
          ? 'REQUEST_TIMEOUT'
          : 'NETWORK_ERROR';

      const msg = isUserCancel
        ? payload.language === 'zh'
          ? '你已手动取消本次打印等待。随时可点「立即重试」重新生成！'
          : 'Generation cancelled. Click Retry anytime to print again!'
        : isClientTimeout
          ? payload.language === 'zh'
            ? '等待超过 29 秒已自动熔断（多图上传网络波动或免费节点拥堵）！本次未覆盖旧小票，请点击「立即重试」。'
            : 'Timed out after 29s due to network congestion. Click Retry!'
          : err instanceof Error
            ? err.message
            : 'Could not reach the receipt printer.';

      if (computedStats && !isUserCancel) {
        const fallbackReceipt = buildLocalFallbackReceipt(computedStats, payload.lens);
        setActivePresetId(targetPresetId);
        setReceipt(fallbackReceipt);
        setLocalStats(computedStats);
        setDisplayNames(computedNames);
        setPrintCount((c) => c + 1);
        setPrintedAtTime(new Date().toTimeString().slice(0, 8));
        playTearAndStamp(sfxEnabled);
        setApiError({
          code,
          message: msg,
          hasLocalFallback: true,
        });
      } else {
        setApiError({
          code,
          message: msg,
          hasLocalFallback: false,
        });
        setBlockingError({ code, message: msg });
      }
    } finally {
      window.clearTimeout(clientTimeoutId);
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
      }
    }
  };

  // Re-print either the user's last uploaded chat OR the active preset in the newly selected Cashier Style!
  const handlePrivacyModeSwitch = (nextMode: PrivacyMode) => {
    setPrivacyMode(nextMode);
    // If user already printed their own chat receipt, immediately re-print in the newly chosen privacy mode!
    if (activePresetId === null && savedCustom && !isLoading && nextMode !== (receipt.privacy_mode || 'inside_joke')) {
      runReceiptGeneration(
        {
          ...savedCustom.lastPayload,
          lens: selectedLens,
          language,
          privacyMode: nextMode,
        },
        { preservePresetId: null },
      );
    }
  };
  const currentReceiptLens = receipt.cashier_lens || 'classic';
  const currentPrivacyMode = receipt.privacy_mode || 'inside_joke';
  const canReprintCustom =
    activePresetId === null &&
    savedCustom !== null &&
    (selectedLens !== currentReceiptLens || privacyMode !== currentPrivacyMode);
  const activePresetObj = PRESET_SCENARIOS.find((p) => p.id === activePresetId) || null;
  const canReprintActivePreset =
    activePresetObj !== null &&
    !pendingUploadSummary &&
    selectedLens !== currentReceiptLens;

  const handleReprintWithSelectedLens = () => {
    if (canReprintCustom && savedCustom) {
      runReceiptGeneration(
        {
          ...savedCustom.lastPayload,
          lens: selectedLens,
          language,
          privacyMode,
        },
        { preservePresetId: null },
      );
      return;
    }

    if (canReprintActivePreset && activePresetObj) {
      const namedTranscript = activePresetObj.sampleTranscript
        .replace(/\bPERSON_A\b/g, activePresetObj.displayNames.personA)
        .replace(/\bPERSON_B\b/g, activePresetObj.displayNames.personB);

      runReceiptGeneration(
        {
          mode: 'text',
          screenshots: [],
          rawText: namedTranscript,
          uploadedFile: null,
          lens: selectedLens,
          language,
          privacyMode,
        },
        { preservePresetId: activePresetObj.id },
      );
    }
  };

  const isZh = language === 'zh';

  return (
    <div className="min-h-screen bg-[#0E0F12] text-zinc-100">
      {/* Subtle Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-96 w-[650px] -translate-x-1/2 rounded-full bg-amber-400/[0.06] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        {/* Top Brand Header */}
        <header className="mb-6 flex flex-col items-start justify-between gap-3 border-b border-zinc-800/80 pb-5 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-300 text-zinc-950 shadow-[0_0_20px_rgba(252,211,77,0.3)]">
                <Receipt className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-mono text-xl font-black tracking-tight text-zinc-50 sm:text-2xl">
                  DM RECEIPT
                </h1>
                <p className="font-mono text-xs text-zinc-400">
                  {isZh
                    ? '把聊天截图打成多风格票据 & 关系人格侧写'
                    : 'Receiptify + Relationship Archetypes for Your Chats'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            {/* Printer Micro-SFX Mute/Unmute Switch */}
            <button
              type="button"
              data-testid="sfx-toggle"
              onClick={toggleSfx}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold transition-colors ${
                sfxEnabled
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:border-emerald-400'
                  : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
              }`}
              title={isZh ? '开关小票机按键与打印微音效' : 'Toggle tactile thermal printer sound effects'}
            >
              {sfxEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span>{sfxEnabled ? (isZh ? '打印机音效: 开' : 'Printer SFX: ON') : isZh ? '音效: 关' : 'SFX: OFF'}</span>
            </button>

            {/* Top Quick Language Pill */}
            <button
              type="button"
              onClick={() => {
                playRegisterClick(sfxEnabled);
                applyLanguageSwitch(language === 'en' ? 'zh' : 'en');
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-zinc-900 px-3 py-1 font-semibold text-amber-200 hover:border-amber-300"
              title="Switch UI & Receipt Output Language (Default EN for Shipmas Judges)"
            >
              <Globe className="h-3.5 w-3.5 text-amber-300" />
              <span>{isZh ? '语言: 中文小票 (切回 EN)' : 'Lang: EN (切换中文)'}</span>
            </button>

            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/90 px-3 py-1 text-zinc-300"
              title={
                isZh
                  ? '零数据库存储（截图会经无状态接口发给 AI 识别，不保存任何记录）'
                  : 'Zero database storage (screenshots are sent statelessly to an AI model for analysis and never stored)'
              }
            >
              <Shield className="h-3.5 w-3.5 text-emerald-400" />
              Zero Database · Stateless AI
            </span>

            <a
              href="https://github.com/Lbingyi"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="author-github-link"
              className="group inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 font-semibold text-amber-200 transition-all hover:border-amber-300 hover:bg-amber-300 hover:text-zinc-950 hover:shadow-[0_0_18px_rgba(252,211,77,0.35)]"
              title="Visit Lbingyi on GitHub"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
              <span>Lbingyi ↗</span>
            </a>
          </div>
        </header>

        {/* Above-the-Fold Instant Preset Bar (0ms, Offline-Ready) */}
        <PresetBar
          activePresetId={activePresetId}
          language={language}
          onSelectPreset={handleSelectPreset}
        />

        {/* Error Alert Banner (Deterministic data-testid="ai-error-banner") */}
        {apiError && (
          <div className="mt-5">
            <ErrorBanner
              errorCode={apiError.code}
              message={apiError.message}
              hasLocalFallback={apiError.hasLocalFallback}
              onSelectPreset={handleSelectPreset}
              onDismiss={() => setApiError(null)}
            />
          </div>
        )}

        {/* Main 2-Column Split: Left Input DropZone | Right Thermal Receipt */}
        <main className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="mb-3">
              <h2 className="font-mono text-sm font-bold uppercase tracking-wider text-zinc-200">
                {isZh ? '上传你的聊天记录打印专属小票' : 'Print Your Own Chat Receipt'}
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                {isZh
                  ? '上传 1–9 张聊天截图或导入聊天文本，一键破译潜台词、主动指数与你们的关系人格会员卡。'
                  : 'Drop 1–9 screenshots or parse a full chat archive locally to reveal your unspoken subtext, chaser ratio, and relationship archetype.'}
              </p>
            </div>

            <DropZone
              activeTab={activeTab}
              onTabChange={(tab) => {
                playRegisterClick(sfxEnabled);
                setActiveTab(tab);
              }}
              selectedLens={selectedLens}
              onSelectLens={setSelectedLens}
              language={language}
              onLanguageChange={(lang) => {
                playRegisterClick(sfxEnabled);
                applyLanguageSwitch(lang);
              }}
              privacyMode={privacyMode}
              onPrivacyModeChange={handlePrivacyModeSwitch}
              sfxEnabled={sfxEnabled}
              isLoading={isLoading}
              isShowingPreset={activePresetId !== null}
              onPendingChange={handlePendingChange}
              onGenerate={(payload) =>
                runReceiptGeneration(payload, { preservePresetId: null })
              }
            />
          </div>

          <div ref={receiptPaneRef} className="flex flex-col items-center lg:col-span-6">
            {apiError && (
              <div className="mb-4 w-full max-w-[435px] lg:hidden">
                <ErrorBanner
                  errorCode={apiError.code}
                  message={apiError.message}
                  hasLocalFallback={apiError.hasLocalFallback}
                  onSelectPreset={handleSelectPreset}
                  onDismiss={() => setApiError(null)}
                />
              </div>
            )}
            <ThermalReceipt
              receipt={receipt}
              localStats={localStats}
              explicitDisplayNames={displayNames}
              activeLens={selectedLens}
              activePrivacyMode={privacyMode}
              language={language}
              sfxEnabled={sfxEnabled}
              isLoading={isLoading}
              onCancelLoading={handleCancelGeneration}
              blockingError={blockingError}
              onRetryFailed={
                lastAttemptPayload
                  ? () =>
                      runReceiptGeneration(
                        {
                          ...lastAttemptPayload,
                          lens: selectedLens,
                          language,
                          privacyMode,
                        },
                        { preservePresetId: activePresetId },
                      )
                  : undefined
              }
              onDismissBlockingError={() => setBlockingError(null)}
              printCount={printCount}
              printedAtTime={printedAtTime}
              isPresetSample={activePresetId !== null}
              pendingUploadSummary={pendingUploadSummary}
              canReprintWithNewLens={canReprintCustom || canReprintActivePreset}
              onReprintWithLens={handleReprintWithSelectedLens}
              hasSavedCustomReceipt={savedCustom !== null}
              onRestoreCustomReceipt={handleRestoreCustomReceipt}
            />
          </div>
        </main>

        {/* Developer Footer Signature */}
        <footer className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-zinc-800/70 pt-5 font-mono text-xs text-zinc-500 sm:flex-row">
          <span>
            {isZh
              ? 'DM RECEIPT · 无数据库纯前端解析与无状态热敏小票机'
              : 'DM RECEIPT · Stateless Chat Receipt & Archetype Printer'}
          </span>
          <a
            href="https://github.com/Lbingyi"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-zinc-300 transition-colors hover:text-amber-300"
          >
            <span>Fork by</span>
            <strong className="font-bold text-amber-300">Lbingyi</strong>
            <span>· github.com/Lbingyi ↗ · Original by MRX (@MRX0E)</span>
          </a>
        </footer>
      </div>
    </div>
  );
};

export default App;
