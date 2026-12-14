export interface Env {
  AI_BASE_URL?: string;
  AI_API_KEY?: string;
  AI_MODEL?: string;
  AI_PRIMARY_MODEL?: string;
  AI_FALLBACK_MODELS?: string;
}

type RoastLens = 'classic' | 'psychic' | 'corporate' | 'bestie';
type ReceiptLanguage = 'en' | 'zh';
type PrivacyMode = 'public_safe' | 'inside_joke';

interface AnalyzeRequestBody {
  mode: 'text' | 'screenshots';
  lens?: RoastLens;
  language?: ReceiptLanguage;
  privacyMode?: PrivacyMode;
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

// Per-isolate sliding window IP rate limiter (15 req/min, 60 req/day)
const ipHistory = new Map<string, number[]>();
const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
const MAX_PER_MINUTE = 15;
const MAX_PER_DAY = 60;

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

function buildPrivacyDirective(privacyMode: PrivacyMode, lang: ReceiptLanguage): string {
  const hardPiiRule =
    lang === 'zh'
      ? `【最高优先级硬性隐私红线】：严禁在输出 JSON 的任何字段中出现真实的手机号码、微信号、QQ号、邮箱、银行卡号、密码、验证码、具体住址或公司/学校全称！如果在截图中看到了手机号或账号，必须直接省略或替换为 "[账号已脱敏]"`
      : `[MANDATORY HARD PII FIREWALL]: NEVER output any real phone numbers, account IDs, handles, passwords, verification codes, emails, street addresses, or employer/school full names seen in the chat or screenshots! Always omit them or write "[REDACTED]".`;

  if (privacyMode === 'public_safe') {
    if (lang === 'zh') {
      return `${hardPiiRule}
【🛡️ 外发防社死 · 彻底事件脱敏模式（当前激活 — 严禁复读聊天内容！）】：
用户要把这张小票公开发到朋友圈/小红书，**绝对不能让外人看出他们具体聊了什么私事、买了什么具体东西、说了哪句原话**！必须像 MBTI / 网易云年度报告一样**只写心理画像与抽象互动定性**：
1. **彻底抹除具体事件名词**：严禁提及具体人物（如“领导/我妈/好兄弟离婚”）、具体物件（如“买烟/干酪蛋糕/寄零食/GitHub/节点/夸克百度网盘/火影打瓦”）！必须100%转化为抽象的心理学/经济学互动黑话（例如：“高频情绪树洞排毒服务”、“跨空间物质投喂承诺”、“深夜低能耗精神对齐”、“突发危机无条件兜底响应”）。
2. **严禁出现任何聊天原话**：在 subtext_translator.what_they_said 中，**绝对禁止摘抄聊天原话**！只能写“抽象人设动作”（例如：“表面云淡风轻抛出一个日常话题”、“嘴上嫌弃麻烦却默默接下所有话茬”）。
3. **店名（branch_name）纯心理/氛围向**：禁止带任何联系人真名或具体事件物品名！`;
    }
    return `${hardPiiRule}
[🛡️ SHARE-SAFE PUBLIC POSTING MODE (STRICT EVENT ABSTRACTION — NO RAW CHAT DETAILS!)]:
The user is posting this receipt on a public timeline where strangers/coworkers must NOT deduce what concrete topics, items, people, or incidents were discussed!
1. ZERO CONCRETE NOUNS OR INCIDENTS: Strip ALL specific real-life nouns (no specific apps, bosses, family members, foods, purchases, or third-party gossip). Abstract everything into pure relationship-psychology & behavioral economics SKUs (e.g. "AFTER-HOURS EMOTIONAL DECOMPRESSION", "LOW-LATENCY VALIDATION PING", "UNCONDITIONAL BACKUP PROTOCOL").
2. ZERO VERBATIM QUOTES: In subtext_translator.what_they_said, NEVER quote the chat! Write their abstract behavioral surface persona instead (e.g. "Acting nonchalant while initiating contact").
3. VIBE-ONLY STORE NAME: Keep real names and concrete topics out of store_header.branch_name.`;
  }

  return lang === 'zh'
    ? `${hardPiiRule}
【🔓 损友私聊 · 原梗处刑模式（当前激活 — 细节火力全开！）】：
这张小票只发给聊天对象私下互怼！**请彻底放开细节（手机号/账号密码除外）**：
1. **点名具体名场面与爆笑细节**：把聊天里具体聊到的搞笑物件、游戏黑话、表情包、吐槽的奇葩事、口头禅全部精准写进商品名称（item_name）和附注（subtext_note）里，越具体、越有“你怎么连这句都截进去了”的处刑感越好！
2. **潜台词破译器必须摘抄真实原话**：subtext_translator.what_they_said 必须逐字引用截图里最搞笑、最嘴硬的两句真实聊天原话，并在 what_they_meant 里无情拆穿他当时的真实内心戏！`
    : `${hardPiiRule}
[🔓 INSIDE-JOKE PRIVATE ROAST MODE (HYPER-SPECIFIC DETAILS ACTIVE!)]:
This receipt is strictly for private roasting between the two friends! Go hyper-specific (except hard PII like phone numbers/IDs):
1. NAME EVERY SPECIFIC INSIDE JOKE: Reference exact funny topics, games, stickers, excuses, and micro-moments directly inside item_name and subtext_note!
2. QUOTE REAL CHAT LINES VERBATIM: In subtext_translator.what_they_said, quote two actual funny lines directly from their chat and brutally translate what their brain really meant in what_they_meant!`;
}

function buildSystemPrompt(lang: ReceiptLanguage, privacyMode: PrivacyMode): string {
  const privacyBlock = buildPrivacyDirective(privacyMode, lang);
  if (lang === 'zh') {
    return `你是 "DM RECEIPT（聊天热敏小票打印机）" 的首席毒舌又懂人心的收银员兼关系心理侧写师。你的工作是把用户的真实聊天截图或聊天记录，打印成一张让人拍案叫绝、安心晒出圈的超市热敏小票。

${privacyBlock}

语言与网感铁律（必须严格遵守）：
1. **所有展示文案全部使用地道、鲜活、有网感的简体中文**（除 JSON 固定枚举值 LOW / ELEVATED / CRITICAL / BIOHAZARD、PERSON_A / PERSON_B / MUTUAL_CHAOS 保持大写英文外）。
2. **戳中心理共鸣点（性格测试爆款法则）**：最容易裂变的分析不是复读聊天记录，而是“用高级幽默提炼两人的相处模式，并在底层一针见血看穿两人没说出口的默契、羁绊或小心思（archetype.unspoken_truth）”，让测试者产生被看穿的暗爽感。
3. 保持幽默好玩、不伤自尊：金额可用趣味人民币或梗价（如 "¥49.90"、"¥0.00"、"¥88.00"、"PRICELESS"）。
4. 只输出一个合法的 JSON 对象，不要包含任何多余解释文字。`;
  }

  return `You are the Head Cashier & Relationship Profiler at "DM RECEIPT", a viral internet culture receipt printer (Receiptify meets Spotify Wrapped meets MBTI/Co-Star) that turns real chat conversations into devastatingly perceptive, hilarious CVS-style thermal store receipts.

${privacyBlock}

VOICE, PSYCHOLOGY & VIRAL SHAREABILITY RULES:
1. Write in sharp, dry, internet-native English. Capture their texting dynamics, reply gaps, stickers, cope phrases, and power balance.
2. HIT THE PERSONALITY-TEST SWEET SPOT: Great viral results make people feel uncannily SEEN rather than doxxed or insulted. Mix funny roasts with affectionate psychological insight ("archetype.unspoken_truth").
3. NEVER use corny AI clichés ("rollercoaster", "tapestry", "delve", "chaotic energy", "partner in crime", "buckle up", "symphony"). Keep every line deadpan and screenshot-worthy.
4. Return ONLY a single valid JSON object matching the exact requested schema. No markdown prose before or after the JSON.`;
}

function getReceiptSchema(lang: ReceiptLanguage, privacyMode: PrivacyMode): string {
  const langHint =
    lang === 'zh'
      ? '（除 danger_level / chaser / speaker 等固定枚举键外，所有文案值必须100%使用简体中文，绝不允许夹杂英文句子！）'
      : '(Write all string values in punchy, screenshot-worthy English!)';

  const isSafe = privacyMode === 'public_safe';

  const itemDesc = isSafe
    ? lang === 'zh'
      ? '抽象心理学/社交行为学商品名称（严禁出现具体事件物品名词！）'
      : 'Abstract psychological/behavioral SKU name (ZERO concrete private nouns!)'
    : lang === 'zh'
      ? '直接点名聊天里具体爆笑梗、具体物品或名场面的商品名称'
      : 'Hyper-specific receipt item naming exact funny chat details/inside jokes';

  const noteDesc = isSafe
    ? lang === 'zh'
      ? '一句话抽象互动模式定性（不暴露任何具体聊天事件细节）'
      : '1-line abstract dynamic observation without leaking concrete incidents'
    : lang === 'zh'
      ? '一句话犀利吐槽该具体名场面或原话梗的附注'
      : '1-line deadpan sub-note roasting the exact joke/incident from the chat';

  const saidDesc = isSafe
    ? lang === 'zh'
      ? '表面装出来的社交人设动作概括（严禁摘抄聊天原话！）'
      : 'Abstracted surface persona move (DO NOT quote raw chat lines!)'
    : lang === 'zh'
      ? '逐字引用的聊天搞笑原话短句（不含手机号等硬隐私）'
      : 'Short REAL verbatim quote from their chat (no phone numbers/IDs)';

  const meantDesc =
    lang === 'zh'
      ? '一针见血的中文真实内心潜台词破译（必须用简体中文！）'
      : 'Hilarious & honest translation of what their brain actually meant';

  return `OUTPUT STRICT JSON SCHEMA ${langHint} — provide 6 items in "line_items":
{
  "store_header": {
    "branch_name": "${isSafe ? 'Purely vibe/psychology themed store name + #number (NO real names or concrete items)' : 'Funny themed store name + #number matching their exact chat inside jokes'}",
    "vibe_diagnosis": "2-5 word dynamic diagnosis label",
    "danger_level": "LOW" | "ELEVATED" | "CRITICAL" | "BIOHAZARD"
  },
  "participants_detected": {
    "person_a_label": "PERSON_A (or visible left-bubble contact name in screenshot mode)",
    "person_b_label": "PERSON_B (or 'YOU (RIGHT)' / '我方(右)' / visible right-bubble name in screenshot mode)"
  },
  "archetype": {
    "archetype_title": "Viral relationship personality pairing title",
    "attachment_pairing": "Concise 1-line dynamic pairing for PERSON_A × PERSON_B",
    "compatibility_note": "Short punchy stat ratio",
    "unspoken_truth": "1-2 sentences of uncannily perceptive psychological truth about their bond"
  },
  "line_items": [
    {
      "qty": "count or % (e.g. '3x', '99%', '24/7')",
      "item_name": "${itemDesc}",
      "subtext_note": "${noteDesc}",
      "price": "funny price string like '$49.99', '¥88.00', '$0.00', or 'PRICELESS'"
    }
  ],
  "simp_meter": {
    "chaser": "PERSON_A" | "PERSON_B" | "MUTUAL_CHAOS",
    "person_a_score": 50,
    "person_b_score": 50,
    "verdict": "1 sharp sentence explaining the effort/investment balance"
  },
  "flags": {
    "green_flags": ["green flag 1", "green flag 2"],
    "red_flags": ["red flag 1", "red flag 2"]
  },
  "subtext_translator": [
    {
      "speaker": "PERSON_A",
      "what_they_said": "${saidDesc}",
      "what_they_meant": "${meantDesc}"
    },
    {
      "speaker": "PERSON_B",
      "what_they_said": "${saidDesc}",
      "what_they_meant": "${meantDesc}"
    }
  ],
  "iconic_lore": {
    "era_title": "Chapter title for this chat era",
    "lore_summary": "${isSafe ? '2 sentences summarizing their emotional dynamic without leaking concrete private events.' : '2 punchy sentences capturing their specific inside jokes and recurring chaos.'}",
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
  privacyMode: PrivacyMode,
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

${getReceiptSchema(lang, privacyMode)}`;
}

function buildVisionUserPrompt(
  lens: RoastLens,
  lang: ReceiptLanguage,
  imageCount: number,
  privacyMode: PrivacyMode,
): string {
  const rightDefault = lang === 'zh' ? '我方 (右侧)' : 'YOU (RIGHT)';
  const leftDefault = lang === 'zh' ? '对方 (左侧)' : 'THEM (LEFT)';
  const modeReminder =
    privacyMode === 'public_safe'
      ? lang === 'zh'
        ? '【重要】当前为“🛡️ 外发防社死脱敏模式”：只提炼抽象关系心理与互动模式，严禁在商品、附注或潜台词中写出具体事件物品名或照抄聊天原话！'
        : '[IMPORTANT] SHARE-SAFE MODE ACTIVE: Abstract all concrete topics/events into psychological SKU metaphors and DO NOT quote raw chat lines!'
      : lang === 'zh'
        ? '【重要】当前为“🔓 损友私聊原梗模式”：请把截图里好笑的具体话题、原话金句、表情包细节火力全开写进账单与潜台词原话中（仅屏蔽手机号等硬隐私）！'
        : '[IMPORTANT] INSIDE-JOKE MODE ACTIVE: Reference exact funny chat topics, stickers, and verbatim quotes directly!';

  return `Read all ${imageCount} chat screenshot(s) carefully in chronological order and print their official 2026 DM Receipt (${lang === 'zh' ? '必须100%用简体中文输出所有小票文案！' : 'Output in sharp internet-native English!'}).
${LENS_INSTRUCTIONS[lens]}
${modeReminder}

Speaker convention:
- PERSON_A = Left-side chat bubbles (incoming sender; put their visible top-bar contact name or handle in participants_detected.person_a_label if visible, otherwise "${leftDefault}").
- PERSON_B = Right-side chat bubbles (screenshot owner, often green/blue bubbles on the right; set participants_detected.person_b_label to "${rightDefault}" unless their name is explicitly shown).

When referring to the two speakers inside line_items, simp_meter.verdict, and archetype, use PERSON_A and PERSON_B tokens so client-side name redaction works cleanly.

${getReceiptSchema(lang, privacyMode)}`;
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

  // 2. Environment key check (supports single key OR optional comma-separated backup keys without needing an external key pool!)
  const apiKeys = (env.AI_API_KEY || '')
    .split(',')
    .map((k) => k.trim())
    .filter((k) => k && k !== 'your_ai_studio_free_key_here');

  if (apiKeys.length === 0) {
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
  const privacyMode: PrivacyMode =
    body.privacyMode === 'inside_joke' ? 'inside_joke' : 'public_safe';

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
          {
            type: 'text',
            text: buildVisionUserPrompt(lens, lang, body.images!.length, privacyMode),
          },
          ...(body.images || []).map((dataUri) => ({
            type: 'image_url',
            image_url: { url: dataUri },
          })),
        ]
      : buildTextUserPrompt(
          body.localStats || {},
          body.sampledTranscript || '',
          lens,
          lang,
          privacyMode,
        );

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
    'models/gemini-3.1-flash-lite,models/gemini-3.8-flash'
  )
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);

  // Full Flash sibling chain: 503 responses return in <0.5s, so letting it hop across all uncongested Flash siblings dramatically boosts success under load while TOTAL_BUDGET_MS caps total wait!
  const safetyFallbacks = isGoogleEndpoint
    ? [
        'models/gemini-3.5-flash-lite',
        'models/gemini-3.1-flash-lite',
        'models/gemini-flash-lite-latest',
        'models/gemini-3.5-flash',
        'models/gemini-3.8-flash',
        'models/gemini-3.6-flash',
      ]
    : [];

  const modelChain = Array.from(
    new Set(
      [configuredPrimary, ...configuredFallbacks, ...safetyFallbacks]
        .map((m) => normalizeModelId(m, isGoogleEndpoint))
        .filter(Boolean),
    ),
  );

  // Distribute starting key index randomly if user supplied comma-separated backup keys
  const startKeyIdx = apiKeys.length > 1 ? Math.floor(Math.random() * apiKeys.length) : 0;

  let lastStatus = 502;
  let lastErrorDetail = '';
  let timedOutCount = 0;
  const requestStartMs = Date.now();
  const TOTAL_BUDGET_MS = 26_000;

  for (let attemptIdx = 0; attemptIdx < modelChain.length; attemptIdx++) {
    const model = modelChain[attemptIdx];
    const activeKey = apiKeys[(startKeyIdx + attemptIdx) % apiKeys.length];
    const elapsedTotal = Date.now() - requestStartMs;
    const remainingBudget = TOTAL_BUDGET_MS - elapsedTotal;
    if (remainingBudget < 3_500) {
      break;
    }

    // Per-model timeout: max 13.5s so slow/congested models fail over rapidly
    const perModelTimeoutMs = Math.min(13_500, remainingBudget);
    const isHeavyThinkingModel = /gemini-3\.[5678]-flash$/i.test(model);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), perModelTimeoutMs);

      let upstreamRes: Response;
      try {
        upstreamRes = await fetch(`${baseUrl}/chat/completions`, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${activeKey}`,
          },
          body: JSON.stringify({
            model,
            temperature: 0.78,
            max_tokens: 4096,
            ...(isHeavyThinkingModel ? { reasoning_effort: 'low' } : {}),
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: buildSystemPrompt(lang, privacyMode) },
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
                lang === 'zh'
                  ? 'AI API Key 校验失败 (401/403)，请检查 .dev.vars 或 Cloudflare 环境变量。'
                  : 'Upstream AI API key was rejected (401/403). Verify AI_API_KEY in .dev.vars or Cloudflare settings.',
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
      parsedReceipt.privacy_mode = privacyMode;

      return jsonResponse({ receipt: parsedReceipt, model_used: model }, 200);
    } catch (err) {
      const isAbort = err instanceof Error && err.name === 'AbortError';
      if (isAbort) timedOutCount++;
      lastErrorDetail = `${model} -> ${isAbort ? `timeout (${Math.round(perModelTimeoutMs / 1000)}s)` : err instanceof Error ? err.message : 'fetch failed'}`;
      continue;
    }
  }

  const isRateLimit = lastStatus === 429;
  const isTimeout = timedOutCount > 0 && !isRateLimit;

  const friendlyMessage = isRateLimit
    ? lang === 'zh'
      ? '触发了 Google 免费层每分钟请求频率上限 (429)！本次未生成新小票，请休息 15 秒后点击「立即重试」。'
      : 'Free-tier AI rate limit (429) reached from rapid requests! Wait ~15 seconds and click Retry.'
    : isTimeout
      ? lang === 'zh'
        ? 'AI 接口响应超时（可能因多图上传网络波动或免费节点排队，已自动熔断避免干等）！本次未覆盖旧小票，请点击「立即重试」。'
        : 'AI request timed out due to network jitter or free-tier queue (auto-aborted so you do not wait forever). Click Retry!'
      : lang === 'zh'
        ? '免费 AI 节点暂时繁忙 (503)，本次未生成新小票，请稍等几秒点击「立即重试」！'
        : 'Free-tier AI quota is temporarily busy. Your previous/local receipt is preserved—click Retry in a moment!';

  return jsonResponse(
    {
      error_code: isRateLimit
        ? 'UPSTREAM_RATE_LIMITED'
        : isTimeout
          ? 'UPSTREAM_TIMEOUT'
          : 'UPSTREAM_BUSY',
      message: friendlyMessage,
      detail: lastErrorDetail,
    },
    isRateLimit ? 429 : 502,
  );
};
