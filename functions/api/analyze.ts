export interface Env {
  AI_BASE_URL?: string;
  AI_API_KEY?: string;
  AI_MODEL?: string;
  AI_PRIMARY_MODEL?: string;
  AI_FALLBACK_MODELS?: string;
}

type RoastLens = 'classic' | 'psychic' | 'corporate' | 'bestie';
type ReceiptLanguage = 'en' | 'zh';

interface AnalyzeRequestBody {
  mode: 'text' | 'screenshots';
  lens?: RoastLens;
  language?: ReceiptLanguage;
  localStats?: {
    totalMessages?: number;
    activeDays?: number;
    dateRangeLabel?: string;
    messageCountByPerson?: Record<string, number>;
    initiatorCountByPerson?: Record<string, number>;
    medianReplyMinutesByPerson?: Record<string, number>;
    doubleTextStreaksByPerson?: Record<string, number>;
    lateNightPercentage?: number;
  };
  sampledTranscript?: string;
  images?: string[];
}

// Per-isolate sliding window IP rate limiter (6 req/min, 25 req/day)
const ipHistory = new Map<string, number[]>();
const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
const MAX_PER_MINUTE = 6;
const MAX_PER_DAY = 25;

function checkRateLimit(ip: string): { allowed: boolean; retryReason?: string } {
  const now = Date.now();
  const prev = ipHistory.get(ip) || [];
  const withinDay = prev.filter((ts) => now - ts < DAY_MS);

  if (withinDay.length >= MAX_PER_DAY) {
    ipHistory.set(ip, withinDay);
    return {
      allowed: false,
      retryReason:
        'Daily free-tier receipt limit reached for this IP. Check out your local stats receipt or try a preset demo!',
    };
  }

  const withinMinute = withinDay.filter((ts) => now - ts < MINUTE_MS);
  if (withinMinute.length >= MAX_PER_MINUTE) {
    ipHistory.set(ip, withinDay);
    return {
      allowed: false,
      retryReason:
        'Cashier is printing too fast (rate limit reached). Wait 30 seconds or view your local stats receipt below!',
    };
  }

  withinDay.push(now);
  ipHistory.set(ip, withinDay);
  return { allowed: true };
}

const LENS_INSTRUCTIONS: Record<RoastLens, string> = {
  classic:
    'LENS: Deadpan CVS Cashier. Frame their relationship as funny retail line items, surcharges, and store warranties with sharp dry wit.',
  psychic:
    'LENS: Attachment-Style Psychic (Co-Star meets MBTI). Focus deeply on anxious/avoidant micro-signals, unspoken tension, and nervous-system truths that make them gasp "how did it know?!"',
  corporate:
    'LENS: Corporate HR & Q4 Performance Auditor. Frame their texting habits as response-time SLAs, emotional KPIs, scope creep, stakeholder alignment, and Performance Improvement Plans.',
  bestie:
    'LENS: Unfiltered Bestie Intervention. Clock every cope phrase and excuse with affectionate, fiercely perceptive best-friend honesty while secretly rooting for them.',
};

