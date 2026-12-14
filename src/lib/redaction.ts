import type { LocalStats, ReceiptAnalysis, SubtextEntry } from '../types/receipt';
import { buildLocalFallbackReceipt } from './stats';

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Mainland CN mobile (11 digits, optional spaces/hyphens)
const CN_PHONE_RE = /(?<!\d)(1[3-9]\d)[\s-]*(\d{4})[\s-]*(\d{4})(?!\d)/g;
// US / International formatted phone numbers (e.g. 415-555-0199 or (415) 555-0199)
const INTL_PHONE_RE = /(?:\+\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\b\d{3})[\s.-]\d{3}[\s.-]\d{4}\b/g;
// Any remaining 8-19 consecutive digits (QQ, account IDs, bank cards, ID cards, unformatted phones)
const LONG_DIGITS_RE = /(?<!\d)(\d{2,3})\d{4,14}(\d{2})(?!\d)/g;
// Email addresses
const EMAIL_MASK_RE = /\b([A-Z0-9])[A-Z0-9._%+-]*@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
// Explicit password / WeChat ID / verification code patterns
const SECRET_KV_RE =
  /((?:密码|口令|验证码|微信号|微信|账号|卡号|password|passwd|pwd|login|code)\s*[:：是为]?\s*)([A-Za-z0-9_@.!#$%&*-]{4,24})/gi;

/**
 * Hard PII Firewall: Always masks phone numbers, emails, long account IDs, and passwords
 * even when name redaction is turned OFF, so raw numbers from screenshots can NEVER leak.
 */
export function maskSensitivePII(input: string, fullRedact = false): string {
  if (!input) return '';

  let out = input;

  out = out.replace(CN_PHONE_RE, (_m, p1, _p2, p3) =>
    fullRedact ? '[号码已打码]' : `${p1}****${p3}`,
  );

  out = out.replace(INTL_PHONE_RE, () => (fullRedact ? '[PHONE REDACTED]' : '***-***-****'));

  out = out.replace(EMAIL_MASK_RE, (_m, firstChar) =>
    fullRedact ? '[EMAIL REDACTED]' : `${firstChar}***@***.***`,
  );

  out = out.replace(SECRET_KV_RE, (_m, prefix) => `${prefix}[****]`);

  out = out.replace(LONG_DIGITS_RE, (_m, head, tail) =>
    fullRedact ? '[ID REDACTED]' : `${head}****${tail}`,
  );

  return out;
}

function cleanDetectedLabel(raw: string | undefined, token: 'A' | 'B'): string {
  if (!raw) return '';
  const stripped = raw
    .replace(new RegExp(`^PERSON[_ ]?${token}\\s*[:\\-–]?\\s*`, 'i'), '')
    .replace(/^\((.+)\)$/, '$1')
    .trim();
  return maskSensitivePII(stripped);
}

export function resolveDisplayNames(
  receipt: ReceiptAnalysis,
  explicitNames?: { personA: string; personB: string },
  defaultLanguage: 'en' | 'zh' = 'en',
): { personA: string; personB: string } {
  const detA = cleanDetectedLabel(receipt.participants_detected?.person_a_label, 'A');
  const detB = cleanDetectedLabel(receipt.participants_detected?.person_b_label, 'B');

  const fallbackA = defaultLanguage === 'zh' ? '对方(左)' : 'PERSON A';
  const fallbackB = defaultLanguage === 'zh' ? '我方(右)' : 'PERSON B';

  const personA =
    explicitNames?.personA && !/^person[ _]?a$/i.test(explicitNames.personA)
      ? maskSensitivePII(explicitNames.personA)
      : detA && !/^person[ _]?a$/i.test(detA)
        ? detA
        : fallbackA;

  const personB =
    explicitNames?.personB && !/^person[ _]?b$/i.test(explicitNames.personB)
      ? maskSensitivePII(explicitNames.personB)
      : detB && !/^person[ _]?b$/i.test(detB)
        ? detB
        : fallbackB;

  return { personA, personB };
}

function replaceNameCandidate(
  source: string,
  candidate: string | undefined,
  replacement: string,
): string {
  if (!candidate) return source;
  const trimmed = candidate.trim();
  if (
    !trimmed ||
    trimmed.length < 2 ||
    /^person[ _]?[ab]$/i.test(trimmed) ||
    /^(对方|我方|对方\(左\)|我方\(右\)|我方 \(右侧\)|对方 \(左侧\)|you|them|you \(right\)|them \(left\))$/i.test(
      trimmed,
    )
  ) {
    return source;
  }

  let out = source.replace(new RegExp(escapeRegExp(trimmed), 'gi'), replacement);

  // Also scrub base nickname before parentheses or numbers (e.g. "阿杰12.01" -> "阿杰", "Liam (CEO)" -> "Liam")
  const basePart = trimmed
    .split(/\s+|\(|（/)[0]
    ?.replace(/\d+(\.\d+)?$/, '')
    .trim();

  if (
    basePart &&
    basePart.length >= 2 &&
    basePart !== trimmed &&
    !/^(you|them|left|right|对方|我方)$/i.test(basePart)
  ) {
    const isAsciiWord = /^[A-Za-z0-9_]+$/.test(basePart);
    const re = isAsciiWord
      ? new RegExp(`\\b${escapeRegExp(basePart)}\\b`, 'gi')
      : new RegExp(escapeRegExp(basePart), 'gi');
    out = out.replace(re, replacement);
  }

  return out;
}

export function formatSpeakerTokens(
  input: string,
  redactNames: boolean,
  names: { personA: string; personB: string },
  rawDetected?: { personA?: string; personB?: string },
): string {
  if (!input) return '';

  // Step 1: Always enforce hard PII masking on every rendered string
  let safe = maskSensitivePII(input, redactNames);

  if (redactNames) {
    safe = safe
      .replace(/\bPERSON[_ ]A\b/gi, 'PERSON A')
      .replace(/\bPERSON[_ ]B\b/gi, 'PERSON B');

    safe = replaceNameCandidate(safe, names.personA, 'PERSON A');
    safe = replaceNameCandidate(safe, rawDetected?.personA, 'PERSON A');
    safe = replaceNameCandidate(safe, names.personB, 'PERSON B');
    safe = replaceNameCandidate(safe, rawDetected?.personB, 'PERSON B');
    return safe;
  }

  return safe
    .replace(/\bPERSON[_ ]A\b/g, names.personA)
    .replace(/\bPERSON[_ ]B\b/g, names.personB);
}

export function normalizeReceiptAnalysis(
  raw: unknown,
  fallbackStats?: LocalStats,
  lang: 'en' | 'zh' = 'en',
): ReceiptAnalysis {
  const base = buildLocalFallbackReceipt(
    fallbackStats ?? {
      sourceType: 'paste',
      participants: ['PERSON A', 'PERSON B'],
      totalMessages: 42,
    },
  );

  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, any>;

  const validDanger = ['LOW', 'ELEVATED', 'CRITICAL', 'BIOHAZARD'] as const;
  const rawDanger = String(r.store_header?.danger_level || '').toUpperCase();
  const danger_level = (validDanger as readonly string[]).includes(rawDanger)
    ? (rawDanger as ReceiptAnalysis['store_header']['danger_level'])
    : base.store_header.danger_level;

  const lineItems =
    Array.isArray(r.line_items) && r.line_items.length > 0
      ? r.line_items.slice(0, 8).map((item: any, idx: number) => ({
          qty: maskSensitivePII(String(item?.qty ?? `${idx + 1}x`)),
          item_name: maskSensitivePII(
            String(item?.item_name ?? 'UNLISTED EMOTIONAL SURCHARGE').toUpperCase(),
          ),
          subtext_note: maskSensitivePII(
            String(item?.subtext_note ?? 'Audited directly from chat history'),
          ),
          price: String(item?.price ?? '$19.99'),
        }))
      : base.line_items;

  const rawChaser = String(r.simp_meter?.chaser || '').toUpperCase();
  const chaser: ReceiptAnalysis['simp_meter']['chaser'] =
    rawChaser === 'PERSON_A' || rawChaser === 'PERSON_B' || rawChaser === 'MUTUAL_CHAOS'
      ? rawChaser
      : base.simp_meter.chaser;

  const greenFlags: [string, string] = [
    maskSensitivePII(String(r.flags?.green_flags?.[0] ?? base.flags.green_flags[0])),
    maskSensitivePII(String(r.flags?.green_flags?.[1] ?? base.flags.green_flags[1])),
  ];
  const redFlags: [string, string] = [
    maskSensitivePII(String(r.flags?.red_flags?.[0] ?? base.flags.red_flags[0])),
    maskSensitivePII(String(r.flags?.red_flags?.[1] ?? base.flags.red_flags[1])),
  ];

  const zhDefaultMeantA = '表面云淡风轻随口一提，其实早就等着你接茬开启话题了。';
  const zhDefaultMeantB = '锁屏弹出消息那一秒就已经看完了，假装镇定但嘴角根本压不住。';

  const normalizeSub = (entry: any, fallback: SubtextEntry, idx: number): SubtextEntry => {
    const rawSaid =
      entry?.what_they_said ??
      entry?.said ??
      entry?.quote ??
      entry?.surface_behavior ??
      fallback.what_they_said;
    const rawMeant =
      entry?.what_they_meant ??
      entry?.real_meaning ??
      entry?.meant ??
      entry?.subtext ??
      entry?.translation ??
      entry?.inner_thought ??
      (lang === 'zh' ? (idx === 0 ? zhDefaultMeantA : zhDefaultMeantB) : fallback.what_they_meant);

    return {
      speaker:
        entry?.speaker === 'PERSON_B'
          ? 'PERSON_B'
          : entry?.speaker === 'PERSON_A'
            ? 'PERSON_A'
            : fallback.speaker,
      what_they_said: maskSensitivePII(String(rawSaid)),
      what_they_meant: maskSensitivePII(String(rawMeant)),
    };
  };

  const subtext: [SubtextEntry, SubtextEntry] = [
    normalizeSub(r.subtext_translator?.[0], base.subtext_translator[0], 0),
    normalizeSub(r.subtext_translator?.[1], base.subtext_translator[1], 1),
  ];

  const archetype =
    r.archetype && typeof r.archetype === 'object'
      ? {
          archetype_title: maskSensitivePII(
            String(r.archetype.archetype_title || base.archetype!.archetype_title).toUpperCase(),
          ),
          attachment_pairing: maskSensitivePII(
            String(r.archetype.attachment_pairing || base.archetype!.attachment_pairing),
          ),
          compatibility_note: maskSensitivePII(
            String(r.archetype.compatibility_note || base.archetype!.compatibility_note),
          ),
          unspoken_truth: maskSensitivePII(
            String(r.archetype.unspoken_truth || base.archetype!.unspoken_truth),
          ),
        }
      : base.archetype;

  return {
    store_header: {
      branch_name: maskSensitivePII(
        String(r.store_header?.branch_name || 'DM RECEIPT #0404').toUpperCase(),
      ),
      vibe_diagnosis: maskSensitivePII(
        String(r.store_header?.vibe_diagnosis || base.store_header.vibe_diagnosis).toUpperCase(),
      ),
      danger_level,
    },
    participants_detected: {
      person_a_label: maskSensitivePII(
        String(r.participants_detected?.person_a_label || 'PERSON_A'),
      ),
      person_b_label: maskSensitivePII(
        String(r.participants_detected?.person_b_label || 'PERSON_B'),
      ),
    },
    archetype,
    line_items: lineItems,
    simp_meter: {
      chaser,
      person_a_score: Math.min(
        100,
        Math.max(0, Number(r.simp_meter?.person_a_score ?? base.simp_meter.person_a_score)),
      ),
      person_b_score: Math.min(
        100,
        Math.max(0, Number(r.simp_meter?.person_b_score ?? base.simp_meter.person_b_score)),
      ),
      verdict: maskSensitivePII(String(r.simp_meter?.verdict || base.simp_meter.verdict)),
    },
    flags: {
      green_flags: greenFlags,
      red_flags: redFlags,
    },
    subtext_translator: subtext,
    iconic_lore: {
      era_title: maskSensitivePII(
        String(r.iconic_lore?.era_title || base.iconic_lore.era_title).toUpperCase(),
      ),
      lore_summary: maskSensitivePII(
        String(r.iconic_lore?.lore_summary || base.iconic_lore.lore_summary),
      ),
      forecast_2027: maskSensitivePII(
        String(r.iconic_lore?.forecast_2027 || base.iconic_lore.forecast_2027),
      ),
    },
    totals: {
      emotional_subtotal: maskSensitivePII(
        String(r.totals?.emotional_subtotal || base.totals.emotional_subtotal),
      ),
      delusion_tax: maskSensitivePII(String(r.totals?.delusion_tax || base.totals.delusion_tax)),
      final_verdict: maskSensitivePII(
        String(r.totals?.final_verdict || base.totals.final_verdict).toUpperCase(),
      ),
      coupon_roast: maskSensitivePII(
        String(r.totals?.coupon_roast || base.totals.coupon_roast).toUpperCase(),
      ),
      share_dare: maskSensitivePII(
        String(
          r.totals?.share_dare ||
            'DARE: Drop this receipt in the chat with zero caption and watch how fast they type.',
        ),
      ),
    },
    privacy_mode: r.privacy_mode,
    cashier_lens: r.cashier_lens,
    model_used: r.model_used,
    is_local_fallback: Boolean(r.is_local_fallback),
  };
}
