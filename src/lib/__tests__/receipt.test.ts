import { describe, expect, it, vi } from 'vitest';
import { zipSync, strToU8 } from 'fflate';
import {
  parseJsonlText,
  parseRawPaste,
  parseWhatsAppText,
  parseZipArchive,
} from '../parsers';
import { anonymizeAndSample, scrubPII } from '../sampler';
import { buildLocalFallbackReceipt, computeLocalStats } from '../stats';
import { formatSpeakerTokens, maskSensitivePII } from '../redaction';
import { onRequestPost } from '../../../functions/api/analyze';

describe('DM Receipt Local Pipeline & Proxy Contract', () => {
  it('parses iOS and Android WhatsApp transcripts and filters system lines', () => {
    const sample = `
[05/14/26, 2:18:10 PM] Messages and calls are end-to-end encrypted.
[05/14/26, 2:18:32 PM] Chloe: wait did you see my link https://tiktok.com/abc
05/14/26, 8:47 PM - Marcus: yo my bad crazy day
call me at 415-555-0199 or marcus@test.io
[05/15/26, 1:42:00 AM] Marcus: <Media omitted>
[05/15/26, 1:43:00 AM] Marcus: u up?
`;
    const msgs = parseWhatsAppText(sample);
    expect(msgs).toHaveLength(3);
    expect(msgs[0].sender).toBe('Chloe');
    expect(msgs[1].sender).toBe('Marcus');
    expect(msgs[1].text).toContain('415-555-0199');
    expect(msgs[2].text).toBe('u up?');
  });

  it('extracts _chat.txt inside an iOS WhatsApp .zip export', () => {
    const chatTxt = `[10/12/26, 11:48 PM] Liam: bro hear me out\n[10/12/26, 11:52 PM] Dev: i just finished migrating postgres`;
    const zipped = zipSync({
      'WhatsApp Chat/_chat.txt': strToU8(chatTxt),
    });
    const parsed = parseZipArchive(zipped.buffer as ArrayBuffer);
    expect(parsed.sourceType).toBe('whatsapp');
    expect(parsed.messages).toHaveLength(2);
    expect(parsed.messages[0].sender).toBe('Liam');
  });

  it('parses .jsonl and raw pastes cleanly', () => {
    const jsonl = [
      JSON.stringify({ sender: 'Tyler', text: 'queue?', timestamp: '2026-08-21T21:02:00' }),
      JSON.stringify({ sender: 'Jay', text: 'hopping on in 5', timestamp: '2026-08-21T21:03:00' }),
    ].join('\n');
    expect(parseJsonlText(jsonl)).toHaveLength(2);

    const raw = `Alex: u up?\nSam: literally asleep`;
    expect(parseRawPaste(raw)).toHaveLength(2);
  });

  it('scrubs PII, aliases speakers, and builds deterministic fallback receipt', () => {
    expect(scrubPII('Email me a@b.com or +1 (415) 555-2671 https://x.com/test')).toBe(
      'Email me [email] or [phone] [link]',
    );

    const msgs = parseWhatsAppText(
      `[05/14/26, 2:18 PM] Chloe: hey Marcus check https://x.com/1\n` +
        `[05/14/26, 2:19 PM] Chloe: wait nvm\n` +
        `[05/14/26, 2:20 PM] Chloe: unless??\n` +
        `[05/15/26, 1:42 AM] Marcus: yo Chloe my number is 415-890-1234`,
    );

    const { sampledTranscript } = anonymizeAndSample(msgs);
    expect(sampledTranscript).not.toContain('Chloe');
    expect(sampledTranscript).not.toContain('Marcus');
    expect(sampledTranscript).not.toContain('415-890-1234');
    expect(sampledTranscript).toContain('PERSON_A');
    expect(sampledTranscript).toContain('PERSON_B');

    const { stats, displayNames } = computeLocalStats(msgs, 'whatsapp');
    expect(stats.totalMessages).toBe(4);
    expect(stats.doubleTextStreaksByPerson?.PERSON_A).toBe(1);

    const fallback = buildLocalFallbackReceipt(stats, 'psychic');
    expect(fallback.store_header.branch_name).toBe('LOCAL STATS EXPRESS #429');
    expect(fallback.is_local_fallback).toBe(true);
    expect(fallback.archetype?.archetype_title).toBeTruthy();

    // Bidirectional redaction toggle
    const unredacted = formatSpeakerTokens(
      'PERSON_A chased PERSON_B',
      false,
      displayNames,
    );
    expect(unredacted).toBe('Chloe chased Marcus');

    const redacted = formatSpeakerTokens(
      'Chloe chased Marcus (PERSON_A)',
      true,
      displayNames,
    );
    expect(redacted).toBe('PERSON A chased PERSON B (PERSON A)');
  });

  it('enforces hard PII masking on screenshot phone numbers and scrubs nicknames from store titles', () => {
    // Always masks 11-digit mobile numbers even when redactNames is false (using standard dummy test number 13800138000)
    expect(maskSensitivePII('测试联系号码 13800138000')).toBe('测试联系号码 138****8000');
    expect(maskSensitivePII('测试联系号码 13800138000', true)).toBe(
      '测试联系号码 [号码已打码]',
    );

    // Preserves store branch numbers, years, and comma-formatted prices
    expect(
      maskSensitivePII('DELUSION PHARMACY #0234 · 2026 · ¥5,000,000.00'),
    ).toBe('DELUSION PHARMACY #0234 · 2026 · ¥5,000,000.00');

    // Scrubs base nickname ("阿杰" from "阿杰12.01") out of store branch title when Redact Names is ON
    const storeTitle = formatSpeakerTokens(
      '阿杰杂货铺 & 游戏代练店 #0404 (账号 13900139000)',
      true,
      { personA: '阿杰', personB: '我方(右)' },
      { personA: '阿杰12.01', personB: '我方 (右侧)' },
    );
    expect(storeTitle).not.toContain('阿杰');
    expect(storeTitle).not.toContain('13900139000');
    expect(storeTitle).toContain('PERSON A杂货铺');
  });

  it('returns structured 503 AI_UNCONFIGURED when AI_API_KEY is empty and fails over on 429', async () => {
    const reqNoKey = new Request('http://localhost:5173/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'text',
        sampledTranscript: '[12/10/26, 1:00 AM] PERSON_A: hi',
      }),
    });

    const res503 = await onRequestPost({ request: reqNoKey, env: { AI_API_KEY: '' } });
    expect(res503.status).toBe(503);
    const json503 = (await res503.json()) as { error_code: string };
    expect(json503.error_code).toBe('AI_UNCONFIGURED');

    // Mock global fetch to simulate primary model 429 -> fallback model 200
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementationOnce(async () => {
      return new Response('Rate limited', { status: 429 });
    }).mockImplementationOnce(async () => {
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  store_header: {
                    branch_name: 'TEST PHARMACY #001',
                    vibe_diagnosis: 'TEST VIBE',
                    danger_level: 'LOW',
                  },
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    });

    const reqFailover = new Request('http://localhost:5173/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'CF-Connecting-IP': '10.0.0.99',
      },
      body: JSON.stringify({
        mode: 'text',
        lens: 'psychic',
        sampledTranscript: '[12/10/26, 1:00 AM] PERSON_A: u up?',
      }),
    });

    const res200 = await onRequestPost({
      request: reqFailover,
      env: {
        AI_API_KEY: 'test-key-123',
        AI_PRIMARY_MODEL: 'gemini-2.5-flash',
        AI_FALLBACK_MODELS: 'gemini-2.5-flash-lite',
      },
    });

    expect(res200.status).toBe(200);
    const json200 = (await res200.json()) as { model_used: string };
    expect(json200.model_used).toBe('models/gemini-2.5-flash-lite');
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    fetchSpy.mockRestore();
  });
});
