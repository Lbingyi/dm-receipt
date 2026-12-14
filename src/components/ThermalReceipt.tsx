import React, { useEffect, useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Palette,
  Pencil,
  Receipt,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Stamp,
  XCircle,
} from 'lucide-react';
import { ROAST_LENSES } from '../data/presets';
import { playRegisterClick } from '../lib/printerSfx';
import { formatSpeakerTokens, resolveDisplayNames } from '../lib/redaction';
import type {
  LocalStats,
  PrivacyMode,
  ReceiptAnalysis,
  ReceiptArtTheme,
  ReceiptLanguage,
  RoastLens,
} from '../types/receipt';
import { FeedbackHooks } from './FeedbackHooks';

interface ThermalReceiptProps {
  receipt: ReceiptAnalysis;
  localStats?: LocalStats | null;
  explicitDisplayNames?: { personA: string; personB: string };
  activeLens: RoastLens;
  activePrivacyMode?: PrivacyMode;
  initialArtTheme?: ReceiptArtTheme;
  language: ReceiptLanguage;
  sfxEnabled: boolean;
  isLoading?: boolean;
  onCancelLoading?: () => void;
  blockingError?: { code?: string; message: string } | null;
  onRetryFailed?: () => void;
  onDismissBlockingError?: () => void;
  printCount?: number;
  printedAtTime?: string | null;
  isPresetSample?: boolean;
  pendingUploadSummary?: string;
  canReprintWithNewLens?: boolean;
  onReprintWithLens?: () => void;
  hasSavedCustomReceipt?: boolean;
  onRestoreCustomReceipt?: () => void;
}

const ART_THEMES: Array<{
  id: ReceiptArtTheme;
  emoji: string;
  enLabel: string;
  zhLabel: string;
}> = [
  { id: 'classic', emoji: '🧾', enLabel: 'Thermal', zhLabel: '经典热敏' },
  { id: 'minimal', emoji: '🤍', enLabel: 'Minimal', zhLabel: '极简票根' },
  { id: 'pixel', emoji: '👾', enLabel: '8-Bit', zhLabel: '像素街机' },
  { id: 'fairy', emoji: '🌸', enLabel: 'Fairy', zhLabel: '童话手账' },
];

const ScallopLaceEdge: React.FC<{ position: 'top' | 'bottom' }> = ({ position }) => {
  const scallops = 18;
  const width = 432;
  const step = width / scallops;
  const r = step / 2;

  return (
    <svg
      viewBox={`0 0 ${width} 14`}
      preserveAspectRatio="none"
      className="block h-3.5 w-full select-none"
      aria-hidden="true"
    >
      {position === 'top' ? (
        <g>
          <rect x="0" y="7" width={width} height="7" fill="#FFF7FB" />
          {Array.from({ length: scallops }).map((_, i) => {
            const cx = i * step + r;
            return (
              <g key={i}>
                <circle cx={cx} cy="9" r={r - 0.6} fill="#FFF7FB" stroke="#E9D5FF" strokeWidth="1.2" />
                <circle cx={cx} cy="7.5" r="1.3" fill="#D8B4FE" />
              </g>
            );
          })}
          <rect x="0" y="9" width={width} height="5" fill="#FFF7FB" />
        </g>
      ) : (
        <g>
          <rect x="0" y="0" width={width} height="7" fill="#F5F3FF" />
          {Array.from({ length: scallops }).map((_, i) => {
            const cx = i * step + r;
            return (
              <g key={i}>
                <circle cx={cx} cy="5" r={r - 0.6} fill="#F5F3FF" stroke="#E9D5FF" strokeWidth="1.2" />
                <circle cx={cx} cy="6.5" r="1.3" fill="#D8B4FE" />
              </g>
            );
          })}
          <rect x="0" y="0" width={width} height="5" fill="#F5F3FF" />
        </g>
      )}
    </svg>
  );
};

const FairyDecorOverlay: React.FC = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
    {/* Top-Left Celestial Filigree (Crescent Moon + 4-Point Stars + Vine) */}
    <svg className="absolute left-2.5 top-2.5 h-16 w-16 text-[#C084FC]/45" viewBox="0 0 64 64" fill="none">
      <path d="M6 44 C6 20, 20 6, 44 6" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />
      <path
        d="M22 14 A8 8 0 1 0 30 22 A6 6 0 1 1 22 14 Z"
        fill="currentColor"
      />
      <path d="M40 12 L41.8 16.2 L46 18 L41.8 19.8 L40 24 L38.2 19.8 L34 18 L38.2 16.2 Z" fill="#F472B6" fillOpacity="0.45" />
      <path d="M14 34 L15.2 36.8 L18 38 L15.2 39.2 L14 42 L12.8 39.2 L10 38 L12.8 36.8 Z" fill="currentColor" />
      <circle cx="28" cy="10" r="1.5" fill="#F472B6" fillOpacity="0.5" />
    </svg>

    {/* Top-Right Celestial Filigree (Ribbon Bow + Sparkles) */}
    <svg className="absolute right-2.5 top-2.5 h-16 w-16 text-[#F472B6]/45" viewBox="0 0 64 64" fill="none">
      <path d="M58 44 C58 20, 44 6, 20 6" stroke="#C084FC" strokeOpacity="0.5" strokeWidth="1.2" strokeDasharray="2 2" />
      <path
        d="M44 18 C38 11, 33 15, 39 20 C33 25, 38 29, 44 22 C50 29, 55 25, 49 20 C55 15, 50 11, 44 18 Z"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity="0.2"
      />
      <path d="M24 14 L25.5 17.5 L29 19 L25.5 20.5 L24 24 L22.5 20.5 L19 19 L22.5 17.5 Z" fill="#C084FC" fillOpacity="0.5" />
      <circle cx="50" cy="34" r="1.8" fill="#C084FC" fillOpacity="0.5" />
    </svg>

    {/* Subtle Mid-Page Floating Constellation Watermarks (ultra-low opacity so text stays crisp) */}
    <svg className="absolute right-3 top-1/3 h-28 w-24 text-[#A855F7]/[0.09]" viewBox="0 0 100 120" fill="currentColor">
      <path d="M50 10 L55 26 L71 31 L55 36 L50 52 L45 36 L29 31 L45 26 Z" />
      <path d="M76 70 L79 79 L88 82 L79 85 L76 94 L73 85 L64 82 L73 79 Z" />
      <circle cx="30" cy="78" r="2.5" />
      <circle cx="54" cy="96" r="2" />
      <path d="M30 78 L50 31 L76 82 L54 96" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" fill="none" />
    </svg>

    <svg className="absolute left-3 top-2/3 h-24 w-24 text-[#EC4899]/[0.08]" viewBox="0 0 100 100" fill="currentColor">
      <path d="M34 20 C24 10, 10 22, 34 42 C58 22, 44 10, 34 20 Z" />
      <path d="M70 55 L73 63 L81 66 L73 69 L70 77 L67 69 L59 66 L67 63 Z" />
    </svg>

    {/* Bottom-Left & Bottom-Right Floral/Star Corner Ornaments */}
    <svg className="absolute bottom-2.5 left-2.5 h-14 w-14 text-[#C084FC]/45" viewBox="0 0 56 56" fill="none">
      <path d="M6 14 C6 36, 20 50, 42 50" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />
      <path d="M18 38 L20 43 L25 45 L20 47 L18 52 L16 47 L11 45 L16 43 Z" fill="#F472B6" fillOpacity="0.45" />
      <circle cx="30" cy="44" r="1.6" fill="currentColor" />
    </svg>

    <svg className="absolute bottom-2.5 right-2.5 h-14 w-14 text-[#C084FC]/45" viewBox="0 0 56 56" fill="none">
      <path d="M50 14 C50 36, 36 50, 14 50" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />
      <path d="M38 38 L40 43 L45 45 L40 47 L38 52 L36 47 L31 45 L36 43 Z" fill="currentColor" />
      <circle cx="26" cy="44" r="1.6" fill="#F472B6" fillOpacity="0.5" />
    </svg>
  </div>
);

