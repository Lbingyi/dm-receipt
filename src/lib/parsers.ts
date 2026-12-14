import { unzipSync, strFromU8 } from 'fflate';
import type { LocalStats } from '../types/receipt';

export interface ParsedMessage {
  timestamp: Date | null;
  rawTimestamp?: string;
  sender: string;
  text: string;
}

const SYSTEM_SKIP_PATTERNS = [
  /messages and calls are end-to-end encrypted/i,
  /^<media omitted>$/i,
  /^image omitted$/i,
  /^video omitted$/i,
  /^audio omitted$/i,
  /^sticker omitted$/i,
  /^gif omitted$/i,
  /^document omitted$/i,
  /created group /i,
  /changed the subject /i,
  /changed this group's icon/i,
];

// Matches iOS: [05/14/26, 2:18:32 PM] Name: Message OR [2026-05-14, 14:18:32] Name: Message
const IOS_WHATSAPP_RE =
  /^[\u200e\u200f]*\[(\d{1,4}[\/\-.]\d{1,2}[\/\-.]\d{1,4},?\s+\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?)\]\s*([^:]{1,45}):\s*(.*)$/;

// Matches Android: 05/14/26, 2:18 PM - Name: Message
const ANDROID_WHATSAPP_RE =
  /^[\u200e\u200f]*(\d{1,4}[\/\-.]\d{1,2}[\/\-.]\d{1,4},?\s+\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?)\s*[-–]\s*([^:]{1,45}):\s*(.*)$/;

function parseFlexibleDate(raw: string): Date | null {
  const cleaned = raw.replace(/\u202f/g, ' ').trim();
  const direct = new Date(cleaned);
  if (!Number.isNaN(direct.getTime())) {
    return direct;
  }

  // Try D/M/Y or M/D/Y with 2-digit or 4-digit year
  const match = cleaned.match(
    /^(\d{1,4})[\/\-.](\d{1,2})[\/\-.](\d{1,4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*([APap][Mm]))?$/,
  );
  if (!match) return null;

  let [, p1, p2, p3, hh, mm, ss, ampm] = match;
  let year: number;
  let month: number;
  let day: number;

  if (p1.length === 4) {
    year = Number(p1);
    month = Number(p2);
    day = Number(p3);
  } else {
    year = Number(p3);
    if (year < 100) year += 2000;
    const n1 = Number(p1);
    const n2 = Number(p2);
    if (n1 > 12) {
      day = n1;
      month = n2;
    } else {
      month = n1;
      day = n2;
    }
  }

  let hours = Number(hh);
  const minutes = Number(mm);
  const seconds = ss ? Number(ss) : 0;

  if (ampm) {
    const upper = ampm.toUpperCase();
    if (upper === 'PM' && hours < 12) hours += 12;
    if (upper === 'AM' && hours === 12) hours = 0;
  }

  const constructed = new Date(year, month - 1, day, hours, minutes, seconds);
  return Number.isNaN(constructed.getTime()) ? null : constructed;
}

function isSystemNotice(text: string): boolean {
  const trimmed = text.replace(/[\u200e\u200f]/g, '').trim();
  if (!trimmed) return true;
  return SYSTEM_SKIP_PATTERNS.some((re) => re.test(trimmed));
}

export function parseWhatsAppText(raw: string): ParsedMessage[] {
  const lines = raw.split(/\r?\n/);
  const messages: ParsedMessage[] = [];

  for (const line of lines) {
    if (!line.trim()) continue;
    const match = IOS_WHATSAPP_RE.exec(line) || ANDROID_WHATSAPP_RE.exec(line);
    if (match) {
      const [, rawTs, rawSender, rawText] = match;
      const cleanText = rawText.replace(/[\u200e\u200f]/g, '').trim();
      const cleanSender = rawSender.replace(/[\u200e\u200f]/g, '').trim();
      if (isSystemNotice(cleanText)) continue;
      messages.push({
        timestamp: parseFlexibleDate(rawTs),
        rawTimestamp: rawTs.trim(),
        sender: cleanSender,
        text: cleanText,
      });
    } else if (messages.length > 0) {
      // Multi-line continuation
      const extra = line.replace(/[\u200e\u200f]/g, '').trim();
      if (extra && !isSystemNotice(extra)) {
        messages[messages.length - 1].text += `\n${extra}`;
      }
    }
  }

  return messages;
}

export function parseJsonlText(raw: string): ParsedMessage[] {
  const lines = raw.split(/\r?\n/);
  const messages: ParsedMessage[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || !trimmed.startsWith('{')) continue;
    try {
      const obj = JSON.parse(trimmed) as Record<string, unknown>;
      const senderRaw =
        obj.sender ?? obj.author ?? obj.from ?? obj.speaker ?? obj.username ?? obj.user ?? obj.name;
      const textRaw = obj.text ?? obj.content ?? obj.message ?? obj.body;
      const tsRaw = obj.timestamp ?? obj.created_at ?? obj.date ?? obj.time ?? obj.ts;

      if (typeof textRaw !== 'string' || !textRaw.trim()) continue;
      const sender =
        typeof senderRaw === 'string' && senderRaw.trim()
          ? senderRaw.trim()
          : typeof senderRaw === 'object' && senderRaw !== null && 'name' in senderRaw
            ? String((senderRaw as { name: unknown }).name)
            : 'Speaker';

      let timestamp: Date | null = null;
      if (typeof tsRaw === 'number') {
        const ms = tsRaw < 1e12 ? tsRaw * 1000 : tsRaw;
        const d = new Date(ms);
        if (!Number.isNaN(d.getTime())) timestamp = d;
      } else if (typeof tsRaw === 'string' && tsRaw.trim()) {
        timestamp = parseFlexibleDate(tsRaw);
      }

      if (!isSystemNotice(textRaw)) {
        messages.push({
          timestamp,
          rawTimestamp: typeof tsRaw === 'string' ? tsRaw : undefined,
          sender,
          text: textRaw.trim(),
        });
      }
    } catch {
      // Skip malformed line
    }
  }

  return messages;
}

