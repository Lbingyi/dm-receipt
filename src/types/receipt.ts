export type RoastLens = 'classic' | 'psychic' | 'corporate' | 'bestie' | 'plain' | 'brutal';
export type ReceiptLanguage = 'en' | 'zh';
export type ReceiptArtTheme = 'classic' | 'minimal' | 'pixel' | 'fairy' | 'dark_gold' | 'christmas';
export type PrivacyMode = 'public_safe' | 'inside_joke';

export interface RoastLensOption {
  id: RoastLens;
  label: string;
  zhLabel: string;
  emoji: string;
  cashierName: string;
  zhCashierName: string;
  tagline: string;
  zhTagline: string;
}

export interface LocalStats {
  sourceType: 'screenshot' | 'whatsapp' | 'paste' | 'chatlab';
  totalMessages?: number;
  activeDays?: number;
  dateRangeLabel?: string;
  participants: string[];
  messageCountByPerson?: Record<string, number>;
  initiatorCountByPerson?: Record<string, number>; // First message after >= 6h silence
  medianReplyMinutesByPerson?: Record<string, number>;
  doubleTextStreaksByPerson?: Record<string, number>; // >= 3 consecutive messages by same sender
  lateNightPercentage?: number; // 00:00–04:59 share
}

export interface ReceiptLineItem {
  qty: string;
  item_name: string;
  subtext_note: string;
  price: string;
}

export interface SubtextEntry {
  speaker: 'PERSON_A' | 'PERSON_B';
  what_they_said: string;
  what_they_meant: string;
}

export interface ArchetypeProfile {
  archetype_title: string; // e.g. "GOLDEN RETRIEVER × AVOIDANT FINAL BOSS"
  attachment_pairing: string; // e.g. "Anxious Sprinter × Nonchalant Ghost"
  compatibility_note: string; // e.g. "88% Chemistry · 12% Peace of Mind"
  unspoken_truth: string; // Psychological insight that makes users feel "seen"
}

export interface ReceiptAnalysis {
  store_header: {
    branch_name: string;
    vibe_diagnosis: string;
    danger_level: 'LOW' | 'ELEVATED' | 'CRITICAL' | 'BIOHAZARD';
  };
  participants_detected: {
    person_a_label: string;
    person_b_label: string;
  };
  archetype?: ArchetypeProfile;
  line_items: ReceiptLineItem[]; // 6 to 8 items
  simp_meter: {
    chaser: 'PERSON_A' | 'PERSON_B' | 'MUTUAL_CHAOS';
    person_a_score: number;
    person_b_score: number;
    verdict: string;
  };
  flags: {
    green_flags: [string, string];
    red_flags: [string, string];
  };
  subtext_translator: [SubtextEntry, SubtextEntry];
  iconic_lore: {
    era_title: string;
    lore_summary: string;
    forecast_2027: string;
  };
  totals: {
    emotional_subtotal: string;
    delusion_tax: string;
    final_verdict: string;
    coupon_roast: string;
    share_dare?: string;
  };
  privacy_mode?: PrivacyMode;
  cashier_lens?: RoastLens;
  model_used?: string;
  is_local_fallback?: boolean;
}