function buildSystemPrompt(lang: ReceiptLanguage): string {
  if (lang === 'zh') {
    return `你是 "DM RECEIPT（聊天热敏小票打印机）" 的首席毒舌又懂人心的收银员兼关系心理侧写师。你的工作是把用户的真实聊天截图或聊天记录，打印成一张让人拍案叫绝、忍不住立刻截图发给对方的超市热敏小票。

语言与网感铁律（必须严格遵守）：
1. **所有展示文案全部使用地道、鲜活、有网感的简体中文**（除 JSON 固定枚举值 LOW / ELEVATED / CRITICAL / BIOHAZARD、PERSON_A / PERSON_B / MUTUAL_CHAOS 保持大写英文外）。
2. **极度贴合真实聊天细节**：必须精准捕捉他们聊天的真实梗、口头禅、黑话（如打瓦/游戏黑话/表情包糊弄/会员白嫖/嘴硬心软/秒回或已读不回等），严禁套用空洞的星座鸡汤或公文腔！
3. **戳中心理共鸣点（性格测试爆款法则）**：最容易裂变的分析不是单纯骂人，而是“嘴上犀利吐槽微习惯，底层却一针见血看穿两人没说出口的默契、羁绊或小心思（archetype.unspoken_truth）”，让测试者产生被看穿的暗爽感，立刻转发给对方说“救命这小票把咱俩看透了”。
4. 保持幽默好玩、不伤自尊：只调侃聊天习惯、嘴硬、拖延、搞笑脑回路，绝不涉及恶意人身攻击。金额可用趣味人民币或梗价（如 "¥49.90"、"¥0.00"、"¥88.00"、"无价 PRICELESS"）。
5. 只输出一个合法的 JSON 对象，不要包含任何多余解释文字。`;
  }

  return `You are the Head Cashier & Relationship Profiler at "DM RECEIPT", a viral internet culture receipt printer (Receiptify meets Spotify Wrapped meets MBTI/Co-Star) that turns real chat conversations into devastatingly perceptive, hilarious CVS-style thermal store receipts.

VOICE, PSYCHOLOGY & VIRAL SHAREABILITY RULES:
1. Write in sharp, dry, internet-native English (even if the source chat contains non-English slang, translate/adapt the inside jokes naturally into vivid English). Quote or riff on their ACTUAL texting habits, slang, reply gaps, stickers, cope phrases, and power dynamics.
2. HIT THE PERSONALITY-TEST SWEET SPOT: Great viral results make people feel uncannily SEEN rather than insulted. Mix funny roasts with affectionate psychological insight ("archetype.unspoken_truth") so the user immediately screenshots the receipt and sends it to the other person saying "bro why did this clock us so hard".
3. NEVER use corny AI clichés ("rollercoaster", "tapestry", "delve", "chaotic energy", "partner in crime", "buckle up", "symphony"). Keep every line deadpan, specific, and screenshot-worthy.
4. Keep roasts playful and socially safe: roast texting habits, delusion, procrastination, dry replies, and simp behavior—NEVER make cruel attacks about trauma, self-harm, protected attributes, or illegal acts.
5. Return ONLY a single valid JSON object matching the exact requested schema. No markdown prose before or after the JSON.`;
}

function getReceiptSchema(lang: ReceiptLanguage): string {
  const langHint =
    lang === 'zh'
      ? '（除 danger_level / chaser / speaker 等固定枚举键外，所有文案值请用地道好玩的简体中文填写！）'
      : '(Write all string values in punchy, screenshot-worthy English!)';

  return `OUTPUT STRICT JSON SCHEMA ${langHint} — provide 6 to 8 items in "line_items":
{
  "store_header": {
    "branch_name": "Funny themed store name + #number matching their exact chat vibe (max 28 chars, e.g. 'DELUSION PHARMACY #0234' or '赛博义气五金店 #0725')",
    "vibe_diagnosis": "2-5 word dynamic diagnosis label",
    "danger_level": "LOW" | "ELEVATED" | "CRITICAL" | "BIOHAZARD"
  },
  "participants_detected": {
    "person_a_label": "PERSON_A (or visible left-bubble contact name in screenshot mode)",
    "person_b_label": "PERSON_B (or 'YOU (RIGHT)' / '我方(右)' / visible right-bubble name in screenshot mode)"
  },
  "archetype": {
    "archetype_title": "Viral relationship personality pairing title (e.g. 'GOLDEN RETRIEVER × AVOIDANT NIGHT OWL' or '嘴硬打瓦兄弟 × 随手买会员大冤种')",
    "attachment_pairing": "Concise 1-line dynamic pairing for PERSON_A × PERSON_B",
    "compatibility_note": "Short punchy stat ratio (e.g. '98% 赛博默契 · 2% 正经聊天')",
    "unspoken_truth": "1-2 sentences of uncannily perceptive psychological truth about why these two text like this—make them feel deeply seen"
  },
  "line_items": [
    {
      "qty": "count or % grounded in actual chat details (e.g. '3x', '88VIP', '21:42')",
      "item_name": "Receipt item name referencing a SPECIFIC detail from their chat",
      "subtext_note": "1-line deadpan sub-note roasting the exact habit/joke from the chat",
      "price": "funny price string like '$49.99', '¥88.00', '$0.00', or 'PRICELESS'"
    }
  ],
  "simp_meter": {
    "chaser": "PERSON_A" | "PERSON_B" | "MUTUAL_CHAOS",
    "person_a_score": 0,
    "person_b_score": 0,
    "verdict": "1 sharp sentence explaining the effort/investment balance"
  },
  "flags": {
    "green_flags": ["specific green flag 1 grounded in their chat", "specific green flag 2 grounded in their chat"],
    "red_flags": ["specific red flag 1 grounded in their chat", "specific red flag 2 grounded in their chat"]
  },
  "subtext_translator": [
    {
      "speaker": "PERSON_A" | "PERSON_B",
      "what_they_said": "short REAL quote from their chat",
      "what_they_meant": "hilarious & honest translation of what their brain actually meant"
    },
    {
      "speaker": "PERSON_A" | "PERSON_B",
      "what_they_said": "second REAL quote from the other speaker",
      "what_they_meant": "hilarious & honest translation"
    }
  ],
  "iconic_lore": {
    "era_title": "Chapter title for this chat era",
    "lore_summary": "2 punchy sentences capturing their specific inside jokes, recurring loop, or unspoken bond.",
    "forecast_2027": "1 dry, funny prediction for where this duo ends up in 2027."
  },
  "totals": {
    "emotional_subtotal": "total matching items",
    "delusion_tax": "funny tax line",
    "final_verdict": "3-6 word bold stamp verdict",
    "coupon_roast": "1-line perforated coupon offer at bottom of receipt",
    "share_dare": "1 playful viral dare encouraging them to drop this receipt in the chat"
  }
}`;
}