const ZigZagEdge: React.FC<{ position: 'top' | 'bottom'; fill: string }> = ({
  position,
  fill,
}) => {
  const points = useMemo(() => {
    const teeth = 28;
    const width = 420;
    const step = width / teeth;
    const coords: string[] = [];
    if (position === 'top') {
      coords.push(`0,10`);
      for (let i = 0; i < teeth; i++) {
        const midX = i * step + step / 2;
        const endX = (i + 1) * step;
        coords.push(`${midX.toFixed(1)},0`);
        coords.push(`${endX.toFixed(1)},10`);
      }
      coords.push(`420,12 0,12`);
    } else {
      coords.push(`0,0 420,0 420,2`);
      for (let i = teeth; i > 0; i--) {
        const midX = i * step - step / 2;
        const startX = (i - 1) * step;
        coords.push(`${midX.toFixed(1)},12`);
        coords.push(`${startX.toFixed(1)},2`);
      }
    }
    return coords.join(' ');
  }, [position]);

  return (
    <svg
      viewBox="0 0 420 12"
      preserveAspectRatio="none"
      className="block h-3 w-full select-none"
      aria-hidden="true"
    >
      <polygon points={points} fill={fill} />
    </svg>
  );
};

const ReceiptBarcode: React.FC<{ seed: string; color: string }> = ({ seed, color }) => {
  const bars = useMemo(() => {
    const result: Array<{ x: number; w: number }> = [];
    let cursor = 8;
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    for (let i = 0; i < 46 && cursor < 270; i++) {
      hash ^= hash << 13;
      hash ^= hash >>> 17;
      hash ^= hash << 5;
      const w = (Math.abs(hash) % 3) + 1.4;
      const gap = ((Math.abs(hash >> 4) % 3) + 1) * 1.3;
      result.push({ x: cursor, w });
      cursor += w + gap;
    }
    return { bars: result, totalWidth: cursor + 8 };
  }, [seed]);

  return (
    <svg
      viewBox={`0 0 ${bars.totalWidth} 40`}
      className="mx-auto h-10 w-64 max-w-full"
      aria-label="Receipt Barcode"
    >
      {bars.bars.map((bar, idx) => (
        <rect key={idx} x={bar.x} y={2} width={bar.w} height={36} fill={color} />
      ))}
    </svg>
  );
};

