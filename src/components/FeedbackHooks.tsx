import React, { useState } from 'react';
import { Lock, CheckCircle2, MessageSquareHeart } from 'lucide-react';
import type { ReceiptLanguage } from '../types/receipt';

interface FeedbackHooksProps {
  language?: ReceiptLanguage;
}

export const FeedbackHooks: React.FC<FeedbackHooksProps> = ({ language = 'en' }) => {
  const isZh = language === 'zh';
  const [votedFeature, setVotedFeature] = useState<string | null>(null);

  const upcomingFeatures = [
    {
      id: 'dark-receipt',
      label: 'Dark Receipt Theme (v1.1)',
      zhHint: '暗黑黑金小票主题 (v1.1 待解锁)',
    },
    {
      id: 'story-card',
      label: '9:16 Wrapped Story Card (v1.1)',
      zhHint: '9:16 年度总结竖屏海报 (v1.1 待解锁)',
    },
    {
      id: 'brutal-mode',
      label: 'Brutal Mode · No Mercy (v1.1)',
      zhHint: '火力全开毒舌模式 (v1.1 待解锁)',
    },
  ];

  const selectedObj = upcomingFeatures.find((f) => f.id === votedFeature);

  return (
    <div
      data-testid="feedback-hooks-bar"
      className="mt-4 w-full max-w-[435px] rounded-xl border border-zinc-800/90 bg-zinc-900/70 p-3.5 text-center"
    >
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-300">
          <CheckCircle2 className="h-3 w-3" />
          <span>{isZh ? '4款主题皮肤已解锁' : '4 Art Themes Active'}</span>
        </span>

        {upcomingFeatures.map((feat) => {
          const isSelected = votedFeature === feat.id;
          return (
            <button
              key={feat.id}
              type="button"
              onClick={() => setVotedFeature(feat.id)}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                isSelected
                  ? 'border-amber-300/70 bg-amber-300/15 text-amber-200'
                  : 'border-zinc-700/80 bg-zinc-950/60 text-zinc-400 hover:border-zinc-600 hover:text-zinc-300'
              }`}
              title={isZh ? feat.zhHint : 'Vote to unlock in v1.1!'}
            >
              <Lock className="h-2.5 w-2.5 opacity-75" />
              <span>{isZh ? feat.zhHint : feat.label}</span>
            </button>
          );
        })}
      </div>

      <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] leading-relaxed text-zinc-400">
        <MessageSquareHeart className="h-3.5 w-3.5 shrink-0 text-amber-300" />
        <span>
          {votedFeature
            ? isZh
              ? `已记录！欢迎在 Merry Shipmas 作品评论区提名「${selectedObj?.label}」，我们将在 v1.1 版本为你解锁！`
              : `Noted! Drop a quick Shipmas review mentioning "${selectedObj?.label}" and we'll ship it in v1.1!`
            : isZh
              ? '正在 Merry Shipmas 互测评审？欢迎留言告诉我们 v1.1 先解锁哪个新主题或海报格式！'
              : 'Reviewing on Merry Shipmas? Let us know which theme or export format to unlock in v1.1!'}
        </span>
      </p>
    </div>
  );
};
