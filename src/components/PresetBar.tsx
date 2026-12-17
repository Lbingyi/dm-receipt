import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import { PRESET_SCENARIOS, type PresetScenario } from '../data/presets';
import type { ReceiptLanguage } from '../types/receipt';

interface PresetBarProps {
  activePresetId: string | null;
  language?: ReceiptLanguage;
  onSelectPreset: (preset: PresetScenario) => void;
}

export const PresetBar: React.FC<PresetBarProps> = ({
  activePresetId,
  language = 'en',
  onSelectPreset,
}) => {
  const isZh = language === 'zh';

  return (
    <section aria-label="Instant Preset Receipts" className="w-full">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-300/90">
          <Sparkles className="h-3.5 w-3.5" />
          <span>
            {isZh
              ? '官方示例样张（0毫秒免上传 · 点一下秒看爆款关系梗）'
              : 'Instant Sample Receipts (0ms · No Upload Needed)'}
          </span>
        </div>
        <span className="text-[11px] font-mono text-zinc-500">
          {isZh
            ? '给不敢传隐私聊天的路人/评委秒体验用的预设样本'
            : 'Tap any relationship archetype to preview'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {PRESET_SCENARIOS.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              data-testid={`preset-btn-${preset.id}`}
              aria-pressed={isActive}
              onClick={() => onSelectPreset(preset)}
              className={`group relative flex flex-col items-start overflow-hidden rounded-xl px-3.5 py-2.5 text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                isActive
                  ? 'border-2 border-amber-300 bg-amber-300/20 pl-4 shadow-[0_0_24px_rgba(252,211,77,0.25)] ring-1 ring-amber-300/40'
                  : 'border border-zinc-800/80 bg-zinc-900/50 opacity-75 hover:border-zinc-600 hover:bg-zinc-900 hover:opacity-100'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1.5 bg-amber-300"
                />
              )}
              <div className="flex w-full items-center justify-between gap-1.5">
                <span
                  className={`text-xs font-mono font-bold transition-colors ${
                    isActive
                      ? 'text-amber-100'
                      : 'text-zinc-300 group-hover:text-amber-200'
                  }`}
                >
                  <span className="mr-1.5">{preset.emoji}</span>
                  {isZh ? preset.zhButtonLabel : preset.buttonLabel}
                </span>
                {isActive && (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-amber-300 px-1.5 py-0.5 text-[10px] font-mono font-black text-zinc-950 shadow-sm">
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                    <span>{isZh ? '已选中' : 'ACTIVE'}</span>
                  </span>
                )}
              </div>
              <p
                className={`mt-1 line-clamp-2 text-[11px] leading-snug ${
                  isActive ? 'text-amber-50/90' : 'text-zinc-500 group-hover:text-zinc-400'
                }`}
              >
                {isZh ? preset.zhTagline : preset.tagline}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
};
