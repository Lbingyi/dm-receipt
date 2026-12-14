import React from 'react';
import { Sparkles } from 'lucide-react';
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
              ? '官方示例样张（0毫秒免上传 · 点一下秒看欧美爆款关系梗）'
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
              onClick={() => onSelectPreset(preset)}
              className={`group relative flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150 ${
                isActive
                  ? 'border-amber-300/80 bg-amber-300/10 shadow-[0_0_20px_rgba(252,211,77,0.12)]'
                  : 'border-zinc-800 bg-zinc-900/70 hover:border-zinc-700 hover:bg-zinc-900'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-1.5">
                <span className="text-xs font-mono font-bold text-zinc-100 group-hover:text-amber-200">
                  <span className="mr-1.5">{preset.emoji}</span>
                  {isZh ? preset.zhButtonLabel : preset.buttonLabel}
                </span>
                {isActive && (
                  <span className="rounded bg-amber-300/20 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-amber-300">
                    {isZh ? '示例' : 'LIVE'}
                  </span>
                )}
              </div>
              <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-zinc-400">
                {isZh ? preset.zhTagline : preset.tagline}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
};
