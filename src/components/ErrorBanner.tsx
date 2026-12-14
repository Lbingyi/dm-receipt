import React from 'react';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { PRESET_SCENARIOS, type PresetScenario } from '../data/presets';

interface ErrorBannerProps {
  errorCode?: string;
  message: string;
  hasLocalFallback: boolean;
  onSelectPreset: (preset: PresetScenario) => void;
  onDismiss: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  errorCode,
  message,
  hasLocalFallback,
  onSelectPreset,
  onDismiss,
}) => {
  return (
    <div
      role="alert"
      data-testid="ai-error-banner"
      className="rounded-xl border border-amber-400/40 bg-amber-500/10 p-4 text-amber-100 shadow-lg"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-amber-300">
              <span>Register Tape Alert</span>
              {errorCode && (
                <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px]">
                  {errorCode}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-amber-100/90">{message}</p>
            {hasLocalFallback && (
              <p className="mt-1.5 text-[11px] font-mono text-emerald-300">
                ✓ Printed your deterministic Local Stats &amp; Archetype Receipt below so you still get a downloadable slip!
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded px-2 py-0.5 font-mono text-xs text-amber-300/80 hover:bg-amber-400/15 hover:text-amber-200"
          aria-label="Dismiss error alert"
        >
          ✕
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-amber-400/20 pt-2.5">
        <span className="mr-1 flex items-center gap-1 font-mono text-[11px] text-amber-200/80">
          <Sparkles className="h-3 w-3" />
          Try an instant demo:
        </span>
        {PRESET_SCENARIOS.slice(0, 3).map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onSelectPreset(preset)}
            className="rounded-md border border-amber-300/30 bg-zinc-950/60 px-2.5 py-1 font-mono text-[11px] text-amber-100 hover:border-amber-300 hover:bg-zinc-900"
          >
            {preset.emoji} {preset.buttonLabel}
          </button>
        ))}
      </div>
    </div>
  );
};
