import type { ParsedMessage } from './parsers';

const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const URL_RE = /\bhttps?:\/\/[^\s<>()]+/gi;
// Matches international or US/CN 10-13 digit phone numbers while avoiding dates/timestamps
const PHONE_RE = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\b\d{3})[\s.-]\d{3,4}[\s.-]\d{4}\b/g;
const CN_MOBILE_RE = /\b1[3-9]\d{9}\b/g;

export function scrubPII(text: string): string {
  return text
    .replace(URL_RE, '[link]')
    .replace(EMAIL_RE, '[email]')
    .replace(CN_MOBILE_RE, '[phone]')
    .replace(PHONE_RE, '[phone]');
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function detectTopTwoSpeakers(messages: ParsedMessage[]): [string, string] {
  const counts = new Map<string, number>();
  for (const m of messages) {
    counts.set(m.sender, (counts.get(m.sender) || 0) + 1);
  }
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const personA = sorted[0]?.[0] || 'Person A';
  const personB = sorted[1]?.[0] || (personA === 'Person A' ? 'Person B' : 'Friend');
  return [personA, personB];
}

export function anonymizeAndSample(
  messages: ParsedMessage[],
  maxMessages = 120,
  maxChars = 11500,
): {
  sampledTranscript: string;
  personAName: string;
  personBName: string;
} {
  const [personAName, personBName] = detectTopTwoSpeakers(messages);

  const aliasSpeaker = (sender: string): 'PERSON_A' | 'PERSON_B' => {
    if (sender === personAName) return 'PERSON_A';
    if (sender === personBName) return 'PERSON_B';
    return 'PERSON_B';
  };

  // Build regexes to scrub first/full names inside message text if >= 3 letters
  const nameReplacements: Array<{ re: RegExp; token: string }> = [];
  for (const [rawName, token] of [
    [personAName, 'PERSON_A'],
    [personBName, 'PERSON_B'],
  ] as const) {
    if (
      rawName &&
      rawName.length >= 3 &&
      !/^person[ _]?[ab]$/i.test(rawName) &&
      !/^(you|them|me|speaker)$/i.test(rawName)
    ) {
      nameReplacements.push({
        re: new RegExp(`\\b${escapeRegExp(rawName)}\\b`, 'gi'),
        token,
      });
      const firstToken = rawName.split(/\s+/)[0];
      if (firstToken && firstToken.length >= 3 && firstToken !== rawName) {
        nameReplacements.push({
          re: new RegExp(`\\b${escapeRegExp(firstToken)}\\b`, 'gi'),
          token,
        });
      }
    }
  }

  let selectedIndices: number[];
  if (messages.length <= maxMessages) {
    selectedIndices = messages.map((_, i) => i);
  } else {
    // Score messages for high emotional/roast signal while keeping context windows
    const chosen = new Set<number>();

    // Always include first 12 and last 24 messages for relationship arc
    for (let i = 0; i < Math.min(12, messages.length); i++) chosen.add(i);
    for (let i = Math.max(0, messages.length - 24); i < messages.length; i++) chosen.add(i);

    // Score middle messages by late-night hours, streaks, question clusters, and expressive phrasing
    const scored: Array<{ idx: number; score: number }> = [];
    for (let i = 12; i < messages.length - 24; i++) {
      const m = messages[i];
      let score = 0;
      const len = m.text.length;
      if (len >= 12 && len <= 220) score += 2;
      if (/[?!]{2,}/.test(m.text)) score += 3;
      if (/\b(lol|lmao|nvm|sorry|up\?|wyd|love|hate|wait|bro|babe|literally|honestly|mean)\b/i.test(m.text)) {
        score += 3;
      }
      if (m.timestamp) {
        const hr = m.timestamp.getHours();
        if (hr >= 0 && hr < 5) score += 4;
      }
      if (
        i >= 2 &&
        messages[i - 1].sender === m.sender &&
        messages[i - 2].sender === m.sender
      ) {
        score += 3; // Double/triple text streak
      }
      scored.push({ idx: i, score });
    }

    scored.sort((a, b) => b.score - a.score);
    for (const item of scored) {
      if (chosen.size >= maxMessages) break;
      chosen.add(item.idx);
      // Include immediate reply if room remains for conversational back-and-forth
      if (chosen.size < maxMessages && item.idx + 1 < messages.length) {
        chosen.add(item.idx + 1);
      }
    }

    selectedIndices = [...chosen].sort((a, b) => a - b).slice(0, maxMessages);
  }

  const lines: string[] = [];
  let charCount = 0;

  for (const idx of selectedIndices) {
    const m = messages[idx];
    const speaker = aliasSpeaker(m.sender);
    let body = scrubPII(m.text).replace(/\s+/g, ' ').trim();
    for (const { re, token } of nameReplacements) {
      body = body.replace(re, token);
    }
    if (body.length > 260) {
      body = `${body.slice(0, 257)}...`;
    }

    const tsLabel = m.timestamp
      ? m.timestamp.toLocaleString('en-US', {
          month: '2-digit',
          day: '2-digit',
          year: '2-digit',
          hour: 'numeric',
          minute: '2-digit',
        })
      : m.rawTimestamp || `#${idx + 1}`;

    const formatted = `[${tsLabel}] ${speaker}: ${body}`;
    if (charCount + formatted.length > maxChars) break;
    lines.push(formatted);
    charCount += formatted.length + 1;
  }

  return {
    sampledTranscript: lines.join('\n'),
    personAName,
    personBName,
  };
}
