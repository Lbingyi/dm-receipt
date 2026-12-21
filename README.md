# 🧾 DM Receipt by Lbingyi — Receiptify & Relationship Archetypes for Your Chats

> Fork maintained by [Lbingyi](https://github.com/Lbingyi). Original project by [MRX (@MRX0E)](https://github.com/MRX0E) — [MRX0E/dm-receipt](https://github.com/MRX0E/dm-receipt), built for Merry Shipmas 2026. All original credit goes to the author; this fork only rebrands the deployment and keeps upstream attribution intact.

Turn 1–3 chat screenshots, pasted dialogues, or WhatsApp `.zip` / `.txt` exports into a brutally perceptive **CVS-style thermal store receipt** complete with itemized emotional charges, subtext translations, chaser/effort meter, and a **Relationship Personality Archetype**.

Built for **Merry Shipmas 2026** (`Open build` + `Shelled AI`).

## ✨ Highlights

- **0ms Instant Archetype Presets**: Explore 5 pre-baked scenarios (*3AM Situationship*, *Co-Founder Crashout*, *Bro Group Chat*, *Work Bestie Tea*, *Domestic Couple*) completely offline with zero API calls.
- **4 Cashier Reading Lenses**: Switch between *Deadpan Cashier*, *Attachment Psychic*, *HR Audit*, and *Unfiltered Bestie*.
- **Browser-First Parsing & PII Scrubbing**: WhatsApp `.zip` / `_chat.txt`, raw pastes, and `.jsonl` archives are parsed 100% locally in the browser; phone numbers, emails, links, and participant names are scrubbed/aliased before sampling up to 120 exchanges.
- **Zero-Crash Local Fallback**: If upstream free-tier AI hits `429` or no `AI_API_KEY` is configured yet, text/archive inputs deterministically print a complete **Local Stats & Archetype Receipt** (`LOCAL STATS EXPRESS #429`) so the app never white-screens.
- **1-Click Name Redaction & Retina PNG Export**: Toggle `Redact Names` (`PERSON A` / `PERSON B`) and download a crisp 2.5x PNG slip with bundled local monospace fonts.

## 🚀 Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure your free Google AI Studio key (optional — presets & local fallback work without it!):
   Edit `.dev.vars` (already gitignored) and paste your key:
   ```ini
   AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
   AI_API_KEY=your_google_ai_studio_key
   AI_MODEL=gemini-2.5-flash
   AI_FALLBACK_MODELS=gemini-2.5-flash-lite,gemini-2.0-flash
   ```
3. Start the dev server (includes built-in `/api/analyze` middleware reading `.dev.vars` live):
   ```bash
   npm run dev
   ```

## ☁️ Deploying to Cloudflare Pages

1. Connect your GitHub repository to **Cloudflare Pages**.
2. Build command: `npm run build` · Build output directory: `dist`.
3. Add environment variables (`AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`, `AI_FALLBACK_MODELS`) under **Settings → Environment variables**.
