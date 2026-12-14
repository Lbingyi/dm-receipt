import type { LocalStats, ReceiptAnalysis, RoastLens } from '../types/receipt';
import type { ParsedMessage } from './parsers';
import { detectTopTwoSpeakers } from './sampler';

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const raw = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  return Math.max(1, Math.round(raw));
}

export function computeLocalStats(
  messages: ParsedMessage[],
  sourceType: LocalStats['sourceType'],
): {
  stats: LocalStats;
  displayNames: { personA: string; personB: string };
} {
  const [personA, personB] = detectTopTwoSpeakers(messages);

  let countA = 0;
  let countB = 0;
  let initA = 0;
  let initB = 0;
  let streaksA = 0;
  let streaksB = 0;
  let lateNightCount = 0;
  let timestampedCount = 0;

  const replyMinsA: number[] = [];
  const replyMinsB: number[] = [];
  const activeDayKeys = new Set<string>();

  let minDate: Date | null = null;
  let maxDate: Date | null = null;

  let currentStreakSpeaker: 'PERSON_A' | 'PERSON_B' | null = null;
  let currentStreakLen = 0;

  for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    const role: 'PERSON_A' | 'PERSON_B' = m.sender === personA ? 'PERSON_A' : 'PERSON_B';

    if (role === 'PERSON_A') countA++;
    else countB++;

    // Consecutive streak tracking (>= 3 messages in a row)
    if (role === currentStreakSpeaker) {
      currentStreakLen++;
      if (currentStreakLen === 3) {
        if (role === 'PERSON_A') streaksA++;
        else streaksB++;
      }
    } else {
      currentStreakSpeaker = role;
      currentStreakLen = 1;
    }

    if (m.timestamp) {
      timestampedCount++;
      const ts = m.timestamp;
      if (!minDate || ts < minDate) minDate = ts;
      if (!maxDate || ts > maxDate) maxDate = ts;

      const dayKey = `${ts.getFullYear()}-${ts.getMonth() + 1}-${ts.getDate()}`;
      activeDayKeys.add(dayKey);

      const hr = ts.getHours();
      if (hr >= 0 && hr < 5) {
        lateNightCount++;
      }

      const prev = i > 0 ? messages[i - 1] : null;
      if (!prev || !prev.timestamp) {
        if (role === 'PERSON_A') initA++;
        else initB++;
      } else {
        const diffMinutes = (ts.getTime() - prev.timestamp.getTime()) / 60000;
        if (diffMinutes >= 360) {
          // >= 6 hours silence = new conversation initiation
          if (role === 'PERSON_A') initA++;
          else initB++;
        } else if (diffMinutes >= 0 && diffMinutes <= 2880) {
          const prevRole = prev.sender === personA ? 'PERSON_A' : 'PERSON_B';
          if (prevRole !== role) {
            if (role === 'PERSON_A') replyMinsA.push(diffMinutes);
            else replyMinsB.push(diffMinutes);
          }
        }
      }
    }
  }

  // Fallback heuristics if pasted chat had no timestamps
  if (timestampedCount === 0 && messages.length > 0) {
    initA = Math.max(1, Math.round(countA / 6));
    initB = Math.max(1, Math.round(countB / 6));
  }

  const fmtMonth = (d: Date) =>
    d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  const dateRangeLabel =
    minDate && maxDate
      ? fmtMonth(minDate) === fmtMonth(maxDate)
        ? fmtMonth(minDate)
        : `${fmtMonth(minDate)} – ${fmtMonth(maxDate)}`
      : 'Recent Snapshot';

  const lateNightPercentage =
    timestampedCount > 0 ? Math.round((lateNightCount / timestampedCount) * 100) : 18;

  const stats: LocalStats = {
    sourceType,
    totalMessages: messages.length,
    activeDays: Math.max(1, activeDayKeys.size),
    dateRangeLabel,
    participants: [personA, personB],
    messageCountByPerson: { PERSON_A: countA, PERSON_B: countB },
    initiatorCountByPerson: { PERSON_A: initA, PERSON_B: initB },
    medianReplyMinutesByPerson: {
      PERSON_A: replyMinsA.length ? median(replyMinsA) : 4,
      PERSON_B: replyMinsB.length ? median(replyMinsB) : 12,
    },
    doubleTextStreaksByPerson: { PERSON_A: streaksA, PERSON_B: streaksB },
    lateNightPercentage,
  };

  return {
    stats,
    displayNames: { personA, personB },
  };
}

