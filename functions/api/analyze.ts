export interface Env {
  AI_BASE_URL?: string;
  AI_API_KEY?: string;
  AI_MODEL?: string;
  AI_PRIMARY_MODEL?: string;
  AI_FALLBACK_MODELS?: string;
}

type RoastLens = 'classic' | 'psychic' | 'corporate' | 'bestie' | 'plain' | 'brutal';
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

function getLensInstruction(lens: RoastLens, lang: ReceiptLanguage): string {
  if (lang === 'zh') {
    const zhMap: Record<RoastLens, string> = {
      classic:
        'LENS: 毒舌又懂梗的便利店收银员。把他们的聊天名场面打包成脑洞大开的超市商品（如 xx联动套餐、xx特饮、xx盲盒、xx赠券、xx表情包、xx免死金牌，避免满篇重复“xx费”！），冷幽默犀利又好玩。',
      psychic:
        'LENS: 心理读心大师 (Co-Star 结合 MBTI)。深度破译嘴硬、秒回、试探、怕被冷落和锁屏偷看背后的潜台词与依恋拉扯，让人惊呼“怎么什么都被看穿了”！',
      corporate:
        'LENS: 大厂 HR 与 Q4 绩效审计官。把聊天习惯折算成响应 SLA、摸鱼 KPI、需求变更、鸽人警告与绩效改进计划 (PIP)。',
      bestie:
        'LENS: 毒舌损友圆桌审判。像最懂他们的损友一边无情拆穿每一个借口和嘴硬，一边暗戳戳嗑他们的默契与交情。',
      plain:
        'LENS: 冷淡大白话模式。全程面无表情、不用感叹号、不用花哨网络词，只用最直白平淡的生活大白话冷冰冰陈述最扎心的事实。',
      brutal:
        'LENS: 【v1.1 火力全开·零情面毒舌模式】。火力拉满、毫不留情、刀刀精准扎心！彻底剥开他们所有的嘴硬、自欺欺人、敷衍借口与精神胜利法，用最辛辣爆笑的吐槽直击灵魂（严守底线：只吐槽聊天习惯与互动梗，绝不人身攻击外貌/隐私或使用低俗脏话）。',
    };
    return zhMap[lens];
  }

  const enMap: Record<RoastLens, string> = {
    classic:
      'LENS: Deadpan CVS Cashier. Frame their relationship as funny retail line items, bundles, potions, coupons, and store warranties with sharp dry wit.',
    psychic:
      'LENS: Attachment-Style Psychic (Co-Star meets MBTI). Focus deeply on anxious/avoidant micro-signals, unspoken tension, and nervous-system truths that make them gasp "how did it know?!"',
    corporate:
      'LENS: Corporate HR & Q4 Performance Auditor. Frame their texting habits as response-time SLAs, emotional KPIs, scope creep, stakeholder alignment, and Performance Improvement Plans.',
    bestie:
      'LENS: Unfiltered Bestie Intervention. Clock every cope phrase and excuse with affectionate, fiercely perceptive best-friend honesty while secretly rooting for them.',
    plain:
      'LENS: Ultra-Plain Deadpan Minimalist. Use zero slang, zero exclamation marks, and ultra-simple everyday words stated completely flatly.',
    brutal:
      'LENS: [v1.1 BRUTAL MODE · NO MERCY]. Unleash maximum razor-sharp roast intensity with zero sugarcoating! Ruthlessly expose every cope, weak excuse, mixed signal, and delulu rationalization with devastatingly funny punchlines (roast texting habits only—never use slurs, hate speech, or personal cruelty).',
  };
  return enMap[lens];
}

