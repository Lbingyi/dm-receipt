# DM Receipt — Antigravity v1 Technical Specification

> **Product**: "Receiptify for your DMs." Turn 1–3 chat screenshots, pasted chat logs, or WhatsApp `.zip` / `.txt` exports into a CVS-style thermal store receipt roast & relationship personality card.
> **Target Audience**: English-speaking communities (Reddit, X/Twitter, Discord, iMessage & WhatsApp users).
> **Contest Tracks**: Main Track **`Open build`** · Power-Up 1 **`Shelled AI`** ($700) · Power-Up 2 Empty.

## 1. Architecture & Core Constraints

- **Frontend**: Vite + React 18 + TypeScript + Tailwind CSS + `lucide-react` + local monospace fonts (`@fontsource/jetbrains-mono`, `@fontsource/space-mono`) for CORS-safe PNG export.
- **Client-Side Libraries**:
  - `fflate` (in-browser `.zip` extraction for iOS WhatsApp exports)
  - `html-to-image` (high-DPI PNG export of the rendered receipt card)
- **Backend Proxy**: **Cloudflare Pages Functions** (`functions/api/analyze.ts`) in the same GitHub repository, deployed atomically to Cloudflare Pages with zero database and zero user accounts.
- **AI Inference (100% Env-Driven OpenAI-Compatible Format)**:
  - Default upstream: **Google Gemini Flash Free Tier** (Google AI Studio key) via Google's official OpenAI-compatible endpoint (`https://generativelanguage.googleapis.com/v1beta/openai`), supporting both text and image inputs.
  - All provider configs (`AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL` / `AI_PRIMARY_MODEL`, `AI_FALLBACK_MODELS`) are read strictly from Worker environment variables. Never expose keys in frontend code or commit `.dev.vars` / `.env*` to GitHub.
  - Automatic model failover across `gemini-2.5-flash` -> `gemini-2.5-flash-lite` -> `gemini-2.0-flash` on `429`, `5xx`, `404`, or `400` model errors.
- **Zero-Crash & Offline Resilience**:
  - **Preset Demo Path**: Placed above the fold on the home screen; works 100% offline with zero network requests and zero `AI_API_KEY` required.
  - **Upstream Failure / Quota Exhaustion Degradation**: If the AI endpoint hits free-tier rate limits (`429`), errors out, or has no key configured, the UI **never white-screens**:
    1. Always render a visible, deterministic error alert (`data-testid="ai-error-banner"`).
    2. For text / `.txt` / `.zip` / `.jsonl` inputs, automatically render a complete **Local Stats Receipt** (populated deterministically from browser-computed metrics + psychological dynamic profiling) alongside the friendly notice so the user still gets a downloadable receipt.
    3. Keep all Preset Demo buttons immediately clickable from the error state.

## 2. Exact Privacy Copy Specification (`src/components/PrivacyNotice.tsx`)

- **Text & File Exports Bullet**:
  `"Text exports are parsed in your browser; only sampled, redacted snippets are sent for the AI roast."`
- **Screenshots Bullet**:
  `"Screenshots are sent to an AI service to be read. Don't upload anything you wouldn't show a stranger."`
- **Free-Tier API Terms Disclosure**:
  `"We run zero databases and store no chats or images. Live AI roasts default to the Google Gemini API free tier, where Google may use submitted content to improve its products under standard API terms."`

## 3. Shelled AI E2E Readiness & Deterministic `data-testid` Contract

| Element Role | Required `data-testid` | Expected Deterministic Behavior |
| --- | --- | --- |
| Preset Demo Button 1 | `preset-btn-3am-situationship` | Synchronously renders `DELUSION PHARMACY #0234` receipt (`0ms`, works without API key) |
| Preset Demo Button 2 | `preset-btn-cofounder-crashout` | Synchronously renders `STARTUP COPIUM DEPOT #502` receipt |
| Preset Demo Button 3 | `preset-btn-bro-group-chat` | Synchronously renders `BRO CODE HARDWARE #2407` receipt |
| Input Mode Tabs | `tab-screenshots` / `tab-text` | Switches between 1–3 screenshot dropzone and paste/file export input |
| Screenshot File Input | `screenshot-file-input` | Accepts `image/png,image/jpeg,image/webp` (1–3 files) |
| Top Header Crop Toggle | `trim-header-checkbox` | Crops top 12% status/contact bar locally on `<canvas>` |
| Text Paste Textarea | `chat-text-input` | Accepts pasted chat transcripts |
| Chat Export File Input | `chat-file-input` | Accepts `.txt,.zip,.jsonl` |
| Generate Receipt CTA | `print-receipt-submit` | Runs local parse + triggers `POST /api/analyze` |
| Receipt Root Card | `thermal-receipt-card` | Displays rendered receipt header, archetype badge, line items, flags, totals, and barcode |
| Name Redaction Toggle | `redact-names-toggle` | Swaps participant names to `PERSON A` / `PERSON B` in DOM & PNG output |
| Download PNG Button | `download-receipt-png` | Exports `thermal-receipt-card` via `html-to-image` |
| Friendly Error Banner | `ai-error-banner` | Appears deterministically on `429` / `5xx` / network error without crashing the page |
| v1.1 Feedback Hook Bar | `feedback-hooks-bar` | Non-intrusive feedback prompt + preview toggles (`Dark Receipt Theme`, `9:16 Story Card`, `Brutal Mode`) |