export const ThermalReceipt: React.FC<ThermalReceiptProps> = ({
  receipt,
  localStats,
  explicitDisplayNames,
  activeLens,
  activePrivacyMode = 'inside_joke',
  initialArtTheme = 'classic',
  language,
  sfxEnabled,
  isLoading = false,
  onCancelLoading,
  blockingError = null,
  onRetryFailed,
  onDismissBlockingError,
  printCount = 0,
  printedAtTime = null,
  isPresetSample = false,
  pendingUploadSummary = '',
  canReprintWithNewLens = false,
  onReprintWithLens,
  hasSavedCustomReceipt = false,
  onRestoreCustomReceipt,
}) => {
  const isZh = language === 'zh';
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  useEffect(() => {
    if (!isLoading) {
      setElapsedSec(0);
      return;
    }
    setElapsedSec(0);
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isLoading]);
  const [artTheme, setArtTheme] = useState<ReceiptArtTheme>(initialArtTheme);
  const [redStamp, setRedStamp] = useState<boolean>(true);
  const [redactNames, setRedactNames] = useState<boolean>(false);
  const [hideEventDetails, setHideEventDetails] = useState<boolean>(false);
  const [blackoutKeys, setBlackoutKeys] = useState<Record<string, boolean>>({});
  const [showNameEditor, setShowNameEditor] = useState<boolean>(false);
  const [customNameA, setCustomNameA] = useState<string>('');
  const [customNameB, setCustomNameB] = useState<string>('');
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  const receiptRef = useRef<HTMLDivElement>(null);

  const rawDetected = useMemo(
    () => ({
      personA: receipt.participants_detected?.person_a_label,
      personB: receipt.participants_detected?.person_b_label,
    }),
    [receipt.participants_detected],
  );

  const baseNames = useMemo(
    () =>
      resolveDisplayNames(
        receipt,
        explicitDisplayNames,
        isZh ? 'zh' : 'en',
      ),
    [receipt, explicitDisplayNames, isZh],
  );

  const resolvedNames = useMemo(
    () => ({
      personA: customNameA.trim() || baseNames.personA,
      personB: customNameB.trim() || baseNames.personB,
    }),
    [baseNames, customNameA, customNameB],
  );

  const fmt = (text: string) =>
    formatSpeakerTokens(text, redactNames, resolvedNames, rawDetected);

  const toggleLineBlackout = (key: string) => {
    playRegisterClick(sfxEnabled);
    setBlackoutKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isBlackedOut = (key: string) => Boolean(blackoutKeys[key]);

  const shownPersonA = redactNames ? 'PERSON A' : resolvedNames.personA;
  const shownPersonB = redactNames ? 'PERSON B' : resolvedNames.personB;

  const displayedLensMeta =
    ROAST_LENSES.find((l) => l.id === (receipt.cashier_lens || activeLens)) ||
    ROAST_LENSES[0];
  const pendingLensMeta =
    ROAST_LENSES.find((l) => l.id === activeLens) || ROAST_LENSES[0];

  const receiptSerial = useMemo(() => {
    const code = receipt.store_header.branch_name
      .replace(/[^A-Z0-9]/gi, '')
      .toUpperCase()
      .slice(0, 8);
    return `TXN-${code || 'DM2026'}-8842`;
  }, [receipt.store_header.branch_name]);

  const shareHostWatermark = useMemo(() => {
    if (typeof window === 'undefined') return 'DM RECEIPT BY MRX · GITHUB @MRX0E';
    const host = window.location.host;
    if (!host || host.startsWith('localhost') || host.startsWith('127.0.0.1')) {
      return 'DM RECEIPT BY MRX · GITHUB @MRX0E';
    }
    return `${host.toUpperCase()} · BY MRX (@MRX0E)`;
  }, []);

  const printDateLabel = useMemo(() => {
    return new Date().toISOString().slice(0, 10);
  }, []);

  // Visual theme tokens across the 4 distinct art styles
  const themeStyles = useMemo(() => {
    switch (artTheme) {
      case 'minimal':
        return {
          exportBg: '#121316',
          cardOuter: 'border border-zinc-900 bg-white text-zinc-950 shadow-2xl',
          headerRule: 'border-b border-zinc-900 text-zinc-500',
          titleText: 'text-zinc-950 tracking-tight font-light text-xl',
          subtitleText: 'text-zinc-500 tracking-widest',
          divider: 'border-zinc-200 border-solid',
          strongDivider: 'border-t border-zinc-900',
          mutedText: 'text-zinc-500',
          bodyText: 'text-zinc-800',
          strongText: 'text-zinc-950',
          archetypeBox: 'border border-zinc-900 bg-zinc-50',
          subtextBox: 'border border-zinc-200 bg-zinc-50/80',
          barTrack: 'bg-zinc-100 border border-zinc-300 h-1.5',
          barFillA: 'bg-zinc-950',
          barFillB: 'bg-zinc-400',
          greenTag: 'text-emerald-700',
          redTag: 'text-rose-700',
          couponBox: 'border border-zinc-200 bg-zinc-50 text-zinc-900',
          barcodeColor: '#18181B',
          stampClass: redStamp
            ? 'border-[1.5px] border-[#C81E1E] text-[#C81E1E] bg-[#C81E1E]/[0.03]'
            : 'border-[1.5px] border-zinc-950 text-zinc-950',
        };

      case 'pixel':
        return {
          exportBg: '#090A10',
          cardOuter:
            'border-2 border-[#38F8B2] bg-[#121420] text-[#E2FCEF] shadow-[6px_6px_0px_#38F8B2]',
          headerRule: 'border-b-2 border-[#38F8B2] text-[#38F8B2]',
          titleText: 'text-[#FDE047] tracking-wide drop-shadow-[2px_2px_0px_#000]',
          subtitleText: 'text-[#38F8B2]',
          divider: 'border-[#2A3150] border-dashed',
          strongDivider: 'border-t-2 border-[#38F8B2]',
          mutedText: 'text-[#8B98C7]',
          bodyText: 'text-[#CBD5F7]',
          strongText: 'text-[#F8FAFC]',
          archetypeBox:
            'border-2 border-[#FDE047] bg-[#1A1E33] shadow-[3px_3px_0px_#FDE047]',
          subtextBox: 'border border-[#333C63] bg-[#181B2E]',
          barTrack: 'bg-[#0B0D16] border border-[#38F8B2] h-2.5',
          barFillA: 'bg-[#38F8B2]',
          barFillB: 'bg-[#FDE047]',
          greenTag: 'text-[#38F8B2]',
          redTag: 'text-[#FB7185]',
          couponBox: 'border border-[#38F8B2]/50 bg-[#1A1E33] text-[#FDE047]',
          barcodeColor: '#38F8B2',
          stampClass: redStamp
            ? '-rotate-1 border-2 border-[#FB7185] bg-[#FB7185]/10 text-[#FB7185] shadow-[3px_3px_0px_#FB7185]'
            : '-rotate-1 border-2 border-[#FDE047] bg-[#FDE047]/10 text-[#FDE047] shadow-[3px_3px_0px_#FDE047]',
        };

      case 'fairy':
        return {
          exportBg: '#17111E',
          cardOuter:
            'relative border-x-2 border-[#E9D5FF] bg-gradient-to-b from-[#FFF7FB] via-[#FDF4FF] to-[#F5F3FF] text-[#3B1945] shadow-2xl',
          headerRule: 'border-b-2 border-[#D8B4FE] text-[#9333EA]',
          titleText: 'text-[#4A154B]',
          subtitleText: 'text-[#86198F]',
          divider: 'border-[#E9D5FF] border-dashed',
          strongDivider: 'border-t-2 border-[#C084FC]',
          mutedText: 'text-[#7E528A]',
          bodyText: 'text-[#582866]',
          strongText: 'text-[#3B0F47]',
          archetypeBox:
            'rounded-xl border-2 border-[#D8B4FE] bg-white/75 shadow-[0_4px_14px_rgba(192,132,252,0.15)]',
          subtextBox: 'rounded-lg border border-[#F3E8FF] bg-white/80',
          barTrack: 'rounded-full bg-[#F3E8FF] border border-[#D8B4FE] h-2',
          barFillA: 'bg-gradient-to-r from-[#EC4899] to-[#A855F7]',
          barFillB: 'bg-[#C084FC]',
          greenTag: 'text-[#0D9488]',
          redTag: 'text-[#E11D48]',
          couponBox: 'rounded-lg border border-[#F5D0FE] bg-white/80 text-[#86198F]',
          barcodeColor: '#581C87',
          stampClass: redStamp
            ? '-rotate-2 rounded-lg border-2 border-[#E11D48] bg-[#FFE4E6]/60 text-[#BE123C] shadow-[2px_2px_0px_#E11D48]'
            : '-rotate-2 rounded-lg border-2 border-[#7E22CE] bg-[#F3E8FF]/60 text-[#6B21A8] shadow-[2px_2px_0px_#7E22CE]',
        };

      case 'classic':
      default:
        return {
          exportBg: '#0E0F12',
          cardOuter: 'bg-[#FAF7F0] text-[#18181B]',
          headerRule: 'border-b-2 border-zinc-900 text-zinc-900',
          titleText: 'text-zinc-950',
          subtitleText: 'text-zinc-700',
          divider: 'border-zinc-400 border-dashed',
          strongDivider: 'border-t-2 border-zinc-900',
          mutedText: 'text-zinc-600',
          bodyText: 'text-zinc-700',
          strongText: 'text-zinc-950',
          archetypeBox: 'rounded border-2 border-zinc-900 bg-zinc-900/[0.04]',
          subtextBox: 'rounded border border-zinc-300 bg-white/60',
          barTrack: 'bg-zinc-200 border border-zinc-800 h-2',
          barFillA: 'bg-zinc-900',
          barFillB: 'bg-zinc-600',
          greenTag: 'text-emerald-800',
          redTag: 'text-red-800',
          couponBox: 'rounded bg-zinc-900/5 text-zinc-950',
          barcodeColor: '#18181B',
          stampClass: redStamp
            ? '-rotate-2 border-2 border-[#B91C1C] bg-[#B91C1C]/[0.05] text-[#B91C1C] shadow-[2px_2px_0px_#991B1B]'
            : '-rotate-1 border-2 border-zinc-950 text-zinc-950 shadow-[2px_2px_0px_#18181B]',
        };
    }
  }, [artTheme, redStamp]);

  const dangerBadgeClass = useMemo(() => {
    if (artTheme === 'pixel') {
      return {
        LOW: 'border-[#38F8B2] bg-[#38F8B2]/15 text-[#38F8B2]',
        ELEVATED: 'border-[#FDE047] bg-[#FDE047]/15 text-[#FDE047]',
        CRITICAL: 'border-[#FB923C] bg-[#FB923C]/20 text-[#FB923C]',
        BIOHAZARD: 'border-[#FB7185] bg-[#FB7185] text-[#090A10]',
      }[receipt.store_header.danger_level];
    }
    return {
      LOW: 'border-zinc-800 bg-zinc-200 text-zinc-900',
      ELEVATED: 'border-zinc-900 bg-amber-200 text-zinc-950',
      CRITICAL: 'border-zinc-900 bg-orange-300 text-zinc-950',
      BIOHAZARD: 'border-zinc-950 bg-zinc-950 text-[#FAF7F0]',
    }[receipt.store_header.danger_level];
  }, [artTheme, receipt.store_header.danger_level]);

  const handleDownloadPng = async () => {
    if (!receiptRef.current || isDownloading) return;
    playRegisterClick(sfxEnabled);
    try {
      setIsDownloading(true);
      const el = receiptRef.current;
      const pad = 24;
      const w = el.offsetWidth + pad * 2;
      const h = el.offsetHeight + pad * 2;
      const dataUrl = await toPng(el, {
        pixelRatio: 2.5,
        cacheBust: true,
        backgroundColor: themeStyles.exportBg,
        width: w,
        height: h,
        style: {
          padding: `${pad}px`,
          boxSizing: 'border-box',
          width: `${w}px`,
          height: `${h}px`,
        },
      });
      const link = document.createElement('a');
      const slug = receipt.store_header.branch_name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      link.download = `dm-receipt-${artTheme}-${slug || 'chat'}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Receipt PNG export failed:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCopyShareSummary = async () => {
    playRegisterClick(sfxEnabled);
    const summary = [
      `🧾 ${receipt.store_header.branch_name}`,
      `DIAGNOSIS: ${fmt(receipt.store_header.vibe_diagnosis)} [${receipt.store_header.danger_level}]`,
      receipt.archetype ? `ARCHETYPE: ${fmt(receipt.archetype.archetype_title)}` : '',
      `CHASER METER: ${shownPersonA} (${receipt.simp_meter.person_a_score}%) vs ${shownPersonB} (${receipt.simp_meter.person_b_score}%)`,
      `VERDICT: ${fmt(receipt.totals.final_verdict)}`,
      `COUPON: ${fmt(receipt.totals.coupon_roast)}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="flex w-full flex-col items-center">
      {/* Restore My Generated Receipt Banner (when user clicked a top preset after printing their own chat!) */}
      {isPresetSample && hasSavedCustomReceipt && onRestoreCustomReceipt && !isLoading && (
        <div className="mb-3 flex w-full max-w-[435px] items-center justify-between gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/10 px-3.5 py-2 font-mono text-xs text-emerald-100">
          <span>
            {isZh
              ? '👀 正在预览官方示例小票'
              : '👀 Previewing sample preset'}
          </span>
          <button
            type="button"
            onClick={() => {
              playRegisterClick(sfxEnabled);
              onRestoreCustomReceipt();
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-400 px-2.5 py-1 font-bold text-zinc-950 hover:bg-emerald-300"
          >
            <RotateCcw className="h-3 w-3" />
            <span>{isZh ? '切回我刚打印的小票' : 'Back to My Receipt'}</span>
          </button>
        </div>
      )}

      {/* One-Click Re-Print with Newly Selected Cashier Style or Privacy Mode Banner */}
      {canReprintWithNewLens && onReprintWithLens && !isLoading && (
        <div className="mb-3 flex w-full max-w-[435px] items-center justify-between gap-2 rounded-xl border border-amber-300/60 bg-amber-300/15 px-3.5 py-2.5 font-mono text-xs text-amber-100 shadow-lg">
          <span>
            {isZh
              ? `已选「${pendingLensMeta.emoji} ${pendingLensMeta.zhLabel} · ${activePrivacyMode === 'inside_joke' ? '私聊原梗' : '防社死脱敏'}」：`
              : `Switched to "${pendingLensMeta.emoji} ${pendingLensMeta.label}":`}
          </span>
          <button
            type="button"
            onClick={onReprintWithLens}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-300 px-3 py-1.5 font-bold text-zinc-950 shadow hover:bg-amber-200"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{isZh ? '点此重新生成小票' : 'Re-Print Receipt'}</span>
          </button>
        </div>
      )}

      {/* Sample-vs-Uploaded Guard Banner */}
      {isPresetSample && !hasSavedCustomReceipt && pendingUploadSummary && !isLoading && (
        <div className="mb-3 w-full max-w-[435px] rounded-xl border border-amber-300/60 bg-amber-300/15 px-3.5 py-2.5 font-mono text-xs text-amber-100 shadow-lg">
          {isZh ? (
            <span>
              📌 <strong>下方当前仍是官方示例小票</strong>。你已选好{' '}
              <span className="underline">{pendingUploadSummary}</span>
              ，请点击黄色<strong>「打印我的专属聊天小票」</strong>按钮开始生成！
            </span>
          ) : (
            <span>
              📌 <strong>Still showing sample preset receipt below.</strong> Click the yellow{' '}
              <strong>&ldquo;PRINT MY DM RECEIPT&rdquo;</strong> button to print your{' '}
              {pendingUploadSummary}!
            </span>
          )}
        </div>
      )}

      {/* 0ms Art Style Skin Switcher + Red Stamp Toggle */}
      <div className="mb-2.5 w-full max-w-[435px] rounded-xl border border-zinc-800 bg-zinc-900/80 p-2.5">
        <div className="mb-2 flex items-center justify-between px-0.5 font-mono text-[11px]">
          <span className="flex items-center gap-1.5 font-semibold text-zinc-300">
            <Palette className="h-3.5 w-3.5 text-amber-300" />
            <span>{isZh ? '小票美术皮肤 (0秒实时换肤)' : 'Receipt Art Style (Instant)'}</span>
          </span>

          <button
            type="button"
            onClick={() => {
              playRegisterClick(sfxEnabled);
              setRedStamp((prev) => !prev);
            }}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-950 px-2 py-0.5 text-[10.5px] text-zinc-300 hover:border-zinc-500"
            title={isZh ? '切换朱砂红印章 / 黑墨印章' : 'Toggle Vermilion Red / Classic Black ink stamp'}
          >
            <Stamp className={`h-3 w-3 ${redStamp ? 'text-red-400' : 'text-zinc-400'}`} />
            <span>{redStamp ? (isZh ? '🔴 朱砂红章' : '🔴 Red Stamp') : isZh ? '⚫ 经典黑章' : '⚫ Black Ink'}</span>
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {ART_THEMES.map((t) => {
            const active = artTheme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                data-testid={`art-theme-${t.id}`}
                onClick={() => {
                  playRegisterClick(sfxEnabled);
                  setArtTheme(t.id);
                }}
                className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 font-mono text-[11px] font-semibold transition-all ${
                  active
                    ? 'border-amber-300 bg-amber-300/15 text-amber-200 shadow-sm'
                    : 'border-zinc-800 bg-zinc-950/70 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <span>{t.emoji}</span>
                <span>{isZh ? t.zhLabel : t.enLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Controls Bar (Redact, Hide Details, Edit Names, Copy, Save PNG) */}
      <div className="mb-2 w-full max-w-[435px] rounded-xl border border-zinc-800 bg-zinc-900/80 px-3 py-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              data-testid="redact-names-toggle"
              aria-pressed={redactNames}
              onClick={() => {
                playRegisterClick(sfxEnabled);
                setRedactNames((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 font-mono text-xs font-semibold transition-all ${
                redactNames
                  ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-300'
                  : 'border-zinc-700 bg-zinc-950 text-zinc-200 hover:border-zinc-500'
              }`}
            >
              {redactNames ? (
                <EyeOff className="h-3.5 w-3.5 text-emerald-300" />
              ) : (
                <Eye className="h-3.5 w-3.5 text-zinc-400" />
              )}
              <span>
                {redactNames
                  ? isZh
                    ? '已码人名'
                    : 'Names Redacted'
                  : isZh
                    ? '打码人名'
                    : 'Redact Names'}
              </span>
            </button>

            <button
              type="button"
              data-testid="hide-details-toggle"
              aria-pressed={hideEventDetails}
              onClick={() => {
                playRegisterClick(sfxEnabled);
                setHideEventDetails((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 font-mono text-xs font-semibold transition-all ${
                hideEventDetails
                  ? 'border-amber-300/80 bg-amber-300/15 text-amber-200'
                  : 'border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-500'
              }`}
              title={
                isZh
                  ? '一键涂黑所有具体事件附注与聊天原话，仅保留好玩的账单标题'
                  : 'Black out all specific event sub-notes and raw quotes for safe public sharing'
              }
            >
              <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
              <span>
                {hideEventDetails
                  ? isZh
                    ? '已隐细节'
                    : 'Details Hidden'
                  : isZh
                    ? '隐去细节'
                    : 'Hide Details'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playRegisterClick(sfxEnabled);
                setShowNameEditor((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 font-mono text-xs transition-colors ${
                showNameEditor
                  ? 'border-amber-300/70 bg-amber-300/15 text-amber-200'
                  : 'border-zinc-700 bg-zinc-950 text-zinc-300 hover:border-zinc-500'
              }`}
              title={isZh ? '本地自定义小票上的双方昵称' : 'Customize participant nicknames locally'}
            >
              <Pencil className="h-3 w-3" />
              <span>{isZh ? '改昵称' : 'Names'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopyShareSummary}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 font-mono text-xs text-zinc-200 hover:border-zinc-500"
              title="Copy text receipt summary to paste in chat"
            >
              {copiedShare ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-300">{isZh ? '已复制' : 'Copied!'}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{isZh ? '复制摘要' : 'Copy Text'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              data-testid="download-receipt-png"
              onClick={handleDownloadPng}
              disabled={isDownloading || isLoading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-300 px-3 py-1.5 font-mono text-xs font-bold text-zinc-950 shadow hover:bg-amber-200 disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                {isDownloading
                  ? isZh
                    ? '导出中...'
                    : 'Saving...'
                  : isZh
                    ? '保存长图'
                    : 'Save PNG'}
              </span>
            </button>
          </div>
        </div>

        {showNameEditor && (
          <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-zinc-800 pt-2.5 font-mono text-xs">
            <input
              type="text"
              value={customNameA}
              onChange={(e) => setCustomNameA(e.target.value)}
              placeholder={isZh ? `左方: ${baseNames.personA}` : `Left: ${baseNames.personA}`}
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-amber-300 focus:outline-none"
            />
            <input
              type="text"
              value={customNameB}
              onChange={(e) => setCustomNameB(e.target.value)}
              placeholder={isZh ? `右方: ${baseNames.personB}` : `Right: ${baseNames.personB}`}
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-amber-300 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Surgical Tap-to-Blackout Tip + v1.1 Story Pill */}
      <div className="mb-2.5 flex w-full max-w-[435px] flex-col items-center gap-1 text-center font-mono text-[10.5px] text-zinc-400">
        <span>
          {isZh
            ? '💡 隐私小贴士：直接点击小票上的任意明细、原话或红绿旗，可单独给该行打上黑条马赛克！'
            : '💡 Privacy tip: Click any line item, quote, or flag on the receipt to black it out individually!'}
        </span>
        <span className="flex items-center gap-1 text-zinc-500">
          <Lock className="h-2.5 w-2.5" />
          <span>9:16 Wrapped Story (v1.1 · Request in Feedback)</span>
        </span>
      </div>

      {/* Exportable Receipt Card */}
      <div className="relative w-full max-w-[435px]">
        {isLoading && (
          <div className="absolute inset-0 z-20 flex items-start justify-center rounded-xl bg-zinc-950/75 p-4 pt-20 backdrop-blur-sm">
            <div className="w-full max-w-[360px] rounded-2xl border border-amber-300/50 bg-zinc-950 p-6 text-center shadow-[0_20px_50px_rgba(0,0,0,0.9)]">
              <Loader2 className="mx-auto h-9 w-9 animate-spin text-amber-300" />
              <p className="mt-3 font-mono text-sm font-bold text-amber-200">
                {isZh
                  ? `热敏打印机正在出单... (${elapsedSec}s)`
                  : `Thermal Printer Running... (${elapsedSec}s)`}
              </p>
              <p className="mt-2 font-mono text-xs leading-relaxed text-zinc-100">
                {elapsedSec < 6
                  ? isZh
                    ? '正在上传并逐张识别聊天截图与互动细节...'
                    : 'Uploading & scanning chat bubbles...'
                  : elapsedSec < 14
                    ? isZh
                      ? '收银员正在按所选风格核算账单与潜台词...'
                      : 'Cashier is drafting itemized charges & subtext...'
                    : isZh
                      ? '主节点排队中，已自动切换高速备用模型加速出单（最长 26s 自动熔断）...'
                      : 'Primary model busy—automatically switched to fast backup model...'}
              </p>
              {onCancelLoading && (
                <button
                  type="button"
                  onClick={onCancelLoading}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-1.5 font-mono text-xs font-semibold text-zinc-200 hover:border-red-400 hover:text-red-300"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  <span>{isZh ? '取消本次等待' : 'Cancel'}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* UNMISTAKABLE High-Contrast In-Place Failure Dialog */}
        {!isLoading && blockingError && (
          <div
            data-testid="receipt-blocking-error"
            className="absolute inset-0 z-20 flex items-start justify-center rounded-xl bg-zinc-950/75 p-4 pt-16 backdrop-blur-sm"
          >
            <div className="w-full max-w-[375px] rounded-2xl border-2 border-red-500/80 bg-zinc-950 p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.95)]">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-red-500/40 bg-red-500/20 text-red-400">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h3 className="mt-3 font-mono text-base font-black text-red-300">
                {isZh ? '本次新小票生成失败！' : 'New Receipt Print Failed!'}
              </h3>
              {blockingError.code && (
                <span className="mt-1.5 inline-block rounded border border-red-500/40 bg-red-950 px-2 py-0.5 font-mono text-[10.5px] font-bold text-red-200">
                  {blockingError.code}
                </span>
              )}
              <p className="mt-3 font-mono text-xs leading-relaxed text-zinc-100">
                {blockingError.message}
              </p>
              <p className="mt-2.5 rounded-lg bg-amber-400/10 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-amber-300">
                {isZh
                  ? '注：下方保留的是你上一张旧小票，尚未被替换'
                  : 'Note: Your previous receipt is preserved underneath'}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                {onRetryFailed && (
                  <button
                    type="button"
                    onClick={onRetryFailed}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-300 px-4 py-2 font-mono text-xs font-bold text-zinc-950 shadow-lg hover:bg-amber-200"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>{isZh ? '立即重试本次生成' : 'Retry Now'}</span>
                  </button>
                )}
                {onDismissBlockingError && (
                  <button
                    type="button"
                    onClick={onDismissBlockingError}
                    className="inline-flex items-center gap-1 rounded-xl border border-zinc-700 bg-zinc-900 px-3.5 py-2 font-mono text-xs font-semibold text-zinc-200 hover:border-zinc-500 hover:text-white"
                  >
                    <span>{isZh ? '关闭提示，看回旧小票' : 'Dismiss & View Previous'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <div
          ref={receiptRef}
          data-testid="thermal-receipt-card"
          className="w-full select-text drop-shadow-[0_22px_38px_rgba(0,0,0,0.75)]"
        >
          {artTheme === 'classic' && <ZigZagEdge position="top" fill="#FAF7F0" />}
          {artTheme === 'fairy' && <ScallopLaceEdge position="top" />}

          <article className={`px-5 py-5 font-receipt sm:px-6 ${themeStyles.cardOuter}`}>
            {artTheme === 'fairy' && <FairyDecorOverlay />}
            {/* Store Header */}
            <header className="text-center">
              <div
                className={`mx-auto mb-1 inline-flex items-center justify-center gap-1.5 pb-0.5 font-mono text-[10px] font-extrabold uppercase tracking-[0.2em] ${themeStyles.headerRule}`}
              >
                <Receipt className="h-3 w-3" />
                <span>
                  {artTheme === 'pixel'
                    ? isZh
                      ? '★ 像素街机 · 聊天结算清单 ★'
                      : '★ 8-BIT CHAT CLEAR REPORT ★'
                    : artTheme === 'fairy'
                      ? isZh
                        ? '✦ 星月魔法解忧账单铺 ✦'
                        : '✦ ENCHANTED HEART APOTHECARY ✦'
                      : isZh
                        ? 'DM RECEIPT · 聊天关系小票单'
                        : 'DM RECEIPT · OFFICIAL AUDIT'}
                </span>
              </div>

              <h2
                className={`mt-1.5 font-mono text-lg font-black leading-tight sm:text-xl ${themeStyles.titleText}`}
              >
                {fmt(receipt.store_header.branch_name)}
              </h2>

              <p
                className={`mt-0.5 font-mono text-[11px] font-bold uppercase tracking-wide ${themeStyles.subtitleText}`}
              >
                {fmt(receipt.store_header.vibe_diagnosis)}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 font-mono text-[10px]">
                <span
                  className={`rounded border px-2 py-0.5 font-extrabold uppercase tracking-wider ${dangerBadgeClass}`}
                >
                  {isZh
                    ? `危险评级: ${{
                        LOW: '安全舒适',
                        ELEVATED: '轻度上头',
                        CRITICAL: '高危红温',
                        BIOHAZARD: '剧毒快逃',
                      }[receipt.store_header.danger_level]}`
                    : `HAZARD: ${receipt.store_header.danger_level}`}
                </span>
                <span
                  className={`rounded border px-2 py-0.5 font-semibold ${themeStyles.divider} ${themeStyles.bodyText}`}
                >
                  {isZh ? displayedLensMeta.zhCashierName : displayedLensMeta.cashierName}
                </span>
                {!isPresetSample && (
                  <span
                    className={`rounded border px-2 py-0.5 font-bold ${themeStyles.divider} ${themeStyles.strongText}`}
                  >
                    {receipt.privacy_mode === 'inside_joke'
                      ? isZh
                        ? '🔓 私聊原梗版'
                        : '🔓 INSIDE-JOKE'
                      : isZh
                        ? '🛡️ 外发脱敏版'
                        : '🛡️ SHARE-SAFE'}
                  </span>
                )}
                {receipt.is_local_fallback && (
                  <span className="rounded border border-zinc-800 bg-amber-200 px-1.5 py-0.5 font-bold text-zinc-900">
                    {isZh ? '本地统计版' : 'LOCAL MODE'}
                  </span>
                )}
              </div>
            </header>

            {/* Meta Info Strip */}
            <div
              className={`mt-3.5 border-y py-2 font-mono text-[10.5px] leading-relaxed ${themeStyles.divider} ${themeStyles.bodyText}`}
            >
              <div className="flex justify-between gap-2">
                <span>{isZh ? '聊天双方:' : 'CUSTOMERS:'}</span>
                <span className={`text-right font-bold ${themeStyles.strongText}`}>
                  {shownPersonA} &amp; {shownPersonB}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span>{isZh ? '流水单号:' : 'ORDER #:'}</span>
                <span>
                  {receiptSerial}
                  {!isPresetSample && printCount > 0
                    ? ` · #${printCount}${printedAtTime ? ` (${printedAtTime})` : ''}`
                    : ''}
                </span>
              </div>
              {localStats?.totalMessages ? (
                <div className="flex justify-between gap-2">
                  <span>{isZh ? '聊天统计:' : 'VERIFIED LOG:'}</span>
                  <span>
                    {localStats.totalMessages.toLocaleString()} {isZh ? '条消息' : 'MSGS'} ·{' '}
                    {localStats.dateRangeLabel || `${localStats.activeDays || 1}D`}
                  </span>
                </div>
              ) : (
                <div className="flex justify-between gap-2">
                  <span>{isZh ? '识别来源:' : 'SCAN SOURCE:'}</span>
                  <span>
                    {isZh ? '聊天截图智能识别' : 'VISION MULTIMODAL AUDIT'}
                  </span>
                </div>
              )}
            </div>

            {/* Relationship Personality Archetype Card */}
            {receipt.archetype && (
              <section className={`mt-3.5 p-2.5 ${themeStyles.archetypeBox}`}>
                <div
                  className={`flex items-center justify-between font-mono text-[9.5px] font-extrabold uppercase tracking-widest ${themeStyles.mutedText}`}
                >
                  <span className="flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    {isZh ? '关系人格会员卡' : 'RELATIONSHIP ARCHETYPE'}
                  </span>
                  <span>
                    {isZh
                      ? artTheme === 'pixel'
                        ? '玩家属性'
                        : artTheme === 'fairy'
                          ? '灵魂塔罗'
                          : '专属档案'
                      : artTheme === 'pixel'
                        ? 'PLAYER CLASS'
                        : artTheme === 'fairy'
                          ? 'SOUL TAROT'
                          : 'CLUB CARD'}
                  </span>
                </div>
                <p className={`mt-1 font-mono text-xs font-black leading-snug ${themeStyles.strongText}`}>
                  {fmt(receipt.archetype.archetype_title)}
                </p>
                <p className={`mt-0.5 font-mono text-[10px] font-semibold ${themeStyles.bodyText}`}>
                  {fmt(receipt.archetype.attachment_pairing)}
                </p>
                <p className={`mt-0.5 font-mono text-[10px] font-bold uppercase tracking-wide ${themeStyles.strongText}`}>
                  ★ {fmt(receipt.archetype.compatibility_note)}
                </p>
                <p
                  className={`mt-1.5 border-t border-dotted pt-1.5 font-mono text-[10.5px] italic leading-snug ${themeStyles.divider} ${themeStyles.bodyText}`}
                >
                  &ldquo;{fmt(receipt.archetype.unspoken_truth)}&rdquo;
                </p>
              </section>
            )}

            {/* Itemized Emotional Charges */}
            <section className="mt-3.5">
              <div
                className={`flex justify-between border-b pb-1 font-mono text-[10px] font-extrabold uppercase tracking-wider ${themeStyles.divider} ${themeStyles.mutedText}`}
              >
                <span>
                  {isZh ? '数量 / 情绪消费明细' : 'QTY / ITEMIZED CHARGES'}
                </span>
                <span>{isZh ? '金额' : 'AMOUNT'}</span>
              </div>

              <div className={`divide-y divide-dotted ${artTheme === 'pixel' ? 'divide-[#2A3150]' : artTheme === 'fairy' ? 'divide-[#E9D5FF]' : 'divide-zinc-300'}`}>
                {receipt.line_items.map((item, idx) => {
                  const rowMasked = isBlackedOut(`item-row-${idx}`);
                  const noteMasked = hideEventDetails || isBlackedOut(`item-note-${idx}`);
                  return (
                    <div key={idx} className="py-2">
                      <div
                        onClick={() => toggleLineBlackout(`item-row-${idx}`)}
                        title={isZh ? '点击可涂黑/恢复此项标题' : 'Click to toggle blackout on this item'}
                        className={`flex cursor-pointer items-baseline justify-between gap-2 font-mono text-xs font-extrabold hover:opacity-80 ${themeStyles.strongText}`}
                      >
                        <div className="flex items-baseline gap-1.5">
                          <span className={`inline-block min-w-[34px] text-[11px] font-bold ${themeStyles.mutedText}`}>
                            {item.qty}
                          </span>
                          <span>
                            {rowMasked
                              ? isZh
                                ? '████████ [机密消费项已涂黑]'
                                : '████████ [CLASSIFIED SKU]'
                              : fmt(item.item_name)}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-black">
                          {isZh && item.price.toUpperCase() === 'PRICELESS' ? '无价' : item.price}
                        </span>
                      </div>
                      <p
                        onClick={() => toggleLineBlackout(`item-note-${idx}`)}
                        title={isZh ? '点击可单独涂黑/恢复此条具体细节' : 'Click to toggle blackout on this detail'}
                        className={`mt-0.5 cursor-pointer pl-[40px] font-mono text-[10.5px] leading-snug hover:opacity-75 ${themeStyles.mutedText}`}
                      >
                        ↳{' '}
                        {rowMasked || noteMasked
                          ? isZh
                            ? '██████████ [具体事件细节已脱敏隐藏]'
                            : '██████████ [EVENT DETAILS REDACTED]'
                          : fmt(item.subtext_note)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Effort / Simp Balance Meter */}
            <section className={`mt-3.5 border-t pt-2.5 ${themeStyles.divider}`}>
              <div
                className={`flex items-center justify-between font-mono text-[10px] font-extrabold uppercase tracking-wider ${themeStyles.strongText}`}
              >
                <span>
                  {artTheme === 'pixel'
                    ? isZh
                      ? '双人上头血条 HP'
                      : 'PARTY EFFORT HP BAR'
                    : isZh
                      ? '主动 / 上头指数对比'
                      : 'EFFORT & CHASER METER'}
                </span>
                <span>
                  {receipt.simp_meter.chaser === 'MUTUAL_CHAOS'
                    ? isZh
                      ? '双向奔赴 / 卧龙凤雏'
                      : 'MUTUAL CHAOS'
                    : isZh
                      ? `更上头: ${fmt(receipt.simp_meter.chaser)}`
                      : `CHASER: ${fmt(receipt.simp_meter.chaser)}`}
                </span>
              </div>

              <div className="mt-1.5 space-y-1.5 font-mono text-[10.5px]">
                <div>
                  <div className={`flex justify-between font-bold ${themeStyles.strongText}`}>
                    <span>{shownPersonA}</span>
                    <span>{receipt.simp_meter.person_a_score}/100</span>
                  </div>
                  <div className={`mt-0.5 w-full overflow-hidden ${themeStyles.barTrack}`}>
                    <div
                      className={`h-full ${themeStyles.barFillA}`}
                      style={{ width: `${Math.max(4, receipt.simp_meter.person_a_score)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className={`flex justify-between font-bold ${themeStyles.strongText}`}>
                    <span>{shownPersonB}</span>
                    <span>{receipt.simp_meter.person_b_score}/100</span>
                  </div>
                  <div className={`mt-0.5 w-full overflow-hidden ${themeStyles.barTrack}`}>
                    <div
                      className={`h-full ${themeStyles.barFillB}`}
                      style={{ width: `${Math.max(4, receipt.simp_meter.person_b_score)}%` }}
                    />
                  </div>
                </div>
              </div>

              <p className={`mt-1.5 font-mono text-[10.5px] leading-snug ${themeStyles.bodyText}`}>
                {fmt(receipt.simp_meter.verdict)}
              </p>
            </section>

            {/* Subtext Decoder */}
            <section className={`mt-3.5 border-t pt-2.5 ${themeStyles.divider}`}>
              <div
                className={`font-mono text-[10px] font-extrabold uppercase tracking-wider ${themeStyles.strongText}`}
              >
                {isZh
                  ? '潜台词破译器 (嘴上说的 VS 心里想的)'
                  : 'SUBTEXT DECODER (SAID VS. MEANT)'}
              </div>
              <div className="mt-1.5 space-y-2">
                {receipt.subtext_translator.map((entry, idx) => {
                  const quoteMasked = hideEventDetails || isBlackedOut(`quote-${idx}`);
                  return (
                    <div
                      key={idx}
                      onClick={() => toggleLineBlackout(`quote-${idx}`)}
                      title={isZh ? '点击可单独涂黑/恢复此条原话' : 'Click to toggle blackout on this quote'}
                      className={`cursor-pointer px-2.5 py-1.5 font-mono text-[10.5px] transition-opacity hover:opacity-85 ${themeStyles.subtextBox}`}
                    >
                      <div className={`font-bold ${themeStyles.bodyText}`}>
                        [{fmt(entry.speaker)}]{' '}
                        {isZh
                          ? receipt.privacy_mode === 'public_safe'
                            ? '表面姿态:'
                            : '原话:'
                          : receipt.privacy_mode === 'public_safe'
                            ? 'SURFACE VIBE:'
                            : 'TYPED:'}{' '}
                        {quoteMasked ? (
                          <span>
                            {isZh ? '████████ [原话已打码防社死]' : '████████ [QUOTE REDACTED]'}
                          </span>
                        ) : (
                          <span>&ldquo;{fmt(entry.what_they_said)}&rdquo;</span>
                        )}
                      </div>
                      <div className={`mt-0.5 font-semibold ${themeStyles.strongText}`}>
                        ⇒ {isZh ? '真实潜台词:' : 'BRAIN MEANT:'}{' '}
                        {fmt(entry.what_they_meant)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Green & Red Flags */}
            <section className={`mt-3.5 border-t pt-2.5 font-mono text-[10.5px] ${themeStyles.divider}`}>
              <div className={`font-extrabold uppercase tracking-wider ${themeStyles.strongText}`}>
                {isZh ? '加分项与翻车预警' : 'QUALITY INSPECTION FLAGS'}
              </div>
              <ul className="mt-1 space-y-1">
                {receipt.flags.green_flags.map((flag, i) => {
                  const masked = isBlackedOut(`gflag-${i}`);
                  return (
                    <li
                      key={`g-${i}`}
                      onClick={() => toggleLineBlackout(`gflag-${i}`)}
                      title={isZh ? '点击可涂黑/恢复此条' : 'Click to toggle blackout'}
                      className={`flex cursor-pointer items-start gap-1.5 hover:opacity-75 ${themeStyles.bodyText}`}
                    >
                      <span className={`shrink-0 font-black ${themeStyles.greenTag}`}>[+OK]</span>
                      <span>
                        {masked
                          ? isZh
                            ? '████████ [具体细节已隐藏]'
                            : '████████ [REDACTED]'
                          : fmt(flag)}
                      </span>
                    </li>
                  );
                })}
                {receipt.flags.red_flags.map((flag, i) => {
                  const masked = isBlackedOut(`rflag-${i}`);
                  return (
                    <li
                      key={`r-${i}`}
                      onClick={() => toggleLineBlackout(`rflag-${i}`)}
                      title={isZh ? '点击可涂黑/恢复此条' : 'Click to toggle blackout'}
                      className={`flex cursor-pointer items-start gap-1.5 hover:opacity-75 ${themeStyles.strongText}`}
                    >
                      <span className={`shrink-0 font-black ${themeStyles.redTag}`}>[!FLG]</span>
                      <span>
                        {masked
                          ? isZh
                            ? '████████ [具体高危细节已隐藏]'
                            : '████████ [REDACTED]'
                          : fmt(flag)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Era Lore & 2027 Forecast */}
            <section className={`mt-3.5 border-t pt-2.5 font-mono text-[10.5px] ${themeStyles.divider}`}>
              <div className={`font-extrabold uppercase tracking-wider ${themeStyles.strongText}`}>
                {isZh ? '当前阶段:' : 'ERA:'} {fmt(receipt.iconic_lore.era_title)}
              </div>
              <p className={`mt-1 leading-snug ${themeStyles.bodyText}`}>
                {fmt(receipt.iconic_lore.lore_summary)}
              </p>
              <p className={`mt-1.5 font-semibold ${themeStyles.strongText}`}>
                {isZh ? '2027 结局预言:' : '2027 FORECAST:'}{' '}
                {fmt(receipt.iconic_lore.forecast_2027)}
              </p>
            </section>

            {/* Totals & Verdict Ink Stamp */}
            <section className={`mt-3.5 pt-2.5 font-mono ${themeStyles.strongDivider}`}>
              <div className={`flex justify-between text-xs font-bold ${themeStyles.strongText}`}>
                <span>{isZh ? '情绪账单小计' : 'EMOTIONAL SUBTOTAL'}</span>
                <span>{receipt.totals.emotional_subtotal}</span>
              </div>
              <div className={`mt-0.5 flex justify-between text-[11px] font-semibold ${themeStyles.bodyText}`}>
                <span>{isZh ? '嘴硬 / 脑补附加税' : 'DELUSION / COPE TAX'}</span>
                <span>{receipt.totals.delusion_tax}</span>
              </div>

              <div className="my-3.5 flex justify-center">
                <div className={`px-3.5 py-1.5 text-center transition-all ${themeStyles.stampClass}`}>
                  <span className="block text-[9px] font-bold uppercase tracking-[0.22em] opacity-80">
                    {isZh ? '收银台最终盖章认定' : 'CASHIER FINAL VERDICT'}
                  </span>
                  <span className="mt-0.5 block text-sm font-black uppercase tracking-tight">
                    {fmt(receipt.totals.final_verdict)}
                  </span>
                </div>
              </div>
            </section>

            {/* Perforated Tear-Off Coupon + Share Dare + Barcode + Viral Host Watermark */}
            <footer className={`mt-3 border-t-2 pt-3 text-center font-mono ${themeStyles.divider}`}>
              <div className={`text-[9.5px] font-bold uppercase tracking-widest ${themeStyles.mutedText}`}>
                {artTheme === 'fairy'
                  ? isZh
                    ? '✦ · ✧ · 沿魔法封印撕下优惠券甩进聊天框 · ✧ · ✦'
                    : '✦ · ✧ · TEAR ALONG MAGIC SEAL & SHARE · ✧ · ✦'
                  : `✂ - - - ${isZh ? '沿虚线撕下优惠券甩进聊天框' : 'DETACH COUPON & SEND TO CHAT'} - - - ✂`}
              </div>
              <p
                className={`mt-1.5 px-2.5 py-1 text-[11px] font-extrabold uppercase leading-snug ${themeStyles.couponBox}`}
              >
                {fmt(receipt.totals.coupon_roast)}
              </p>
              {receipt.totals.share_dare && (
                <p className={`mt-1.5 text-[10px] leading-snug ${themeStyles.bodyText}`}>
                  {fmt(receipt.totals.share_dare)}
                </p>
              )}

              <div className="mt-3">
                <ReceiptBarcode
                  seed={`${receipt.store_header.branch_name}-${receipt.totals.final_verdict}`}
                  color={themeStyles.barcodeColor}
                />
                <p className={`mt-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] ${themeStyles.mutedText}`}>
                  {printDateLabel} · {shareHostWatermark}
                </p>
              </div>
            </footer>
          </article>

          {artTheme === 'classic' && <ZigZagEdge position="bottom" fill="#FAF7F0" />}
          {artTheme === 'fairy' && <ScallopLaceEdge position="bottom" />}
        </div>
      </div>

      {/* v1.1 Feedback Hook Bar */}
      <FeedbackHooks language={language} />
    </div>
  );
};
