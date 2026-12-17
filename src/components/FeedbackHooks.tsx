import React, { useState } from 'react';
import { CheckCircle2, Sparkles, MessageSquareHeart } from 'lucide-react';
import type { ReceiptLanguage } from '../types/receipt';

interface FeedbackHooksProps {
  language?: ReceiptLanguage;
}

export const FeedbackHooks: React.FC<FeedbackHooksProps> = ({ language = 'en' }) => {
  const isZh = language === 'zh';
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);

  const unlockedV11Features = [
    {
      id: 'dark-receipt',
      label: 'Dark Gold Theme (Unlocked v1.1)',
      zhHint: '暗黑黑金主题 (v1.1 已解锁)',
    },
    {
      id: 'christmas-theme',
      label: 'Christmas Theme (Unlocked v1.1)',
      zhHint: '圣诞限定皮肤 (v1.1 已解锁)',
    },
    {
      id: 'story-card',
      label: '9:16 Wrapped Story Poster (Unlocked v1.1)',
      zhHint: '9:16 年度竖屏海报 (v1.1 已解锁)',
    },
    {
      id: 'brutal-mode',
      label: 'Brutal Mode · No Mercy (Unlocked v1.1)',
      zhHint: '火力全开毒舌模式 (v1.1 已解锁)',
    },
  ];

  const selectedObj = unlockedV11Features.find((f) => f.id === selectedFeature);

  return (
    <div
      data-testid="feedback-hooks-bar"
      className="mt-4 w-full max-w-[435px] rounded-xl border border-zinc-800/90 bg-zinc-900/70 p-3.5 text-center"
    >
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/50 bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] font-bold text-emerald-300">
          <Sparkles className="h-3 w-3" />
          <span>{isZh ? '6款主题皮肤已解锁' : '6 Art Themes Unlocked'}</span>
        </span>

        {unlockedV11Features.map((feat) => {
          const isSelected = selectedFeature === feat.id;
          return (
            <button
              key={feat.id}
              type="button"
              onClick={() => setSelectedFeature(feat.id)}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                isSelected
                  ? 'border-amber-300/70 bg-amber-300/15 text-amber-200'
                  : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200/90 hover:border-emerald-400/60 hover:text-emerald-100'
              }`}
              title={isZh ? feat.zhHint : 'Live now in v1.1!'}
            >
              <CheckCircle2 className="h-2.5 w-2.5 text-emerald-400" />
              <span>{isZh ? feat.zhHint : feat.label}</span>
            </button>
          );
        })}
      </div>

      <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] leading-relaxed text-zinc-400">
        <MessageSquareHeart className="h-3.5 w-3.5 shrink-0 text-amber-300" />
        <span>
          {selectedFeature
            ? isZh
              ? `「${selectedObj?.zhHint}」已在 v1.1 全面上线，可以直接在上方切换皮肤、毒舌模式或导出 9:16 竖屏海报体验！`
              : `"${selectedObj?.label}" is LIVE in v1.1! Try it directly above, and let us know what to build next!`
            : isZh
              ? 'v1.1 圣诞更新已全部解锁！感谢 Merry Shipmas 评审们的宝贵反馈，欢迎体验新皮肤与 9:16 竖屏海报！'
              : 'All v1.1 holiday upgrades are LIVE! Thank you Merry Shipmas reviewers—try the new themes, Brutal Mode & 9:16 Story export!'}
        </span>
      </p>
    </div>
  );
};
