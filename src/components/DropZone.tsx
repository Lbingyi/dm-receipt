import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  FileArchive,
  FileText,
  Flame,
  Globe,
  Info,
  Loader2,
  Printer,
  Scissors,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import { ROAST_LENSES } from '../data/presets';
import { prepareScreenshot, type PreparedScreenshot } from '../lib/imagePrep';
import { playRegisterClick } from '../lib/printerSfx';
import type { PrivacyMode, ReceiptLanguage, RoastLens } from '../types/receipt';
import { PrivacyNotice } from './PrivacyNotice';

const MAX_SCREENSHOTS = 9;

export interface GeneratePayload {
  mode: 'screenshots' | 'text';
  screenshots: PreparedScreenshot[];
  rawText: string;
  uploadedFile: File | null;
  lens: RoastLens;
  language: ReceiptLanguage;
  privacyMode: PrivacyMode;
}

interface DropZoneProps {
  activeTab: 'screenshots' | 'text';
  onTabChange: (tab: 'screenshots' | 'text') => void;
  selectedLens: RoastLens;
  onSelectLens: (lens: RoastLens) => void;
  language: ReceiptLanguage;
  onLanguageChange: (lang: ReceiptLanguage) => void;
  privacyMode: PrivacyMode;
  onPrivacyModeChange: (mode: PrivacyMode) => void;
  sfxEnabled: boolean;
  isLoading: boolean;
  isShowingPreset: boolean;
  onPendingChange?: (hasPendingInput: boolean, summaryLabel: string) => void;
  onGenerate: (payload: GeneratePayload) => void;
}

