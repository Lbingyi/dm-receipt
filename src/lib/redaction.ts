import type { LocalStats, ReceiptAnalysis, SubtextEntry } from '../types/receipt';
import { buildLocalFallbackReceipt } from './stats';

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function cleanDetectedLabel(raw: string | undefined, token: 'A' | 'B'): string {
  if (!raw) return '';
  const stripped = raw
    .replace(new RegExp(`^PERSON[_ ]?${token}\\s*[:\\-–]?\\s*`, 'i'), '')
    .replace(/^\((.+)\)$/, '$1')
    .trim();
  return stripped;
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
      ? explicitNames.personA
      : detA && !/^person[ _]?a$/i.test(detA)
        ? detA
        : fallbackA;

  const personB =
    explicitNames?.personB && !/^person[ _]?b$/i.test(explicitNames.personB)
      ? explicitNames.personB
      : detB && !/^person[ _]?b$/i.test(detB)
        ? detB
        : fallbackB;

  return { personA, personB };
}

export function formatSpeakerTokens(
  input: string,
  redactNames: boolean,
  names: { personA: string; personB: string },
): string {
  if (!input) return '';

  if (redactNames) {
    let out = input
      .replace(/\bPERSON_A\b/gi, 'PERSON A')
      .replace(/\bPERSON_B\b/gi, 'PERSON B');

    if (
      names.personA &&
      names.personA.length >= 2 &&
      !/^person[ _]?a$/i.test(names.personA)
    ) {
      out = out.replace(new RegExp(escapeRegExp(names.personA), 'gi'), 'PERSON A');
      const firstA = names.personA.split(/\s+|\(/)[0]?.trim();
      if (firstA && firstA.length >= 3 && !/^(you|them|left|right)$/i.test(firstA)) {
        out = out.replace(new RegExp(`\\b${escapeRegExp(firstA)}\\b`, 'gi'), 'PERSON A');
      }
    }

    if (
      names.personB &&
      names.personB.length >= 2 &&
      !/^person[ _]?b$/i.test(names.personB)
    ) {
      out = out.replace(new RegExp(escapeRegExp(names.personB), 'gi'), 'PERSON B');
      const firstB = names.personB.split(/\s+|\(/)[0]?.trim();
      if (firstB && firstB.length >= 3 && !/^(you|them|left|right)$/i.test(firstB)) {
        out = out.replace(new RegExp(`\\b${escapeRegExp(firstB)}\\b`, 'gi'), 'PERSON B');
      }
    }

    return out;
  }

  return input
    .replace(/\bPERSON[_ ]A\b/g, names.personA)
    .replace(/\bPERSON[_ ]B\b/g, names.personB);
}

export function normalizeReceiptAnalysis(
  raw: unknown,
  fallbackStats?: LocalStats,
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

  const lineItems = Array.isArray(r.line_items) && r.line_items.length > 0
    ? r.line_items.slice(0, 8).map((item: any, idx: number) => ({
        qty: String(item?.qty ?? `${idx + 1}x`),
        item_name: String(item?.item_name ?? 'UNLISTED EMOTIONAL SURCHARGE').toUpperCase(),
        subtext_note: String(item?.subtext_note ?? 'Audited directly from chat history'),
        price: String(item?.price ?? '$19.99'),
      }))
    : base.line_items;

  const rawChaser = String(r.simp_meter?.chaser || '').toUpperCase();
  const chaser: ReceiptAnalysis['simp_meter']['chaser'] =
    rawChaser === 'PERSON_A' || rawChaser === 'PERSON_B' || rawChaser === 'MUTUAL_CHAOS'
      ? rawChaser
      : base.simp_meter.chaser;

  const greenFlags: [string, string] = [
    String(r.flags?.green_flags?.[0] ?? base.flags.green_flags[0]),
    String(r.flags?.green_flags?.[1] ?? base.flags.green_flags[1]),
  ];
  const redFlags: [string, string] = [
    String(r.flags?.red_flags?.[0] ?? base.flags.red_flags[0]),
    String(r.flags?.red_flags?.[1] ?? base.flags.red_flags[1]),
  ];

  const normalizeSub = (entry: any, fallback: SubtextEntry): SubtextEntry => ({
    speaker: entry?.speaker === 'PERSON_B' ? 'PERSON_B' : entry?.speaker === 'PERSON_A' ? 'PERSON_A' : fallback.speaker,
    what_they_said: String(entry?.what_they_said ?? fallback.what_they_said),
    what_they_meant: String(entry?.what_they_meant ?? fallback.what_they_meant),
  });

  const subtext: [SubtextEntry, SubtextEntry] = [
    normalizeSub(r.subtext_translator?.[0], base.subtext_translator[0]),
    normalizeSub(r.subtext_translator?.[1], base.subtext_translator[1]),
  ];

  const archetype = r.archetype && typeof r.archetype === 'object'
    ? {
        archetype_title: String(
          r.archetype.archetype_title || base.archetype!.archetype_title,
        ).toUpperCase(),
        attachment_pairing: String(
          r.archetype.attachment_pairing || base.archetype!.attachment_pairing,
        ),
        compatibility_note: String(
          r.archetype.compatibility_note || base.archetype!.compatibility_note,
        ),
        unspoken_truth: String(
          r.archetype.unspoken_truth || base.archetype!.unspoken_truth,
        ),
      }
    : base.archetype;

  return {
    store_header: {
      branch_name: String(r.store_header?.branch_name || 'DM RECEIPT #0404').toUpperCase(),
      vibe_diagnosis: String(r.store_header?.vibe_diagnosis || base.store_header.vibe_diagnosis).toUpperCase(),
      danger_level,
    },
    participants_detected: {
      person_a_label: String(r.participants_detected?.person_a_label || 'PERSON_A'),
      person_b_label: String(r.participants_detected?.person_b_label || 'PERSON_B'),
    },
    archetype,
    line_items: lineItems,
    simp_meter: {
      chaser,
      person_a_score: Math.min(100, Math.max(0, Number(r.simp_meter?.person_a_score ?? base.simp_meter.person_a_score))),
      person_b_score: Math.min(100, Math.max(0, Number(r.simp_meter?.person_b_score ?? base.simp_meter.person_b_score))),
      verdict: String(r.simp_meter?.verdict || base.simp_meter.verdict),
    },
    flags: {
      green_flags: greenFlags,
      red_flags: redFlags,
    },
    subtext_translator: subtext,
    iconic_lore: {
      era_title: String(r.iconic_lore?.era_title || base.iconic_lore.era_title).toUpperCase(),
      lore_summary: String(r.iconic_lore?.lore_summary || base.iconic_lore.lore_summary),
      forecast_2027: String(r.iconic_lore?.forecast_2027 || base.iconic_lore.forecast_2027),
    },
    totals: {
      emotional_subtotal: String(r.totals?.emotional_subtotal || base.totals.emotional_subtotal),
      delusion_tax: String(r.totals?.delusion_tax || base.totals.delusion_tax),
      final_verdict: String(r.totals?.final_verdict || base.totals.final_verdict).toUpperCase(),
      coupon_roast: String(r.totals?.coupon_roast || base.totals.coupon_roast).toUpperCase(),
      share_dare: String(
        r.totals?.share_dare ||
          'DARE: Drop this receipt in the chat with zero caption and watch how fast they type.',
      ),
    },
    cashier_lens: r.cashier_lens,
    model_used: r.model_used,
    is_local_fallback: Boolean(r.is_local_fallback),
  };
}