export function parseRawPaste(raw: string): ParsedMessage[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  // 1. Check JSONL first
  if (trimmed.startsWith('{') && trimmed.includes('\n{')) {
    const jsonl = parseJsonlText(trimmed);
    if (jsonl.length >= 2) return jsonl;
  }

  // 2. Check WhatsApp timestamped format
  const wa = parseWhatsAppText(trimmed);
  if (wa.length >= 2) return wa;

  const lines = trimmed.split(/\r?\n/);

  // 3. Check Discord / Slack header blocks: "Name — Today at 2:14 PM" or "Name  10:14 PM"
  const discordHeaderRe = /^([A-Za-z0-9_.\- ()]{1,32})\s+(?:—|--|-)\s+(.+)$/;
  const colonSpeakerRe = /^(?:\[([^\]]+)\]\s*)?([A-Za-z0-9_.\- ()\u4e00-\u9fa5]{1,32}):\s+(.+)$/;

  const colonMessages: ParsedMessage[] = [];
  let currentDiscordSpeaker: string | null = null;
  let currentDiscordTs: string | undefined;
  const discordMessages: ParsedMessage[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const colonMatch = colonSpeakerRe.exec(line);
    if (colonMatch && !/^https?$/i.test(colonMatch[2])) {
      const [, maybeTs, speaker, body] = colonMatch;
      colonMessages.push({
        timestamp: maybeTs ? parseFlexibleDate(maybeTs) : null,
        rawTimestamp: maybeTs,
        sender: speaker.trim(),
        text: body.trim(),
      });
    } else if (colonMessages.length > 0) {
      colonMessages[colonMessages.length - 1].text += `\n${line}`;
    }

    const dMatch = discordHeaderRe.exec(line);
    if (dMatch) {
      currentDiscordSpeaker = dMatch[1].trim();
      currentDiscordTs = dMatch[2].trim();
    } else if (currentDiscordSpeaker) {
      discordMessages.push({
        timestamp: currentDiscordTs ? parseFlexibleDate(currentDiscordTs) : null,
        rawTimestamp: currentDiscordTs,
        sender: currentDiscordSpeaker,
        text: line,
      });
    }
  }

  if (colonMessages.length >= 2) return colonMessages;
  if (discordMessages.length >= 2) return discordMessages;

  // 4. Fallback: split lines or paragraphs alternating between You & Them
  const nonEmptyLines = lines.map((l) => l.trim()).filter(Boolean);
  return nonEmptyLines.map((text, idx) => ({
    timestamp: null,
    sender: idx % 2 === 0 ? 'Person A' : 'Person B',
    text,
  }));
}

export function parseZipArchive(buffer: ArrayBuffer): {
  messages: ParsedMessage[];
  sourceType: LocalStats['sourceType'];
} {
  const unzipped = unzipSync(new Uint8Array(buffer));
  const entries = Object.entries(unzipped).filter(
    ([name]) =>
      !name.startsWith('__MACOSX') &&
      (name.toLowerCase().endsWith('.txt') || name.toLowerCase().endsWith('.jsonl')),
  );

  if (entries.length === 0) {
    throw new Error('No .txt or .jsonl chat export file found inside the .zip archive.');
  }

  // Prefer _chat.txt, otherwise pick the largest text file
  entries.sort((a, b) => {
    const aIsChat = a[0].toLowerCase().endsWith('_chat.txt') ? 1 : 0;
    const bIsChat = b[0].toLowerCase().endsWith('_chat.txt') ? 1 : 0;
    if (aIsChat !== bIsChat) return bIsChat - aIsChat;
    return b[1].byteLength - a[1].byteLength;
  });

  const [bestName, bestBytes] = entries[0];
  const decoded = strFromU8(bestBytes);

  if (bestName.toLowerCase().endsWith('.jsonl')) {
    return { messages: parseJsonlText(decoded), sourceType: 'chatlab' };
  }
  const wa = parseWhatsAppText(decoded);
  if (wa.length > 0) {
    return { messages: wa, sourceType: 'whatsapp' };
  }
  return { messages: parseRawPaste(decoded), sourceType: 'whatsapp' };
}

export async function parseChatFile(file: File): Promise<{
  messages: ParsedMessage[];
  sourceType: LocalStats['sourceType'];
}> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.zip')) {
    const buf = await file.arrayBuffer();
    return parseZipArchive(buf);
  }
  const text = await file.text();
  if (lower.endsWith('.jsonl')) {
    return { messages: parseJsonlText(text), sourceType: 'chatlab' };
  }
  const wa = parseWhatsAppText(text);
  if (wa.length >= 2) {
    return { messages: wa, sourceType: 'whatsapp' };
  }
  return { messages: parseRawPaste(text), sourceType: 'paste' };
}