export const DropZone: React.FC<DropZoneProps> = ({
  activeTab,
  onTabChange,
  selectedLens,
  onSelectLens,
  language,
  onLanguageChange,
  privacyMode,
  onPrivacyModeChange,
  sfxEnabled,
  isLoading,
  isShowingPreset,
  onPendingChange,
  onGenerate,
}) => {
  const isZh = language === 'zh';

  const [rawScreenshotFiles, setRawScreenshotFiles] = useState<File[]>([]);
  const [screenshots, setScreenshots] = useState<PreparedScreenshot[]>([]);
  const [trimHeader, setTrimHeader] = useState<boolean>(true);
  const [trimTouched, setTrimTouched] = useState<boolean>(false);
  const [prepError, setPrepError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const [rawText, setRawText] = useState<string>('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const screenshotInputRef = useRef<HTMLInputElement>(null);
  const chatFileInputRef = useRef<HTMLInputElement>(null);

  // Re-prepare screenshots whenever files or trimHeader changes
  useEffect(() => {
    let cancelled = false;
    if (rawScreenshotFiles.length === 0) {
      setScreenshots([]);
      return;
    }

    (async () => {
      try {
        setPrepError(null);
        const totalCount = rawScreenshotFiles.length;
        const prepared = await Promise.all(
          rawScreenshotFiles.map((file) =>
            prepareScreenshot(file, { trimTopHeader: trimHeader, totalCount }),
          ),
        );
        if (!cancelled) {
          setScreenshots(prepared);
        }
      } catch (err) {
        if (!cancelled) {
          setPrepError(err instanceof Error ? err.message : 'Failed to process screenshot.');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [rawScreenshotFiles, trimHeader]);

  // Notify parent when user has uploaded screenshots/text waiting to be printed
  useEffect(() => {
    if (!onPendingChange) return;
    if (activeTab === 'screenshots' && rawScreenshotFiles.length > 0) {
      onPendingChange(
        true,
        isZh ? `${rawScreenshotFiles.length} 张聊天截图` : `${rawScreenshotFiles.length} screenshot(s)`,
      );
    } else if (activeTab === 'text' && (uploadedFile || rawText.trim().length > 0)) {
      onPendingChange(
        true,
        uploadedFile ? uploadedFile.name : isZh ? '粘贴的聊天文本' : 'pasted chat log',
      );
    } else {
      onPendingChange(false, '');
    }
  }, [activeTab, rawScreenshotFiles.length, uploadedFile, rawText, isZh, onPendingChange]);

  // Global clipboard paste support for screenshots
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles: File[] = [];
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) imageFiles.push(f);
        }
      }
      if (imageFiles.length > 0) {
        e.preventDefault();
        onTabChange('screenshots');
        addScreenshotFiles(imageFiles);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  });

  const addScreenshotFiles = async (incoming: File[]) => {
    const valid = incoming.filter(
      (f) =>
        ['image/png', 'image/jpeg', 'image/webp'].includes(f.type) ||
        /\.(png|jpe?g|webp)$/i.test(f.name),
    );
    if (valid.length === 0) {
      setPrepError(
        isZh
          ? '请上传 PNG、JPG 或 WebP 格式的聊天截图。'
          : 'Please upload PNG, JPG, or WebP chat screenshots.',
      );
      return;
    }

    const combined = [...rawScreenshotFiles, ...valid];
    if (combined.length > MAX_SCREENSHOTS) {
      setPrepError(
        isZh
          ? `最多支持上传 ${MAX_SCREENSHOTS} 张截图（已自动保留前 ${MAX_SCREENSHOTS} 张）。`
          : `Up to ${MAX_SCREENSHOTS} screenshots supported per receipt (kept first ${MAX_SCREENSHOTS}).`,
      );
    } else {
      setPrepError(null);
    }

    const merged = combined.slice(0, MAX_SCREENSHOTS);
    setRawScreenshotFiles(merged);

    if (!trimTouched && valid[0]) {
      try {
        const probe = await prepareScreenshot(valid[0], { trimTopHeader: true });
        setTrimHeader(probe.isPortrait);
      } catch {
        // Ignore probe error
      }
    }
  };

  const removeScreenshotAt = (idx: number) => {
    setRawScreenshotFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleChatFileSelect = (file: File | undefined) => {
    if (!file) return;
    setUploadedFile(file);
    setPrepError(null);
  };

  const canSubmit =
    !isLoading &&
    ((activeTab === 'screenshots' && screenshots.length > 0) ||
      (activeTab === 'text' && (rawText.trim().length > 0 || uploadedFile !== null)));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    onGenerate({
      mode: activeTab,
      screenshots,
      rawText,
      uploadedFile,
      lens: selectedLens,
      language,
      privacyMode,
    });
  };

  const loadSamplePaste = () => {
    setUploadedFile(null);
    if (isZh) {
      setRawText(
        `[12/12/26, 23:42] 阿杰: 上号打瓦吗？最后一把输了就睡\n` +
          `[12/12/26, 23:43] 小林: 你上次说最后一把结果打到了凌晨三点半\n` +
          `[12/12/26, 23:44] 阿杰: 这次真就一把！刚掉段了不能带着连败睡觉啊\n` +
          `[12/12/26, 23:45] 小林: ……服了，等我两分钟开电脑`,
      );
    } else {
      setRawText(
        `[11/18/26, 11:42 PM] Jamie: be honest did you fall asleep or are you ignoring my reel\n` +
          `[11/19/26, 1:19 AM] Alex: sorry phone died lol wyd rn\n` +
          `[11/19/26, 1:20 AM] Jamie: at 1:19am?? your charger only works after midnight?\n` +
          `[11/19/26, 1:21 AM] Alex: chill i missed talking to u today\n` +
          `[11/19/26, 1:21 AM] Jamie: ...ok fine what did you think of the reel tho`,
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4 shadow-2xl backdrop-blur-sm sm:p-5"
    >
      {/* Mode Switch Tabs */}
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-zinc-950/90 p-1.5">
        <button
          type="button"
          data-testid="tab-screenshots"
          onClick={() => onTabChange('screenshots')}
          className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 font-mono text-xs font-semibold transition-all ${
            activeTab === 'screenshots'
              ? 'bg-amber-300 text-zinc-950 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Camera className="h-3.5 w-3.5" />
          <span>{isZh ? `聊天截图 (1–${MAX_SCREENSHOTS}张)` : `Screenshots (1–${MAX_SCREENSHOTS})`}</span>
        </button>

        <button
          type="button"
          data-testid="tab-text"
          onClick={() => onTabChange('text')}
          className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 font-mono text-xs font-semibold transition-all ${
            activeTab === 'text'
              ? 'bg-amber-300 text-zinc-950 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          <span>{isZh ? '粘贴文本 / 导出包' : 'Paste / .zip / .txt'}</span>
        </button>
      </div>

      {/* Active Input Panel */}
      {activeTab === 'screenshots' ? (
        <div className="mt-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files?.length) {
                addScreenshotFiles(Array.from(e.dataTransfer.files));
              }
            }}
            onClick={() => screenshotInputRef.current?.click()}
            className={`cursor-pointer rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
              isDragging
                ? 'border-amber-300 bg-amber-300/10'
                : 'border-zinc-700/80 bg-zinc-950/50 hover:border-zinc-500 hover:bg-zinc-950/80'
            }`}
          >
            <input
              ref={screenshotInputRef}
              data-testid="screenshot-file-input"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.length) {
                  addScreenshotFiles(Array.from(e.target.files));
                  e.target.value = '';
                }
              }}
            />
            <Upload className="mx-auto h-7 w-7 text-amber-300/90" />
            <p className="mt-2 font-mono text-xs font-semibold text-zinc-200">
              {isZh
                ? `拖入或点选 1–${MAX_SCREENSHOTS} 张聊天截图，也支持直接按 Ctrl+V 连续粘贴`
                : `Drop 1–${MAX_SCREENSHOTS} chat screenshots, click to browse, or press Ctrl+V`}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400">
              {isZh
                ? '支持微信、QQ、iMessage、WhatsApp、Discord 等任意聊天截图 · 浏览器本地自动压缩'
                : 'WeChat, iMessage, WhatsApp, Instagram, Discord, Telegram · Auto-compressed locally'}
            </p>
          </div>

          {/* Crop Top Header Bar Toggle */}
          <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <Scissors className="h-4 w-4 text-emerald-400" />
              <div>
                <span className="block font-mono text-xs font-semibold text-zinc-200">
                  {isZh
                    ? '自动裁掉顶部 12% 状态栏与联系人昵称'
                    : 'Auto-crop top 12% contact & status bar'}
                </span>
                <span className="block text-[11px] text-zinc-400">
                  {isZh
                    ? '在本地 Canvas 先裁剪顶部隐私区域再发送识别（想让 AI 读出顶部备注名可取消勾选）'
                    : 'Trims phone header/avatar locally on canvas before sending'}
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              data-testid="trim-header-checkbox"
              checked={trimHeader}
              onChange={(e) => {
                setTrimTouched(true);
                setTrimHeader(e.target.checked);
              }}
              className="h-4 w-4 rounded border-zinc-600 accent-amber-300"
            />
          </label>

          {/* Screenshot Thumbnails (Up to 9 in a clean 3x3 grid) */}
          {screenshots.length > 0 && (
            <div className="mt-3">
              <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-zinc-400">
                <span>
                  {isZh
                    ? `已准备 ${screenshots.length} / ${MAX_SCREENSHOTS} 张截图（按顺序拼接读取）`
                    : `Prepared ${screenshots.length} / ${MAX_SCREENSHOTS} screenshots (read in order)`}
                </span>
                <button
                  type="button"
                  onClick={() => setRawScreenshotFiles([])}
                  className="text-zinc-400 underline-offset-2 hover:text-red-300 hover:underline"
                >
                  {isZh ? '清空全部' : 'Clear all'}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {screenshots.map((shot, idx) => (
                  <div
                    key={shot.id}
                    className="group relative overflow-hidden rounded-lg border border-zinc-700 bg-zinc-950"
                  >
                    <img
                      src={shot.dataUrl}
                      alt={`Prepared chat screenshot ${idx + 1}`}
                      className="h-24 w-full object-cover sm:h-28"
                    />
                    <button
                      type="button"
                      onClick={() => removeScreenshotAt(idx)}
                      className="absolute right-1.5 top-1.5 rounded-md bg-zinc-950/85 p-1 text-zinc-300 hover:bg-red-500 hover:text-white"
                      aria-label={`Remove screenshot ${idx + 1}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <div className="bg-zinc-950/90 px-2 py-1 font-mono text-[10px] text-zinc-300">
                      #{idx + 1} · {shot.trimmedHeader ? (isZh ? '已裁顶栏' : 'Cropped 12%') : isZh ? '完整画面' : 'Full frame'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="chat-text-area"
              className="font-mono text-xs font-semibold text-zinc-300"
            >
              {isZh ? '粘贴聊天记录文本' : 'Paste Chat Log or Dialogue'}
            </label>
            <button
              type="button"
              onClick={loadSamplePaste}
              className="font-mono text-[11px] text-amber-300 underline-offset-2 hover:underline"
            >
              {isZh ? '填入一段测试对话' : 'Fill editable mini-chat'}
            </button>
          </div>

          <textarea
            id="chat-text-area"
            data-testid="chat-text-input"
            rows={5}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={
              isZh
                ? `把聊天文字粘贴到这里...\n阿杰: 今晚还上号吗？刚才连跪三把了\n我: 1`
                : `Paste any chat lines here...\n[12/10/26, 1:42 AM] Alex: u up?\n[12/10/26, 1:43 AM] Sam: literally asleep until u texted`
            }
            className="w-full rounded-xl border border-zinc-800 bg-zinc-950/80 p-3 font-mono text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:border-amber-300/70 focus:outline-none"
          />

          {/* File Export Picker (.zip / .txt / .jsonl) */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-950/60 px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <FileArchive className="h-4 w-4 text-amber-300" />
              <div className="text-xs">
                <span className="font-mono font-semibold text-zinc-200">
                  {uploadedFile
                    ? uploadedFile.name
                    : isZh
                      ? '或导入聊天导出文件 (.zip / .txt / .jsonl)'
                      : 'Or load WhatsApp .zip / _chat.txt / .jsonl'}
                </span>
                <span className="block text-[11px] text-zinc-400">
                  {isZh
                    ? '100% 浏览器本地解析统计，仅抽样脱敏片段发给 AI'
                    : '100% parsed locally in browser (supports 40k+ message archives)'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {uploadedFile && (
                <button
                  type="button"
                  onClick={() => setUploadedFile(null)}
                  className="rounded-lg border border-zinc-700 px-2 py-1 font-mono text-[11px] text-zinc-400 hover:text-zinc-200"
                >
                  {isZh ? '清除' : 'Clear'}
                </button>
              )}
              <button
                type="button"
                onClick={() => chatFileInputRef.current?.click()}
                className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 font-mono text-xs font-semibold text-zinc-200 hover:border-amber-300/60 hover:text-amber-200"
              >
                {isZh ? '选择文件' : 'Choose File'}
              </button>
              <input
                ref={chatFileInputRef}
                data-testid="chat-file-input"
                type="file"
                accept=".txt,.zip,.jsonl"
                className="hidden"
                onChange={(e) => {
                  handleChatFileSelect(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>
          </div>
        </div>
      )}

      {prepError && <p className="mt-2 font-mono text-xs text-amber-300">{prepError}</p>}

      {/* Receipt Output Language & Event Desensitization Mode */}
      <div className="mt-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2.5">
          <div className="flex items-center gap-2 font-mono text-xs text-zinc-300">
            <Globe className="h-3.5 w-3.5 text-amber-300" />
            <span className="font-semibold">
              {isZh ? '小票打印语言' : 'Receipt Print Language'}
            </span>
          </div>

          <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900 p-0.5 font-mono text-xs">
            <button
              type="button"
              data-testid="lang-btn-en"
              onClick={() => onLanguageChange('en')}
              className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                language === 'en'
                  ? 'bg-amber-300 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              EN · English
            </button>
            <button
              type="button"
              data-testid="lang-btn-zh"
              onClick={() => onLanguageChange('zh')}
              className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                language === 'zh'
                  ? 'bg-amber-300 text-zinc-950'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              中文热梗小票
            </button>
          </div>
        </div>

        {/* Event Desensitization Level Selector */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-xs text-zinc-300">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-300" />
              <span className="font-semibold">
                {isZh ? '事件与原话脱敏力度' : 'Event & Quote Privacy Level'}
              </span>
            </div>

            <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900 p-0.5 font-mono text-xs">
              <button
                type="button"
                data-testid="privacy-mode-raw"
                onClick={() => {
                  playRegisterClick(sfxEnabled);
                  onPrivacyModeChange('inside_joke');
                }}
                className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  privacyMode === 'inside_joke'
                    ? 'bg-amber-300 text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {isZh ? '🔓 损友私聊 (保留原梗)' : '🔓 Inside-Joke (Specific)'}
              </button>
              <button
                type="button"
                data-testid="privacy-mode-safe"
                onClick={() => {
                  playRegisterClick(sfxEnabled);
                  onPrivacyModeChange('public_safe');
                }}
                className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  privacyMode === 'public_safe'
                    ? 'bg-emerald-400 text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {isZh ? '🛡️ 外发防社死 (事件脱敏)' : '🛡️ Share-Safe (Abstracted)'}
              </button>
            </div>
          </div>

          <p className="mt-1.5 text-[11px] leading-snug text-zinc-400">
            {privacyMode === 'inside_joke'
              ? isZh
                ? '私聊原梗模式：保留具体搞笑原话与细节（注：手机号、微信号、密码等硬隐私依然 100% 自动打码拦截）。'
                : 'Inside-Joke mode: Keeps specific funny chat quotes for sharing privately with your friend (phone numbers & IDs are still 100% auto-masked).'
              : isZh
                ? '已开启防社死保护：所有手机号/账号强制打码，具体私事与原话将自动转化为“仅当事人秒懂、外人看不透”的幽默代号，发朋友圈无压力。'
                : 'Share-Safe active: Phone numbers & IDs are auto-masked, and specific private events/quotes are abstracted into coded retail metaphors safe for public timelines.'}
          </p>
        </div>
      </div>

      {/* Cashier Personality Lens Picker */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            {isZh ? '选择收银员读心风格' : 'Choose Cashier Reading Style'}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-red-400/40 bg-red-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-red-300">
            <Flame className="h-2.5 w-2.5" />
            {isZh ? 'v1.1 毒舌模式已解锁' : 'v1.1 Brutal Mode Unlocked'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {ROAST_LENSES.map((lens) => {
            const active = selectedLens === lens.id;
            const isBrutal = lens.id === 'brutal';
            return (
              <button
                key={lens.id}
                type="button"
                data-testid={`lens-btn-${lens.id}`}
                aria-pressed={active}
                onClick={() => {
                  playRegisterClick(sfxEnabled);
                  onSelectLens(lens.id);
                }}
                title={isZh ? lens.zhTagline : lens.tagline}
                className={`flex flex-col items-start rounded-lg border px-2.5 py-2 text-left transition-all ${
                  active
                    ? isBrutal
                      ? 'border-red-400/90 bg-red-500/15 text-red-200 shadow-[0_0_16px_rgba(248,113,113,0.18)]'
                      : 'border-amber-300/80 bg-amber-300/10 text-amber-200'
                    : isBrutal
                      ? 'border-red-500/30 bg-red-950/20 text-zinc-300 hover:border-red-400/60 hover:text-red-200'
                      : 'border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <span className="font-mono text-[11px] font-bold">
                  {lens.emoji} {isZh ? lens.zhLabel : lens.label}
                </span>
                <span className="mt-0.5 line-clamp-1 text-[10px] text-zinc-500">
                  {isZh ? lens.zhTagline : lens.tagline}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pending Upload Hint right above Submit button */}
      {canSubmit && isShowingPreset && (
        <div className="mt-3 rounded-lg border border-amber-300/40 bg-amber-300/10 px-3 py-2 text-center font-mono text-[11px] text-amber-200">
          {isZh
            ? '👇 素材已就绪！点击下方黄色按钮，把右侧/下方的示例小票替换为你上传的真实聊天小票'
            : '👇 Ready to print! Click the yellow button below to replace the sample preset with your chat receipt'}
        </div>
      )}

      {/* High-Visibility Inline AI Privacy Disclosure right next to Print CTA (v1.1 feedback fix) */}
      <div
        data-testid="submit-privacy-disclosure"
        className={`mt-3.5 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium leading-snug ${
          activeTab === 'screenshots'
            ? 'border-amber-300/50 bg-amber-400/10 text-amber-100'
            : 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
        }`}
      >
        <Info
          className={`mt-0.5 h-4 w-4 shrink-0 ${
            activeTab === 'screenshots' ? 'text-amber-300' : 'text-emerald-300'
          }`}
        />
        <span>
          {activeTab === 'screenshots'
            ? isZh
              ? '隐私提示：你的聊天截图会发送给 AI 模型进行识别分析，服务器不存储任何图片或聊天记录。'
              : 'Your screenshot is sent to an AI model for analysis. Nothing is stored.'
            : isZh
              ? '隐私提示：文本在浏览器本地解析并脱敏，仅抽样片段发送给 AI 模型分析，服务器不存储任何记录。'
              : 'Only sampled, redacted text snippets are sent to an AI model for analysis. Nothing is stored.'}
        </span>
      </div>

      {/* Submit CTA */}
      <button
        type="submit"
        data-testid="print-receipt-submit"
        disabled={!canSubmit}
        className={`mt-3 flex w-full items-center justify-center gap-2.5 rounded-xl px-4 py-3.5 font-mono text-sm font-bold uppercase tracking-wider transition-all ${
          canSubmit
            ? 'bg-amber-300 text-zinc-950 shadow-[0_0_25px_rgba(252,211,77,0.3)] hover:bg-amber-200 active:scale-[0.99]'
            : 'cursor-not-allowed bg-zinc-800 text-zinc-500'
        }`}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>
              {isZh
                ? '正在扫描聊天细节并打印热敏小票...'
                : 'Printing Thermal Receipt & Subtext Audit...'}
            </span>
          </>
        ) : (
          <>
            <Printer className="h-4 w-4" />
            <span>
              {isZh ? '打印我的专属聊天小票 (PRINT RECEIPT)' : 'Print My DM Receipt'}
            </span>
          </>
        )}
      </button>

      {/* Mandatory Truthful Split Privacy Notice */}
      <PrivacyNotice activeTab={activeTab} />
    </form>
  );
};