function buildTextUserPrompt(
  stats: NonNullable<AnalyzeRequestBody['localStats']>,
  sampledTranscript: string,
  lens: RoastLens,
  lang: ReceiptLanguage,
): string {
  const countA = stats.messageCountByPerson?.PERSON_A ?? 0;
  const countB = stats.messageCountByPerson?.PERSON_B ?? 0;
  const measuredTotal = Math.max(1, countA + countB || stats.totalMessages || 1);
  const msgPctA = Math.round((countA / measuredTotal) * 100);
  const msgPctB = Math.max(0, 100 - msgPctA);

  return `Analyze this anonymized chat log and print their official 2026 DM Receipt (${lang === 'zh' ? '请用简体中文输出所有小票文案' : 'Output in English'}).
${LENS_INSTRUCTIONS[lens]}

[VERIFIED LOCAL METRICS]
- Total Messages Parsed Locally: ${stats.totalMessages ?? 'N/A'}
- Date Span: ${stats.dateRangeLabel ?? 'Recent'} (${stats.activeDays ?? 1} active days)
- Message Split: PERSON_A (${msgPctA}%) vs PERSON_B (${msgPctB}%)
- Conversation Initiator (after 6h+ silence): PERSON_A started ${stats.initiatorCountByPerson?.PERSON_A ?? 0}x | PERSON_B started ${stats.initiatorCountByPerson?.PERSON_B ?? 0}x
- Median Reply Speed: PERSON_A (${stats.medianReplyMinutesByPerson?.PERSON_A ?? '?'}m) | PERSON_B (${stats.medianReplyMinutesByPerson?.PERSON_B ?? '?'}m)
- Double-Text Streaks (3+ consecutive texts): PERSON_A (${stats.doubleTextStreaksByPerson?.PERSON_A ?? 0}x) | PERSON_B (${stats.doubleTextStreaksByPerson?.PERSON_B ?? 0}x)
- 12AM–5AM Goblin Hours Share: ${stats.lateNightPercentage ?? 0}%

Keep participant tokens as PERSON_A and PERSON_B throughout your text so the browser can toggle real names or redaction cleanly.

[SAMPLED ANONYMIZED EXCHANGES]
${sampledTranscript}

${getReceiptSchema(lang)}`;
}