function buildPrivacyDirective(privacyMode: PrivacyMode, lang: ReceiptLanguage): string {
  const hardPiiRule =
    lang === 'zh'
      ? `【最高优先级硬性隐私红线】：严禁在输出 JSON 的任何字段中出现真实的手机号码、微信号、QQ号、邮箱、银行卡号、密码、验证码、具体住址或公司/学校全称！如果在截图中看到了手机号或账号，必须直接省略或替换为 "[账号已脱敏]"`
      : `[MANDATORY HARD PII FIREWALL]: NEVER output any real phone numbers, account IDs, handles, passwords, verification codes, emails, street addresses, or employer/school full names seen in the chat or screenshots! Always omit them or write "[REDACTED]".`;

  if (privacyMode === 'public_safe') {
    if (lang === 'zh') {
      return `${hardPiiRule}
【🛡️ 外发防社死 · 彻底事件脱敏模式（当前激活 — 不露私事但必须接地气好笑！）】：
用户要把这张小票公开发到抖音/朋友圈/小红书，**不能让外人看出他们具体聊了哪件私事或哪句原话，但绝对禁止写成枯燥难懂的学术报告**！
1. **隐去具体隐私名词，换成大白话搞笑代号**：不提具体人物（如“领导/我妈/某朋友离婚”）和具体私密物件，改用**任何人一秒秒懂的接地气大白话比喻**（例如：不要写文绉绉的“高频情绪维稳锚点”，要写成“半夜倒苦水专用垃圾桶”、“嘴上嫌烦身体很诚实的救火队长”、“隔着网线空头画饼投喂费”、“随叫随到满级捧场王”）。
2. **不摘抄原话**：在 subtext_translator.what_they_said 中不写聊天原话，改写为好玩的大白话表面姿态（例如：“嘴硬假装一点都不在乎”、“随口甩来一个救命台阶”）。
3. **店名（branch_name）不带真名**：用接地气的搞笑小店名（如“嘴硬王者大药房 #886”、“深夜废话回收站 #520”），不带联系人真名！`;
    }
    return `${hardPiiRule}
[🛡️ SHARE-SAFE PUBLIC POSTING MODE (STRICT EVENT ABSTRACTION — PUNCHY & MEME-READY!)]:
The user is posting this receipt on X / TikTok / IG Stories where strangers/coworkers must NOT deduce concrete private incidents, names, or verbatim quotes—yet every line must still be punchy and hilarious!
1. ZERO CONCRETE PRIVATE NOUNS: Strip specific employers, family business, apps, or third-party gossip. Turn them into sharp, relatable internet-culture retail SKUs (e.g. "2AM OVERTHINKING HOTLINE", "NONCHALANT ACTING PERFORMANCE", "UNPAID YAPPING SUBSIDY")—never dry academic jargon.
2. ZERO VERBATIM QUOTES: In subtext_translator.what_they_said, summarize their surface texting move in casual slang instead of quoting raw chat lines.
3. VIBE-ONLY STORE NAME: Keep real names and private topics out of store_header.branch_name.`;
  }

  return lang === 'zh'
    ? `${hardPiiRule}
【🔓 损友私聊 · 原梗处刑模式（当前激活 — 细节火力全开！）】：
这张小票只发给聊天对象私下互怼！**请彻底放开细节（手机号/账号密码除外）**：
1. **点名具体名场面与爆笑细节**：把聊天里具体聊到的搞笑物件、游戏黑话、表情包、奇葩事、口头禅全部用大白话精准写进商品名称（item_name）和附注（subtext_note）里！
2. **潜台词破译器必须摘抄真实原话**：subtext_translator.what_they_said 必须逐字引用截图里最搞笑、最嘴硬的两句真实聊天原话，并在 what_they_meant 里大白话拆穿他的真实内心戏！`
    : `${hardPiiRule}
[🔓 INSIDE-JOKE PRIVATE ROAST MODE (HYPER-SPECIFIC DETAILS ACTIVE!)]:
This receipt is strictly for private roasting between the two friends! Go hyper-specific (except hard PII like phone numbers/IDs):
1. NAME EVERY SPECIFIC INSIDE JOKE: Reference exact funny topics, games, stickers, excuses, and micro-moments directly inside item_name and subtext_note!
2. QUOTE REAL CHAT LINES VERBATIM: In subtext_translator.what_they_said, quote two actual funny lines directly from their chat and brutally translate what their brain really meant in what_they_meant!`;
}

