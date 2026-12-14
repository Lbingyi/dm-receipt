import React, { useCallback, useRef, useState } from 'react';
import { Globe, Receipt, Shield, Sparkles, Volume2, VolumeX } from 'lucide-react';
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
  const [language, setLanguage] = useState<ReceiptLanguage>('en');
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
  const [pendingUploadSummary, setPendingUploadSummary] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [apiError, setApiError] = useState<ApiErrorState | null>(null);

  const receiptPaneRef = useRef<HTMLDivElement>(null);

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

  const handleSelectPreset = (preset: PresetScenario) => {
    playRegisterClick(sfxEnabled);
    setActivePresetId(preset.id);
    setReceipt(preset.cachedReceipt);
    setLocalStats(preset.localStats);
    setDisplayNames(preset.displayNames);
    setApiError(null);
  };

  const handleRestoreCustomReceipt = () => {
    if (!savedCustom) return;
    setActivePresetId(null);
    setReceipt(savedCustom.receipt);
    setLocalStats(savedCustom.localStats);
    setDisplayNames(savedCustom.displayNames);
    setApiError(null);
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
    setIsLoading(true);
    setApiError(null);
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
          setApiError({
            code: 'EMPTY_CHAT',
            message:
              payload.language === 'zh'
                ? '没有检测到有效的聊天内容，请至少粘贴 2 行对话！'
                : 'Could not detect any chat messages in your input. Paste at least 2 lines or try a preset demo!',
            hasLocalFallback: false,
          });
          setIsLoading(false);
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
          localStats: stats,
          sampledTranscript,
        };
      } else {
        requestBody = {
          mode: 'screenshots',
          lens: payload.lens,
          language: payload.language,
          images: payload.screenshots.map((s) => s.dataUrl),
        };
      }

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data || data.error_code) {
        const errCode = data?.error_code || `HTTP_${res.status}`;
        const errMsg =
          data?.message ||
          'Cashier register hit a temporary snag. Try a preset demo or check your local receipt below!';

        if (computedStats) {
          const fallbackReceipt = buildLocalFallbackReceipt(computedStats, payload.lens);
          setActivePresetId(targetPresetId);
          setReceipt(fallbackReceipt);
          setLocalStats(computedStats);
          setDisplayNames(computedNames);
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
          setApiError({
            code: errCode,
            message: errMsg,
            hasLocalFallback: false,
          });
        }
        return;
      }

      const normalized = normalizeReceiptAnalysis(
        data.receipt ?? data,
        computedStats ?? undefined,
      );
      normalized.cashier_lens = payload.lens;

      setActivePresetId(targetPresetId);
      setReceipt(normalized);
      setLocalStats(computedStats);
      setDisplayNames(computedNames);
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
      if (computedStats) {
        const fallbackReceipt = buildLocalFallbackReceipt(computedStats, payload.lens);
        setActivePresetId(targetPresetId);
        setReceipt(fallbackReceipt);
        setLocalStats(computedStats);
        setDisplayNames(computedNames);
        playTearAndStamp(sfxEnabled);
        setApiError({
          code: 'NETWORK_FALLBACK',
          message:
            err instanceof Error
              ? `${err.message} — Rendered your browser-computed stats receipt instead!`
              : 'Live AI endpoint unreachable — rendered your local stats receipt instead!',
          hasLocalFallback: true,
        });
      } else {
        setApiError({
          code: 'CLIENT_ERROR',
          message:
            err instanceof Error
              ? err.message
              : 'Could not reach the receipt printer. Try a preset demo above!',
          hasLocalFallback: false,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Re-print either the user's last uploaded chat OR the active preset in the newly selected Cashier Style!
  const currentReceiptLens = receipt.cashier_lens || 'classic';
  const canReprintCustom =
    activePresetId === null &&
    savedCustom !== null &&
    selectedLens !== currentReceiptLens;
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
                setLanguage((prev) => (prev === 'en' ? 'zh' : 'en'));
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-zinc-900 px-3 py-1 font-semibold text-amber-200 hover:border-amber-300"
              title="Switch UI & Receipt Output Language (Default EN for Shipmas Judges)"
            >
              <Globe className="h-3.5 w-3.5 text-amber-300" />
              <span>{isZh ? '语言: 中文小票 (切回 EN)' : 'Lang: EN (切换中文)'}</span>
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/90 px-3 py-1 text-zinc-300">
              <Shield className="h-3.5 w-3.5 text-emerald-400" />
              Zero Database
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              Merry Shipmas 2026
            </span>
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
                setLanguage(lang);
              }}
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
            <ThermalReceipt
              receipt={receipt}
              localStats={localStats}
              explicitDisplayNames={displayNames}
              activeLens={selectedLens}
              language={language}
              sfxEnabled={sfxEnabled}
              isLoading={isLoading}
              isPresetSample={activePresetId !== null}
              pendingUploadSummary={pendingUploadSummary}
              canReprintWithNewLens={canReprintCustom || canReprintActivePreset}
              onReprintWithLens={handleReprintWithSelectedLens}
              hasSavedCustomReceipt={savedCustom !== null}
              onRestoreCustomReceipt={handleRestoreCustomReceipt}
            />
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