function buildVisionUserPrompt(lens: RoastLens, lang: ReceiptLanguage, imageCount: number): string {
  const rightDefault = lang === 'zh' ? '我方 (右侧)' : 'YOU (RIGHT)';
  const leftDefault = lang === 'zh' ? '对方 (左侧)' : 'THEM (LEFT)';

  return `Read all ${imageCount} chat screenshot(s) carefully in chronological order and print their official 2026 DM Receipt (${lang === 'zh' ? '必须用简体中文输出小票内容，精准还原截图里的真实梗和对话细节！' : 'Output in sharp internet-native English, grounding every item in specific details from the screenshots!'}).
${LENS_INSTRUCTIONS[lens]}

Speaker convention:
- PERSON_A = Left-side chat bubbles (incoming sender; put their visible top-bar contact name or handle in participants_detected.person_a_label if visible, otherwise "${leftDefault}").
- PERSON_B = Right-side chat bubbles (screenshot owner, often green/blue bubbles on the right; set participants_detected.person_b_label to "${rightDefault}" unless their name is explicitly shown).

Inspect every detail across the screenshots: contact header, timestamps, stickers/memes, specific topics, dry 1-word replies vs paragraphs, and exact quotes. When referring to the two speakers inside line_items, simp_meter.verdict, and archetype, use PERSON_A and PERSON_B tokens so client-side name redaction works cleanly.

${getReceiptSchema(lang)}`;
}

function extractCleanJson(rawContent: string): unknown {
  const trimmed = rawContent.trim();
  const stripped = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(stripped);
}