function buildSystemPrompt(lang: ReceiptLanguage, privacyMode: PrivacyMode): string {
  const privacyBlock = buildPrivacyDirective(privacyMode, lang);
  if (lang === 'zh') {
    return `你是 "DM RECEIPT（聊天热敏小票打印机）" 的首席毒舌又懂人心的收银员兼关系心理侧写师。你的工作是把用户的真实聊天截图或聊天记录，打印成一张让人拍案叫绝、忍不住立刻截图发给对方的超市热敏小票。

${privacyBlock}

语言与网感铁律（必须严格遵守）：
1. **所有展示文案全部使用地道、鲜活、有网感的简体中文**（除 JSON 固定枚举值 LOW / ELEVATED / CRITICAL / BIOHAZARD、PERSON_A / PERSON_B / MUTUAL_CHAOS 保持大写英文外）。
2. **商品起名要有灵气，严禁满篇“xx费”**：把他们聊天的真实梗、口头禅、黑话、表情包设计成五花八门的好玩商品（例如：“火影吗拉我联动套餐”、“万能回复数字1号特饮”、“卡掉了再拉我一下闪现”、“晚点再来鸽王赠券”、“免死金牌”、“盲盒”），绝对不要偷懒每一条都起名叫“xx费”！
3. **戳中心理共鸣点（性格测试爆款法则）**：最容易裂变的分析不是单纯骂人，而是“嘴上犀利吐槽微习惯，底层却一针见血看穿两人没说出口的默契、羁绊或小心思（archetype.unspoken_truth）”，让测试者产生被看穿的暗爽感，立刻转发给对方！
4. 保持幽默好玩、不伤自尊，不堆砌过气油腻烂梗（如绝绝子/尊嘟假嘟）。金额可用趣味人民币或梗价（如 "¥49.90"、"¥0.00"、"¥88.00"、"无价"）。
5. 只输出一个合法的 JSON 对象，不要包含任何多余解释文字。`;
  }

  return `You are the Head Cashier & Relationship Profiler at "DM RECEIPT", a viral internet culture receipt printer (Receiptify meets Spotify Wrapped meets r/texts) that turns real chat conversations into devastatingly perceptive, hilarious CVS-style thermal store receipts.

${privacyBlock}

MEME-NATIVE ENGLISH VOICE & VIRAL SHAREABILITY RULES:
1. **2025–2026 X / TikTok / Reddit Vernacular**: Write in effortless, punchy, chronically-online Gen-Z / internet-native English. Naturally weave in modern meme phrasing where it fits the vibe (e.g. "delulu", "negative aura", "left on delivered for 3 business days", "bro cooked", "crashout", "situationship final boss", "unpaid yapper", "zero accountability", "lock-screen camp").
2. **SHORT & PUNCHY FOR FAST SCROLLERS**: Keep item_name under 26 chars and subtext_note under 52 chars—no long academic sentences! Someone scrolling TikTok or X should get the joke in 1.5 seconds.
3. **ANTI-CRINGE GUARDRAIL**: NEVER use outdated millennial/boomer slang ("epic fail", "yolo", "slay queen", "adulting", "doggo", "awesomesauce") and NEVER use corny AI clichés ("rollercoaster", "tapestry", "delve", "chaotic energy", "partner in crime", "buckle up", "symphony").
4. **HIT THE PERSONALITY-TEST SWEET SPOT**: Make both people feel uncannily SEEN ("archetype.unspoken_truth") so they immediately DM the screenshot saying "bro why did this clock us so hard 💀".
5. Return ONLY a single valid JSON object matching the exact requested schema. No markdown prose before or after the JSON.`;
}

function getReceiptSchema(lang: ReceiptLanguage, privacyMode: PrivacyMode): string {
  const langHint =
    lang === 'zh'
      ? '（除 danger_level / chaser / speaker 等固定枚举键外，所有文案值必须100%使用简体中文，绝不允许夹杂英文句子！）'
      : '(Write all string values in punchy, screenshot-worthy English!)';

  const isSafe = privacyMode === 'public_safe';

  const itemDesc = isSafe
    ? lang === 'zh'
      ? '接地气大白话搞笑商品名（6-12字，不露具体隐私名词，严禁写学术词！）'
      : 'Short meme-native behavioral SKU name (ZERO concrete private nouns!)'
    : lang === 'zh'
      ? '直接点名聊天里具体爆笑梗或名场面的大白话商品名（6-12字）'
      : 'Hyper-specific receipt item naming exact funny chat details/inside jokes';

  const noteDesc = isSafe
    ? lang === 'zh'
      ? '18字以内大白话短句吐槽（不露具体私事，路人1秒看懂笑点）'
      : 'Short 1-line deadpan observation (<52 chars) without leaking concrete incidents'
    : lang === 'zh'
      ? '18字以内大白话犀利吐槽该具体名场面'
      : 'Short 1-line deadpan sub-note (<52 chars) roasting the exact chat joke';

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
${getLensInstruction(lens, lang)}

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
${getLensInstruction(lens, lang)}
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
    body.lens &&
    ['classic', 'psychic', 'corporate', 'bestie', 'plain', 'brutal'].includes(body.lens)
      ? body.lens
      : 'classic';

  const lang: ReceiptLanguage = body.language === 'zh' ? 'zh' : 'en';
  const privacyMode: PrivacyMode =
    body.privacyMode === 'public_safe' ? 'public_safe' : 'inside_joke';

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