export function buildLocalFallbackReceipt(
  stats: LocalStats,
  lens: RoastLens = 'classic',
): ReceiptAnalysis {
  const total = Math.max(1, stats.totalMessages || 1);
  const countA = stats.messageCountByPerson?.PERSON_A ?? Math.ceil(total / 2);
  const countB = stats.messageCountByPerson?.PERSON_B ?? Math.floor(total / 2);
  const measuredTotal = Math.max(1, countA + countB);
  const pctA = Math.round((countA / measuredTotal) * 100);
  const pctB = Math.max(0, 100 - pctA);

  const initA = stats.initiatorCountByPerson?.PERSON_A ?? 1;
  const initB = stats.initiatorCountByPerson?.PERSON_B ?? 1;
  const replyA = stats.medianReplyMinutesByPerson?.PERSON_A ?? 4;
  const replyB = stats.medianReplyMinutesByPerson?.PERSON_B ?? 12;
  const streakA = stats.doubleTextStreaksByPerson?.PERSON_A ?? 0;
  const streakB = stats.doubleTextStreaksByPerson?.PERSON_B ?? 0;
  const latePct = stats.lateNightPercentage ?? 0;
  const days = stats.activeDays ?? 1;

  const imbalance = Math.abs(pctA - pctB);
  const replyGap = Math.abs(replyA - replyB);

  let chaser: 'PERSON_A' | 'PERSON_B' | 'MUTUAL_CHAOS' = 'MUTUAL_CHAOS';
  if (pctA >= 58 || (initA > initB * 1.5 && replyA <= replyB)) {
    chaser = 'PERSON_A';
  } else if (pctB >= 58 || (initB > initA * 1.5 && replyB <= replyA)) {
    chaser = 'PERSON_B';
  }

  const scoreA = Math.min(99, Math.max(12, Math.round(pctA + streakA * 1.5 + (replyB > replyA ? 14 : 0))));
  const scoreB = Math.min(99, Math.max(12, Math.round(pctB + streakB * 1.5 + (replyA > replyB ? 14 : 0))));

  const dangerLevel: ReceiptAnalysis['store_header']['danger_level'] =
    latePct >= 35 || imbalance >= 30
      ? 'BIOHAZARD'
      : latePct >= 20 || imbalance >= 16
        ? 'CRITICAL'
        : replyGap >= 20
          ? 'ELEVATED'
          : 'LOW';

  const archetypeTitle =
    chaser === 'PERSON_A'
      ? 'KEYBOARD SPRINTER × MYSTERIOUS SLOW-TEXTER'
      : chaser === 'PERSON_B'
        ? 'NONCHALANT VIP × GOLDEN RETRIEVER DOUBLE-TEXTER'
        : latePct >= 25
          ? 'CO-DEPENDENT 2AM INSOMNIAC CO-OP'
          : 'SYNCHRONIZED YAP-ECONOMY PARTNERS';

  const subtotalNum = (
    total * 0.15 +
    (streakA + streakB) * 4.5 +
    latePct * 3.2 +
    replyGap * 1.25
  ).toFixed(2);

  return {
    store_header: {
      branch_name: 'LOCAL STATS EXPRESS #429',
      vibe_diagnosis:
        chaser === 'MUTUAL_CHAOS'
          ? 'MATCHED-ENERGY YAP SYNDICATE'
          : 'ASYMMETRIC EFFORT ECONOMY',
      danger_level: dangerLevel,
    },
    participants_detected: {
      person_a_label: 'PERSON_A',
      person_b_label: 'PERSON_B',
    },
    archetype: {
      archetype_title: archetypeTitle,
      attachment_pairing: `PERSON_A (${pctA}% Volume · ${replyA}m Reply) × PERSON_B (${pctB}% Volume · ${replyB}m Reply)`,
      compatibility_note: `${100 - Math.min(85, imbalance)}% Effort Symmetry · ${latePct}% Goblin-Hours Index`,
      unspoken_truth:
        chaser === 'MUTUAL_CHAOS'
          ? 'Neither of you actually plays it cool—your reply speeds expose how fast both of you tap notifications.'
          : `${chaser} carries the conversational momentum so the silence never gets awkward, while the other quietly relies on always being chased.`,
    },
    line_items: [
      {
        qty: `${total}x`,
        item_name: 'VERIFIED MESSAGE VOLUME',
        subtext_note: `Split ${pctA}% PERSON_A vs ${pctB}% PERSON_B across ${days}d`,
        price: `$${(total * 0.12).toFixed(2)}`,
      },
      {
        qty: `${initA}:${initB}`,
        item_name: 'SILENCE-BREAKER INITIATIONS',
        subtext_note: 'First to text after 6+ hours of radio silence',
        price: '$49.99',
      },
      {
        qty: `${replyA}m/${replyB}m`,
        item_name: 'MEDIAN REPLY LATENCY GAP',
        subtext_note: `PERSON_A (${replyA}m) vs PERSON_B (${replyB}m) turnaround`,
        price: replyGap > 30 ? '$129.00' : '$19.50',
      },
      {
        qty: `${streakA + streakB}x`,
        item_name: 'TRIPLE-TEXT BURST STREAKS',
        subtext_note: `PERSON_A (${streakA}x) & PERSON_B (${streakB}x) 3+ msg runs`,
        price: `$${((streakA + streakB) * 4.5).toFixed(2)}`,
      },
      {
        qty: `${latePct}%`,
        item_name: '12AM–5AM GOBLIN HOURS TAX',
        subtext_note:
          latePct >= 25
            ? 'Sleep schedule sacrificed to keep the thread alive'
            : 'Mostly daylight hours with occasional midnight thoughts',
        price: latePct >= 25 ? '$240.00' : '$25.00',
      },
      {
        qty: '100%',
        item_name: 'BROWSER-ONLY PRIVACY SHIELD',
        subtext_note: 'Computed locally while live AI cashier catches its breath',
        price: 'PRICELESS',
      },
    ],
    simp_meter: {
      chaser,
      person_a_score: scoreA,
      person_b_score: scoreB,
      verdict:
        chaser === 'MUTUAL_CHAOS'
          ? `Balanced ${pctA}/${pctB} split—both parties equally invested in keeping this chat alive.`
          : `${chaser} is doing the heavy lifting with ${chaser === 'PERSON_A' ? pctA : pctB}% of messages and faster replies.`,
    },
    flags: {
      green_flags: [
        `Sustained ${total.toLocaleString()} messages across ${days} active day(s)`,
        replyA <= 15 && replyB <= 15
          ? 'Both sides reply in under 15 minutes—elite responsiveness'
          : 'Zero ghosting strong enough to kill the thread so far',
      ],
      red_flags: [
        imbalance >= 20
          ? `Noticeable ${pctA}% vs ${pctB}% effort tilt waiting to be addressed`
          : 'Dangerously comfortable endless texting loop',
        latePct >= 20
          ? `${latePct}% of messages sent between midnight and 5 AM`
          : `Reply gap of ${replyA}m vs ${replyB}m sets the power dynamic`,
      ],
    },
    subtext_translator: [
      {
        speaker: 'PERSON_A',
        what_they_said: `Sent ${countA.toLocaleString()} messages (${streakA}x multi-text bursts)`,
        what_they_meant:
          streakA > streakB
            ? 'One bubble is never enough for my stream of consciousness.'
            : 'Matching your exact energy down to the punctuation.',
      },
      {
        speaker: 'PERSON_B',
        what_they_said: `Median reply clock clocked at ${replyB} minute(s)`,
        what_they_meant:
          replyB > replyA * 2
            ? 'I saw the lock-screen preview immediately and replied two chapters later.'
            : 'My phone is permanently in my hand whenever you text.',
      },
    ],
    iconic_lore: {
      era_title: `THE ${stats.dateRangeLabel?.toUpperCase() || 'LOCAL AUDIT'} RECEIPT`,
      lore_summary: `Across ${total.toLocaleString()} browser-parsed messages, PERSON_A and PERSON_B built a ${pctA}/${pctB} conversational economy with ${latePct}% post-midnight activity. Even without the cloud AI roast, the raw timestamps already expose who checks their lock screen faster.`,
      forecast_2027:
        'At this trajectory, another 4,000 messages before either of you admits who texts first more.',
    },
    totals: {
      emotional_subtotal: `$${subtotalNum}`,
      delusion_tax: `$${(Number(subtotalNum) * 0.18).toFixed(2)} (LOCAL AUDIT TAX)`,
      final_verdict:
        chaser === 'MUTUAL_CHAOS' ? 'CERTIFIED CO-OP YAPPERS' : 'NUMBERS NEVER LIE · AUDIT COMPLETE',
      coupon_roast: 'GOOD FOR 1 FREE RE-PRINT WHEN THE AI CASHIER RETURNS FROM BREAK',
      share_dare: 'DARE: Send these raw reply-speed stats to the chat and watch them defend their median time.',
    },
    cashier_lens: lens,
    is_local_fallback: true,
  };
}
