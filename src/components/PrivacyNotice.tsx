import React from 'react';
import { ShieldCheck, Image as ImageIcon, FileText, Info } from 'lucide-react';

interface PrivacyNoticeProps {
  activeTab: 'screenshots' | 'text';
}

export const PrivacyNotice: React.FC<PrivacyNoticeProps> = ({ activeTab }) => {
  return (
    <div
      data-testid="privacy-notice"
      className="mt-4 rounded-xl border border-zinc-800/90 bg-zinc-950/70 p-3.5 text-xs text-zinc-400"
    >
      <div className="mb-2 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
        <span>Transparent Data &amp; Privacy Disclosure</span>
      </div>

      <ul className="space-y-1.5 text-[12px] leading-relaxed">
        <li
          className={`flex items-start gap-2 rounded-lg px-2 py-1 transition-colors ${
            activeTab === 'text' ? 'bg-emerald-500/10 text-zinc-200' : 'text-zinc-400'
          }`}
        >
          <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span>
            Text exports are parsed in your browser; only sampled, redacted snippets are sent for the AI roast.
          </span>
        </li>
        <li
          className={`flex items-start gap-2 rounded-lg px-2 py-1 transition-colors ${
            activeTab === 'screenshots' ? 'bg-amber-500/10 text-zinc-200' : 'text-zinc-400'
          }`}
        >
          <ImageIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span>
            Screenshots are sent to an AI service to be read. Don&apos;t upload anything you wouldn&apos;t show a stranger.
          </span>
        </li>
      </ul>

      <div className="mt-2.5 flex items-start gap-2 border-t border-zinc-800/80 pt-2 text-[11px] leading-relaxed text-zinc-500">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
        <p>
          We run zero databases and store no chats or images. Live AI roasts default to the Google Gemini API free tier, where Google may use submitted content to improve its products under standard API terms.
        </p>
      </div>
    </div>
  );
};