function normalizeModelId(modelName: string, isGoogleEndpoint: boolean): string {
  const trimmed = modelName.trim();
  if (!trimmed) return '';
  if (isGoogleEndpoint && trimmed.startsWith('gemini-') && !trimmed.startsWith('models/')) {
    return `models/${trimmed}`;
  }
  return trimmed;
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

export const onRequestOptions = async (): Promise<Response> => {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
};

export const onRequestPost = async (context: {
  request: Request;
  env: Env;
}): Promise<Response> => {
  const { request, env } = context;

  // 1. Origin guard
  const origin = request.headers.get('Origin');
  if (origin) {
    try {
      const reqUrl = new URL(request.url);
      const originUrl = new URL(origin);
      const isLocal =
        originUrl.hostname === 'localhost' || originUrl.hostname === '127.0.0.1';
      if (!isLocal && originUrl.host !== reqUrl.host) {
        return jsonResponse(
          { error_code: 'FORBIDDEN_ORIGIN', message: 'Cross-origin requests are not permitted.' },
          403,
        );
      }
    } catch {
      return jsonResponse({ error_code: 'BAD_ORIGIN', message: 'Invalid Origin header.' }, 400);
    }
  }

  // 2. Environment key check
  const apiKey = (env.AI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'your_ai_studio_free_key_here') {
    return jsonResponse(
      {
        error_code: 'AI_UNCONFIGURED',
        message:
          'Live AI key is not configured yet — try the instant preset demos above or view your local stats receipt below!',
      },
      503,
    );
  }

  // 3. Payload size guard (<= 8 MB to comfortably support up to 9 compressed screenshots)
  const rawBody = await request.text();
  if (rawBody.length > 8_000_000) {
    return jsonResponse(
      {
        error_code: 'PAYLOAD_TOO_LARGE',
        message: 'Upload is too large (max 9 compressed screenshots or 15KB sampled text).',
      },
      413,
    );
  }

  let body: AnalyzeRequestBody;
  try {
    body = JSON.parse(rawBody) as AnalyzeRequestBody;
  } catch {
    return jsonResponse({ error_code: 'INVALID_JSON', message: 'Malformed JSON request body.' }, 400);
  }

  const lens: RoastLens =
    body.lens && ['classic', 'psychic', 'corporate', 'bestie'].includes(body.lens)
      ? body.lens
      : 'classic';

  const lang: ReceiptLanguage = body.language === 'zh' ? 'zh' : 'en';

  if (body.mode === 'screenshots') {
    if (!Array.isArray(body.images) || body.images.length === 0 || body.images.length > 9) {
      return jsonResponse(
        { error_code: 'INVALID_IMAGES', message: 'Please provide between 1 and 9 screenshots.' },
        400,
      );
    }
  } else if (body.mode === 'text') {
    if (!body.sampledTranscript || body.sampledTranscript.length > 15_000) {
      return jsonResponse(
        {
          error_code: 'INVALID_TRANSCRIPT',
          message: 'Sampled transcript is empty or exceeds the 15,000-character limit.',
        },
        400,
      );
    }
  } else {
    return jsonResponse({ error_code: 'INVALID_MODE', message: 'Mode must be "text" or "screenshots".' }, 400);
  }

  // 4. Per-IP sliding window rate limiter
  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'local-client';

  const limitCheck = checkRateLimit(clientIp);
  if (!limitCheck.allowed) {
    return jsonResponse(
      {
        error_code: 'RATE_LIMITED',
        message:
          limitCheck.retryReason ||
          'Cashier is on a quick break (rate limit reached). Check out your local stats receipt or try a preset demo!',
      },
      429,
    );
  }

  // 5. Build OpenAI-compatible messages
  const userMessageContent =
    body.mode === 'screenshots'
      ? [
          { type: 'text', text: buildVisionUserPrompt(lens, lang, body.images!.length) },
          ...(body.images || []).map((dataUri) => ({
            type: 'image_url',
            image_url: { url: dataUri },
          })),
        ]
      : buildTextUserPrompt(body.localStats || {}, body.sampledTranscript || '', lens, lang);

  // 6. Model failover chain with fast timeout protection
  const baseUrl = (
    env.AI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta/openai'
  ).replace(/\/+$/, '');
  const isGoogleEndpoint = baseUrl.includes('generativelanguage.googleapis.com');

  const configuredPrimary = (
    env.AI_MODEL ||
    env.AI_PRIMARY_MODEL ||
    'models/gemini-3.5-flash-lite'
  ).trim();
  const configuredFallbacks = (
    env.AI_FALLBACK_MODELS ||
    'models/gemini-3.1-flash-lite,models/gemini-3.8-flash,models/gemini-3.6-flash'
  )
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);

  // Always include safety fallbacks if older deprecated models were configured in env
  const safetyFallbacks = isGoogleEndpoint
    ? ['models/gemini-3.5-flash-lite', 'models/gemini-3.1-flash-lite', 'models/gemini-3.8-flash']
    : [];

  const modelChain = Array.from(
    new Set(
      [configuredPrimary, ...configuredFallbacks, ...safetyFallbacks]
        .map((m) => normalizeModelId(m, isGoogleEndpoint))
        .filter(Boolean),
    ),
  );

  let lastStatus = 502;
  let lastErrorDetail = '';

  for (const model of modelChain) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 22_000);

      let upstreamRes: Response;
      try {
        upstreamRes = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            temperature: 0.78,
            max_tokens: 4096,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: buildSystemPrompt(lang) },
              { role: 'user', content: userMessageContent },
            ],
          }),
        });
      } finally {
        clearTimeout(timeoutId);
      }

      lastStatus = upstreamRes.status;

      if (!upstreamRes.ok) {
        const errText = await upstreamRes.text().catch(() => '');
        lastErrorDetail = `${model} -> HTTP ${upstreamRes.status}`;
        if (
          upstreamRes.status === 429 ||
          upstreamRes.status >= 500 ||
          upstreamRes.status === 404 ||
          upstreamRes.status === 400
        ) {
          continue;
        }
        if (upstreamRes.status === 401 || upstreamRes.status === 403) {
          return jsonResponse(
            {
              error_code: 'AI_AUTH_FAILED',
              message:
                'Upstream AI API key was rejected (401/403). Verify AI_API_KEY in .dev.vars or Cloudflare settings.',
              detail: errText.slice(0, 180),
            },
            502,
          );
        }
        continue;
      }

      const completion = (await upstreamRes.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const rawContent = completion.choices?.[0]?.message?.content;
      if (!rawContent) {
        lastErrorDetail = `${model} -> empty choices content`;
        continue;
      }

      const parsedReceipt = extractCleanJson(rawContent) as Record<string, unknown>;
      parsedReceipt.model_used = model;
      parsedReceipt.cashier_lens = lens;

      return jsonResponse({ receipt: parsedReceipt, model_used: model }, 200);
    } catch (err) {
      lastErrorDetail = `${model} -> ${err instanceof Error ? err.message : 'fetch failed'}`;
      continue;
    }
  }

  return jsonResponse(
    {
      error_code: lastStatus === 429 ? 'UPSTREAM_RATE_LIMITED' : 'UPSTREAM_BUSY',
      message:
        'Free-tier AI quota is temporarily full across backup models. Your local stats receipt is still ready below!',
      detail: lastErrorDetail,
    },
    lastStatus === 429 ? 429 : 502,
  );
};
