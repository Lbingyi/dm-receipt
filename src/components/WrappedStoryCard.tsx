import React from 'react';
import { Receipt, Sparkles } from 'lucide-react';
import type {
  ReceiptAnalysis,
  ReceiptArtTheme,
  ReceiptLanguage,
} from '../types/receipt';

interface WrappedStoryCardProps {
  receipt: ReceiptAnalysis;
  artTheme: ReceiptArtTheme;
  redStamp: boolean;
  language: ReceiptLanguage;
  shownPersonA: string;
  shownPersonB: string;
  fmt: (text: string) => string;
  hideEventDetails: boolean;
  isBlackedOut: (key: string) => boolean;
  shareHostWatermark: string;
  printDateLabel: string;
}

export const WrappedStoryCard = React.forwardRef<HTMLDivElement, WrappedStoryCardProps>(
  (
    {
      receipt,
      artTheme,
      redStamp,
      language,
      shownPersonA,
      shownPersonB,
      fmt,
      hideEventDetails,
      isBlackedOut,
      shareHostWatermark,
      printDateLabel,
    },
    ref,
  ) => {
    const isZh = language === 'zh';

    const palette = (() => {
      switch (artTheme) {
        case 'dark_gold':
          return {
            outer: 'bg-gradient-to-b from-[#17130E] via-[#100D0A] to-[#080706] text-[#F5ECD7]',
            frame: 'border-[#D4AF37]/50 bg-[#14110D]/90',
            pill: 'border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#F6D776]',
            title: 'text-[#F6D776]',
            accent: 'text-[#E5C158]',
            body: 'text-[#E7DCC4]',
            muted: 'text-[#A69265]',
            box: 'border-[#D4AF37]/40 bg-[#D4AF37]/[0.07]',
            barTrack: 'bg-[#262017] border-[#D4AF37]/30',
            barA: 'bg-gradient-to-r from-[#D4AF37] to-[#F6D776]',
            barB: 'bg-[#7A6638]',
            stamp: redStamp
              ? 'border-[#F87171] bg-[#7F1D1D]/30 text-[#FCA5A5]'
              : 'border-[#F6D776] bg-[#D4AF37]/15 text-[#F6D776]',
          };
        case 'christmas':
          return {
            outer: 'bg-gradient-to-b from-[#133824] via-[#0F2C1C] to-[#281014] text-[#FCFBF5]',
            frame: 'border-[#FCA5A5]/35 bg-[#FCFBF5] text-[#1C2A21]',
            pill: 'border-[#991B1B]/40 bg-[#991B1B]/10 text-[#991B1B]',
            title: 'text-[#14532D]',
            accent: 'text-[#991B1B]',
            body: 'text-[#2D4033]',
            muted: 'text-[#526B5B]',
            box: 'border-[#166534]/30 bg-[#F2F7F3]',
            barTrack: 'bg-[#E3ECE5] border-[#166534]/35',
            barA: 'bg-[#14532D]',
            barB: 'bg-[#B91C1C]',
            stamp: redStamp
              ? 'border-[#B91C1C] bg-[#FEE2E2]/70 text-[#991B1B]'
              : 'border-[#14532D] bg-[#DCFCE7]/70 text-[#14532D]',
          };
        case 'pixel':
          return {
            outer: 'bg-gradient-to-b from-[#0A0C16] via-[#111528] to-[#090B12] text-[#E2FCEF]',
            frame: 'border-[#38F8B2] bg-[#121629]',
            pill: 'border-[#FDE047] bg-[#FDE047]/15 text-[#FDE047]',
            title: 'text-[#FDE047]',
            accent: 'text-[#38F8B2]',
            body: 'text-[#CBD5F7]',
            muted: 'text-[#8B98C7]',
            box: 'border-[#38F8B2]/45 bg-[#191F38]',
            barTrack: 'bg-[#090B14] border-[#38F8B2]/50',
            barA: 'bg-[#38F8B2]',
            barB: 'bg-[#FDE047]',
            stamp: redStamp
              ? 'border-[#FB7185] bg-[#FB7185]/15 text-[#FB7185]'
              : 'border-[#FDE047] bg-[#FDE047]/15 text-[#FDE047]',
          };
        case 'fairy':
          return {
            outer: 'bg-gradient-to-b from-[#3B1945] via-[#2B1236] to-[#1E0D28] text-[#3B1945]',
            frame: 'border-[#E9D5FF] bg-gradient-to-b from-[#FFF7FB] via-[#FDF4FF] to-[#F5F3FF]',
            pill: 'border-[#D8B4FE] bg-[#F3E8FF] text-[#7E22CE]',
            title: 'text-[#4A154B]',
            accent: 'text-[#BE185D]',
            body: 'text-[#582866]',
            muted: 'text-[#7E528A]',
            box: 'border-[#D8B4FE] bg-white/80',
            barTrack: 'bg-[#F3E8FF] border-[#D8B4FE]',
            barA: 'bg-gradient-to-r from-[#EC4899] to-[#A855F7]',
            barB: 'bg-[#C084FC]',
            stamp: redStamp
              ? 'border-[#E11D48] bg-[#FFE4E6]/70 text-[#BE123C]'
              : 'border-[#7E22CE] bg-[#F3E8FF]/80 text-[#6B21A8]',
          };
        case 'minimal':
          return {
            outer: 'bg-[#111215] text-zinc-950',
            frame: 'border-zinc-900 bg-white',
            pill: 'border-zinc-900 bg-zinc-100 text-zinc-900',
            title: 'text-zinc-950',
            accent: 'text-zinc-900',
            body: 'text-zinc-700',
            muted: 'text-zinc-500',
            box: 'border-zinc-300 bg-zinc-50',
            barTrack: 'bg-zinc-100 border-zinc-300',
            barA: 'bg-zinc-950',
            barB: 'bg-zinc-400',
            stamp: redStamp
              ? 'border-[#C81E1E] bg-[#C81E1E]/[0.04] text-[#C81E1E]'
              : 'border-zinc-950 bg-zinc-50 text-zinc-950',
          };
        case 'classic':
        default:
          return {
            outer: 'bg-gradient-to-b from-[#171614] via-[#100F0D] to-[#09090B] text-[#18181B]',
            frame: 'border-zinc-900 bg-[#FAF7F0]',
            pill: 'border-zinc-900 bg-amber-200/80 text-zinc-950',
            title: 'text-zinc-950',
            accent: 'text-[#991B1B]',
            body: 'text-zinc-700',
            muted: 'text-zinc-500',
            box: 'border-zinc-800/80 bg-zinc-900/[0.04]',
            barTrack: 'bg-zinc-200 border-zinc-800',
            barA: 'bg-zinc-900',
            barB: 'bg-zinc-500',
            stamp: redStamp
              ? 'border-[#B91C1C] bg-[#B91C1C]/[0.06] text-[#B91C1C]'
              : 'border-zinc-950 bg-zinc-950/[0.04] text-zinc-950',
          };
      }
    })();

    const topCharges = receipt.line_items.slice(0, 3);

    return (
      <div
        ref={ref}
        data-testid="wrapped-story-canvas"
        style={{ width: 450, height: 800 }}
        className={`relative flex flex-col justify-between overflow-hidden p-5 font-receipt ${palette.outer}`}
      >
        {/* Inner Framed Poster Card */}
        <div
          className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border-2 px-5 py-5 shadow-2xl ${palette.frame}`}
        >
          {artTheme === 'christmas' && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
              {/* Top-left holly & berries */}
              <svg className="absolute left-2 top-2 h-16 w-16" viewBox="0 0 64 64" fill="none">
                <path d="M12 14 C8 8, 4 14, 10 20 C8 24, 14 26, 18 20 Z" fill="#15803D" fillOpacity="0.28" stroke="#166534" strokeOpacity="0.55" strokeWidth="1" />
                <path d="M20 12 C26 6, 32 10, 28 16 C32 20, 26 24, 20 19 Z" fill="#15803D" fillOpacity="0.22" stroke="#166534" strokeOpacity="0.5" strokeWidth="1" />
                <circle cx="17" cy="16" r="2.4" fill="#B91C1C" fillOpacity="0.8" />
                <circle cx="21" cy="18.5" r="2" fill="#DC2626" fillOpacity="0.75" />
                <g stroke="#166534" strokeOpacity="0.35" strokeWidth="1.1" strokeLinecap="round">
                  <path d="M12 38 V48 M7 43 H17 M9 40 L15 46 M15 40 L9 46" />
                </g>
              </svg>
              {/* Top-right mini Christmas tree & snowflake */}
              <svg className="absolute right-2 top-2 h-16 w-16" viewBox="0 0 64 64" fill="none">
                <path d="M46 12 L40 22 H43 L37 32 H55 L49 22 H52 Z" fill="#15803D" fillOpacity="0.22" stroke="#14532D" strokeOpacity="0.55" strokeWidth="1" />
                <rect x="44.8" y="32" width="2.4" height="4" fill="#92400E" fillOpacity="0.55" />
                <circle cx="46" cy="10" r="2" fill="#D97706" fillOpacity="0.8" />
                <circle cx="44" cy="24" r="1.4" fill="#B91C1C" fillOpacity="0.75" />
                <circle cx="48" cy="28" r="1.4" fill="#D97706" fillOpacity="0.75" />
              </svg>
              {/* Bottom-left gift box */}
              <svg className="absolute bottom-2 left-2 h-14 w-14" viewBox="0 0 56 56" fill="none">
                <rect x="10" y="24" width="20" height="18" rx="2" fill="#FEE2E2" fillOpacity="0.65" stroke="#B91C1C" strokeOpacity="0.55" strokeWidth="1.2" />
                <rect x="8" y="20" width="24" height="5" rx="1" fill="#DCFCE7" fillOpacity="0.75" stroke="#166534" strokeOpacity="0.55" strokeWidth="1.1" />
                <line x1="20" y1="20" x2="20" y2="42" stroke="#B91C1C" strokeOpacity="0.65" strokeWidth="1.8" />
              </svg>
              {/* Bottom-right bells */}
              <svg className="absolute bottom-2 right-2 h-14 w-14" viewBox="0 0 56 56" fill="none">
                <path d="M22 24 C17 26, 15 34, 14 38 L27 41 C27 36, 28 29, 25 25 Z" fill="#FEF3C7" fillOpacity="0.7" stroke="#B45309" strokeOpacity="0.6" strokeWidth="1.1" />
                <path d="M33 23 C38 25, 41 33, 43 37 L30 40 C29 35, 29 28, 31 24 Z" fill="#FEF3C7" fillOpacity="0.7" stroke="#B45309" strokeOpacity="0.6" strokeWidth="1.1" />
                <circle cx="28" cy="23" r="2" fill="#B91C1C" fillOpacity="0.8" />
              </svg>
            </div>
          )}
          {/* 1. Top Wrapped Header */}
          <div className="text-center">
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-[0.18em] ${palette.pill}`}
            >
              <Receipt className="h-3 w-3" />
              <span>
                {artTheme === 'christmas'
                  ? isZh
                    ? '❄ DM RECEIPT · 2026 圣诞年度总结 ❄'
                    : '❄ DM RECEIPT · 2026 HOLIDAY WRAPPED ❄'
                  : isZh
                    ? 'DM RECEIPT · 2026 聊天年度总结'
                    : 'DM RECEIPT · 2026 CHAT WRAPPED'}
              </span>
            </div>

            <h2 className={`mt-3 font-mono text-xl font-black leading-tight ${palette.title}`}>
              {fmt(receipt.store_header.branch_name)}
            </h2>
            <p className={`mt-1 font-mono text-[11px] font-bold uppercase tracking-wide ${palette.accent}`}>
              {fmt(receipt.store_header.vibe_diagnosis)}
            </p>
            <p className={`mt-1.5 font-mono text-[11px] font-semibold ${palette.muted}`}>
              {shownPersonA} &times; {shownPersonB}
            </p>
          </div>

          {/* 2. Hero Relationship Archetype */}
          {receipt.archetype && (
            <div className={`rounded-xl border-2 p-3.5 ${palette.box}`}>
              <div
                className={`flex items-center justify-between font-mono text-[9.5px] font-extrabold uppercase tracking-widest ${palette.muted}`}
              >
                <span className="flex items-center gap-1">
                  <Sparkles className="h-3 w-3" />
                  {isZh ? '年度关系人格' : 'RELATIONSHIP ARCHETYPE'}
                </span>
                <span>{receipt.store_header.danger_level}</span>
              </div>
              <p className={`mt-1.5 font-mono text-sm font-black leading-snug ${palette.title}`}>
                {fmt(receipt.archetype.archetype_title)}
              </p>
              <p className={`mt-0.5 font-mono text-[10.5px] font-semibold ${palette.body}`}>
                {fmt(receipt.archetype.attachment_pairing)}
              </p>
              <p className={`mt-1 font-mono text-[10.5px] font-extrabold ${palette.accent}`}>
                ★ {fmt(receipt.archetype.compatibility_note)}
              </p>
              <p
                className={`mt-2 border-t border-dotted pt-2 font-mono text-[10.5px] italic leading-snug ${palette.body}`}
                style={{ borderColor: 'currentColor', opacity: 0.9 }}
              >
                &ldquo;{fmt(receipt.archetype.unspoken_truth)}&rdquo;
              </p>
            </div>
          )}

          {/* 3. Key Metrics: Effort Split + Top Highlights */}
          <div className="space-y-3">
            {/* Effort Split */}
            <div className={`rounded-xl border p-3 ${palette.box}`}>
              <div className={`flex items-center justify-between font-mono text-[10px] font-extrabold uppercase ${palette.title}`}>
                <span>{isZh ? '年度主动 / 上头指数' : 'EFFORT & CHASER INDEX'}</span>
                <span>
                  {receipt.simp_meter.chaser === 'MUTUAL_CHAOS'
                    ? isZh
                      ? '双向奔赴'
                      : 'MUTUAL CHAOS'
                    : fmt(receipt.simp_meter.chaser)}
                </span>
              </div>
              <div className="mt-2 space-y-1.5 font-mono text-[10.5px]">
                <div>
                  <div className={`flex justify-between font-bold ${palette.title}`}>
                    <span>{shownPersonA}</span>
                    <span>{receipt.simp_meter.person_a_score}%</span>
                  </div>
                  <div className={`mt-0.5 h-2 w-full overflow-hidden rounded-full border ${palette.barTrack}`}>
                    <div
                      className={`h-full ${palette.barA}`}
                      style={{ width: `${Math.max(5, receipt.simp_meter.person_a_score)}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className={`flex justify-between font-bold ${palette.title}`}>
                    <span>{shownPersonB}</span>
                    <span>{receipt.simp_meter.person_b_score}%</span>
                  </div>
                  <div className={`mt-0.5 h-2 w-full overflow-hidden rounded-full border ${palette.barTrack}`}>
                    <div
                      className={`h-full ${palette.barB}`}
                      style={{ width: `${Math.max(5, receipt.simp_meter.person_b_score)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Top 3 Iconic Charges */}
            <div className={`rounded-xl border p-3 ${palette.box}`}>
              <div className={`mb-1.5 font-mono text-[10px] font-extrabold uppercase tracking-wider ${palette.muted}`}>
                {isZh ? '年度三大名场面账单' : 'TOP 3 EMOTIONAL RECEIPT ITEMS'}
              </div>
              <div className="space-y-1.5 font-mono text-[11px]">
                {topCharges.map((item, idx) => {
                  const masked = isBlackedOut(`item-row-${idx}`) || hideEventDetails;
                  return (
                    <div key={idx} className="flex items-baseline justify-between gap-2">
                      <span className={`truncate font-bold ${palette.title}`}>
                        <span className={`mr-1.5 text-[10px] ${palette.muted}`}>{item.qty}</span>
                        {masked
                          ? isZh
                            ? '██████ [已脱敏]'
                            : '██████ [REDACTED]'
                          : fmt(item.item_name)}
                      </span>
                      <span className={`shrink-0 font-black ${palette.accent}`}>
                        {isZh && item.price.toUpperCase() === 'PRICELESS' ? '无价' : item.price}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 4. 2027 Annual Forecast + Verdict Stamp */}
          <div className="space-y-3 text-center">
            <div className={`rounded-lg border px-3 py-2 text-left font-mono text-[10.5px] leading-snug ${palette.box}`}>
              <span className={`font-extrabold uppercase ${palette.accent}`}>
                {isZh ? '2027 年度预言：' : '2027 FORECAST: '}
              </span>
              <span className={palette.body}>{fmt(receipt.iconic_lore.forecast_2027)}</span>
            </div>

            <div className="flex justify-center">
              <div className={`-rotate-2 rounded-lg border-2 px-4 py-1.5 font-mono ${palette.stamp}`}>
                <span className="block text-[8.5px] font-bold uppercase tracking-[0.2em] opacity-80">
                  {isZh ? '2026 年度盖章定性' : '2026 OFFICIAL VERDICT'}
                </span>
                <span className="mt-0.5 block text-sm font-black uppercase">
                  {fmt(receipt.totals.final_verdict)}
                </span>
              </div>
            </div>
          </div>

          {/* 5. Footer Attribution */}
          <div className={`border-t border-dotted pt-2 text-center font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] ${palette.muted}`}>
            {printDateLabel} · {shareHostWatermark}
          </div>
        </div>
      </div>
    );
  },
);

WrappedStoryCard.displayName = 'WrappedStoryCard';
