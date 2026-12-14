import type { LocalStats, ReceiptAnalysis, RoastLensOption } from '../types/receipt';

export const ROAST_LENSES: RoastLensOption[] = [
  {
    id: 'classic',
    label: 'Deadpan Cashier',
    zhLabel: '冷面收银员',
    emoji: '🧾',
    cashierName: 'REG #04 · JADED CLERK',
    tagline: 'Dry CVS receipt humor & itemized emotional damages',
    zhTagline: '超市小票式冷幽默，把字里行间全算成精神损失费',
  },
  {
    id: 'psychic',
    label: 'Attachment Psychic',
    zhLabel: '心理读心大师',
    emoji: '🔮',
    cashierName: 'REG #09 · CO-STAR ORACLE',
    tagline: 'Attachment styles, unspoken crushes & nervous-system truth',
    zhTagline: '专扒依恋人格、嘴硬心软与没说出口的潜台词',
  },
  {
    id: 'corporate',
    label: 'HR Audit',
    zhLabel: '大厂 HR 审计',
    emoji: '💼',
    cashierName: 'REG #02 · PEOPLE OPS',
    tagline: 'Treats your chat like a Q4 KPI review & PIP warning',
    zhTagline: '把聊天当 Q4 绩效考核，秒回算 SLA、鸽人开除警告',
  },
  {
    id: 'bestie',
    label: 'Unfiltered Bestie',
    zhLabel: '毒舌损友锐评',
    emoji: '💅',
    cashierName: 'REG #07 · GROUPCHAT INTERVENTION',
    tagline: 'Clocks every excuse while secretly rooting for you',
    zhTagline: '像最懂你们的损友：一边拆穿借口，一边看破羁绊',
  },
];

export interface PresetScenario {
  id:
    | '3am-situationship'
    | 'cofounder-crashout'
    | 'bro-group-chat'
    | 'work-bestie-tea'
    | 'married-energy';
  buttonLabel: string;
  zhButtonLabel: string;
  emoji: string;
  tagline: string;
  zhTagline: string;
  displayNames: {
    personA: string;
    personB: string;
  };
  localStats: LocalStats;
  sampleTranscript: string;
  cachedReceipt: ReceiptAnalysis;
}

export const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: '3am-situationship',
    buttonLabel: '3AM Situationship',
    zhButtonLabel: '凌晨3点暧昧拉扯',
    emoji: '🚩',
    tagline: '7 months of "we’re just vibing" and 4-hour reply gaps',
    zhTagline: '聊了7个月还不确认关系，白天失踪半夜发“睡了吗”',
    displayNames: {
      personA: 'Chloe',
      personB: 'Marcus',
    },
    localStats: {
      sourceType: 'paste',
      totalMessages: 4820,
      activeDays: 142,
      dateRangeLabel: 'May 2026 – Dec 2026',
      participants: ['Chloe', 'Marcus'],
      messageCountByPerson: { PERSON_A: 3180, PERSON_B: 1640 },
      initiatorCountByPerson: { PERSON_A: 68, PERSON_B: 14 },
      medianReplyMinutesByPerson: { PERSON_A: 3, PERSON_B: 247 },
      doubleTextStreaksByPerson: { PERSON_A: 94, PERSON_B: 2 },
      lateNightPercentage: 41,
    },
    sampleTranscript: `[05/14/26, 2:18 PM] PERSON_A: wait did you see that tiktok i sent yesterday
[05/14/26, 2:19 PM] PERSON_A: nvm it wasn't even that funny lol
[05/14/26, 2:21 PM] PERSON_A: unless you watched it??
[05/14/26, 8:47 PM] PERSON_B: yo my bad crazy day at work haha
[05/14/26, 8:49 PM] PERSON_A: no worries!! how was work?
[05/15/26, 1:42 AM] PERSON_B: u up?
[05/15/26, 1:42 AM] PERSON_A: yeah lol what's up
[09/03/26, 11:14 PM] PERSON_A: quick question and don't make it weird, what are we actually doing here
[09/04/26, 1:09 AM] PERSON_B: i just got out of something heavy 19 months ago, i really value our vibe tho and don't wanna rush labels
[09/04/26, 1:11 AM] PERSON_A: totally makes sense! i love going with the flow too :)
[12/10/26, 2:34 AM] PERSON_B: wyd rn
[12/10/26, 2:34 AM] PERSON_A: literally asleep until my phone buzzed, everything ok?
[12/10/26, 2:36 AM] PERSON_B: yeah just thinking abt that hoodie u left here`,
    cachedReceipt: {
      store_header: {
        branch_name: 'DELUSION PHARMACY #0234',
        vibe_diagnosis: '7-MONTH NO-LABELS INTERNSHIP',
        danger_level: 'BIOHAZARD',
      },
      participants_detected: {
        person_a_label: 'PERSON_A',
        person_b_label: 'PERSON_B',
      },
      archetype: {
        archetype_title: 'ANXIOUS POET × AVOIDANT NIGHT OWL',
        attachment_pairing: 'PERSON_A (Olympic Overthinker) × PERSON_B (2AM Breadcrumber)',
        compatibility_note: '94% Late-Night Tension · 6% Daylight Accountability',
        unspoken_truth:
          'PERSON_A acts unbothered to avoid scaring PERSON_B away, while PERSON_B brings up the hoodie at 2:36 AM because losing PERSON_A’s attention actually terrifies them.',
      },
      line_items: [
        {
          qty: '94x',
          item_name: 'TRIPLE-TEXT DAMAGE CONTROL',
          subtext_note: 'Following a bold question with "nvm lol" in 90 seconds',
          price: '$149.99',
        },
        {
          qty: '247m',
          item_name: '"CRAZY DAY AT WORK" DELAY',
          subtext_note: 'PERSON_B median reply time vs PERSON_A 180-second sprint',
          price: '$89.50',
        },
        {
          qty: '41%',
          item_name: '1:42 AM "U UP?" SURCHARGE',
          subtext_note: 'Allergic to texting while the sun is legally visible',
          price: '$420.00',
        },
        {
          qty: '1x',
          item_name: '19-MONTH-OLD BREAKUP EXCUSE',
          subtext_note: '"Not ready for labels" yet holding a hoodie hostage',
          price: '$0.00',
        },
        {
          qty: '68x',
          item_name: 'UNPAID CONVERSATION STARTER',
          subtext_note: 'PERSON_A carrying 83% of the small-talk GDP',
          price: '$299.00',
        },
        {
          qty: '100%',
          item_name: 'FAKE "GO WITH THE FLOW" COPE',
          subtext_note: 'Typed ":)" while screenshotting for 4 group chats',
          price: 'PRICELESS',
        },
      ],
      simp_meter: {
        chaser: 'PERSON_A',
        person_a_score: 96,
        person_b_score: 11,
        verdict:
          'PERSON_A replies faster than a webhook while PERSON_B treats iMessage like quarterly tax filing.',
      },
      flags: {
        green_flags: [
          'PERSON_A has Olympic-tier conversational stamina and patience',
          'At least nobody used a thumbs-up reaction on a paragraph (yet)',
        ],
        red_flags: [
          '41% of total intimacy occurs strictly after 1:30 AM on weekdays',
          'Agreeing to "no labels" while mentally picking out silverware',
        ],
      },
      subtext_translator: [
        {
          speaker: 'PERSON_B',
          what_they_said: "i value our vibe and don't wanna rush labels",
          what_they_meant: 'I want girlfriend privileges on a free-trial subscription tier.',
        },
        {
          speaker: 'PERSON_A',
          what_they_said: 'totally makes sense! i love going with the flow :)',
          what_they_meant: 'My best friends already hate you by your government name.',
        },
      ],
      iconic_lore: {
        era_title: 'THE HOSTAGE HOODIE STANDOFF',
        lore_summary:
          'One person sends three-part TikTok follow-ups at 2 PM; the other materializes out of thin air at 2:34 AM asking "wyd". Neither will admit the hoodie is the only thing keeping this contract alive.',
        forecast_2027:
          'A dramatic New Year’s Eve "accidental" text followed by four more months of zero character development.',
      },
      totals: {
        emotional_subtotal: '$958.49',
        delusion_tax: '$383.40 (96% APR)',
        final_verdict: 'RETURN THE HOODIE & BLOCK',
        coupon_roast: 'PRESENT FOR $5 OFF YOUR NEXT "WHAT ARE WE?" TALK',
        share_dare: 'DARE: Drop this receipt in the chat with zero caption. First to type "lol accurate" loses.',
      },
    },
  },
  {
    id: 'cofounder-crashout',
    buttonLabel: 'Co-Founder Crashout',
    zhButtonLabel: '创业合伙人深夜崩溃',
    emoji: '🔥',
    tagline: '4 pivots, $12 MRR, and arguing over button border-radius at 3 AM',
    zhTagline: '转型4次、亲妈充了9块钱，凌晨3点还在吵按钮圆角并把线上搞崩',
    displayNames: {
      personA: 'Liam (CEO)',
      personB: 'Dev (CTO)',
    },
    localStats: {
      sourceType: 'paste',
      totalMessages: 9310,
      activeDays: 88,
      dateRangeLabel: 'Sep 2026 – Dec 2026',
      participants: ['Liam (CEO)', 'Dev (CTO)'],
      messageCountByPerson: { PERSON_A: 5490, PERSON_B: 3820 },
      initiatorCountByPerson: { PERSON_A: 74, PERSON_B: 31 },
      medianReplyMinutesByPerson: { PERSON_A: 2, PERSON_B: 19 },
      doubleTextStreaksByPerson: { PERSON_A: 112, PERSON_B: 28 },
      lateNightPercentage: 36,
    },
    sampleTranscript: `[10/12/26, 11:48 PM] PERSON_A: bro hear me out. what if we pivot from B2B invoicing to an AI Tamagotchi for VC partners
[10/12/26, 11:52 PM] PERSON_B: i literally just finished migrating the postgres schema 20 minutes ago
[10/12/26, 11:53 PM] PERSON_A: keep the schema!! just put agents on top. YC deadline is in 4 days
[11/08/26, 3:14 AM] PERSON_A: quick UI thought — can we make the landing page feel more "Linear meets Apple meets Stripe"?
[11/08/26, 3:15 AM] PERSON_A: also prod is 502ing
[11/08/26, 3:17 AM] PERSON_B: prod is 502ing because you edited the Cloudflare env vars without telling me
[12/11/26, 4:05 PM] PERSON_A: WE GOT OUR FIRST STRIPE WEBHOOK
[12/11/26, 4:05 PM] PERSON_B: wait is that a real customer
[12/11/26, 4:06 PM] PERSON_A: nvm it was my mom testing the $9 tier. still counts as traction!!`,
    cachedReceipt: {
      store_header: {
        branch_name: 'STARTUP COPIUM DEPOT #502',
        vibe_diagnosis: 'PRE-REVENUE VISIONARY VS TIRED DEV',
        danger_level: 'CRITICAL',
      },
      participants_detected: {
        person_a_label: 'PERSON_A',
        person_b_label: 'PERSON_B',
      },
      archetype: {
        archetype_title: 'CHAOS HYPE-ARCHITECT × LONGSUFFERING COMPILER',
        attachment_pairing: 'PERSON_A (Shiny-Object Sprinter) × PERSON_B (Postgres Guardian)',
        compatibility_note: '99% Co-Dependency · $9.00 Verified ARR',
        unspoken_truth:
          'PERSON_B complains about every midnight pivot yet secretly loves the chaos, while PERSON_A drops wild ideas because PERSON_B is the only builder they trust to make magic real.',
      },
      line_items: [
        {
          qty: '4x',
          item_name: 'MIDNIGHT BUSINESS PIVOT',
          subtext_note: '20 mins after PERSON_B finished the Postgres migration',
          price: '$499.00',
        },
        {
          qty: '112x',
          item_name: '"LINEAR MEETS APPLE" PROMPT',
          subtext_note: 'Zero Figma frames provided, vibes-only spec',
          price: '$199.99',
        },
        {
          qty: '1x',
          item_name: 'UNAUTHORIZED ENV VAR EDIT',
          subtext_note: 'Took down prod at 3:15 AM, reported it casually as a P.S.',
          price: '$502.00',
        },
        {
          qty: '$9.00',
          item_name: 'MOM-FUNDED ARR MILESTONE',
          subtext_note: 'Immediately logged as "early enterprise traction" on X',
          price: '-$9.00',
        },
        {
          qty: '36%',
          item_name: 'CAFFEINE-INDUCED SCOPE CREEP',
          subtext_note: '"Just slap agents on top" between 12 AM and 4 AM',
          price: '$350.00',
        },
        {
          qty: '50/50',
          item_name: 'UNVESTED EQUITY TRAUMA BOND',
          subtext_note: 'Fighting like a divorced couple over a $12/mo hobby',
          price: 'PRICELESS',
        },
      ],
      simp_meter: {
        chaser: 'MUTUAL_CHAOS',
        person_a_score: 88,
        person_b_score: 84,
        verdict:
          'PERSON_A chases shiny Hacker News trends at 2-minute intervals while PERSON_B Stockholm-syndromes through every rewrite.',
      },
      flags: {
        green_flags: [
          'Both actually awake and shipping together at 3:17 AM when prod dies',
          'Mom believes in the $9/mo tier enough to enter a real credit card',
        ],
        red_flags: [
          'CEO has write-access to production Cloudflare environment variables',
          'More total pivots this quarter than paying non-relative customers',
        ],
      },
      subtext_translator: [
        {
          speaker: 'PERSON_A',
          what_they_said: 'quick UI thought — make it Linear meets Apple',
          what_they_meant: 'I scrolled X for 40 minutes instead of talking to users.',
        },
        {
          speaker: 'PERSON_B',
          what_they_said: 'i literally just finished migrating the postgres schema',
          what_they_meant: 'Say the word pivot one more time and I revoke your GitHub org access.',
        },
      ],
      iconic_lore: {
        era_title: 'THE $9 MOM-ARR HYPERGROWTH ERA',
        lore_summary:
          'An unstoppable force of late-night YC FOMO colliding with an immovable object of database migrations. Prod breaks weekly, yet neither of them would survive 48 hours at a normal corporate job.',
        forecast_2027:
          'Either a $4M seed round off a weekend hackathon demo or an argument over domain renewal fees.',
      },
      totals: {
        emotional_subtotal: '$1,541.99',
        delusion_tax: '$10,000,000 (SEED VALUATION)',
        final_verdict: 'REVOKE CEO PROD ACCESS NOW',
        coupon_roast: 'REDEEM FOR 1 PIVOT-FREE WEEKEND (TERMS DO NOT APPLY)',
        share_dare: 'DARE: Post this in #general or send to your co-founder before touching prod tonight.',
      },
    },
  },
  {
    id: 'bro-group-chat',
    buttonLabel: 'Bro Group Chat',
    zhButtonLabel: '游戏死党开黑群',
    emoji: '🎮',
    tagline: '"Hopping on in 5" (sent 2 hours ago) and zero serious life updates',
    zhTagline: '嘴上说“5分钟上号”结果睡了2小时，排位连跪绝不下线的好兄弟',
    displayNames: {
      personA: 'Tyler',
      personB: 'Jay',
    },
    localStats: {
      sourceType: 'paste',
      totalMessages: 6150,
      activeDays: 210,
      dateRangeLabel: 'Jan 2026 – Dec 2026',
      participants: ['Tyler', 'Jay'],
      messageCountByPerson: { PERSON_A: 3120, PERSON_B: 3030 },
      initiatorCountByPerson: { PERSON_A: 95, PERSON_B: 89 },
      medianReplyMinutesByPerson: { PERSON_A: 4, PERSON_B: 6 },
      doubleTextStreaksByPerson: { PERSON_A: 41, PERSON_B: 38 },
      lateNightPercentage: 48,
    },
    sampleTranscript: `[08/21/26, 9:02 PM] PERSON_A: queue?
[08/21/26, 9:03 PM] PERSON_B: hopping on in 5 just grabbing food
[08/21/26, 10:44 PM] PERSON_A: bro did you hunt and butcher the cow yourself
[08/21/26, 10:46 PM] PERSON_B: my bad fell asleep on the couch loading discord rn
[11/19/26, 1:18 AM] PERSON_B: wait didn't you have that big job interview on tuesday
[11/19/26, 1:19 AM] PERSON_A: oh yeah i got hired i start monday
[11/19/26, 1:19 AM] PERSON_B: W. lock in they're rushing B
[12/12/26, 12:30 AM] PERSON_A: last one if we lose we sleep
[12/12/26, 3:12 AM] PERSON_B: we cannot end on a loss run it back`,
    cachedReceipt: {
      store_header: {
        branch_name: 'BRO CODE HARDWARE #2407',
        vibe_diagnosis: 'SHARED SINGLE BRAINCELL CO-OP',
        danger_level: 'ELEVATED',
      },
      participants_detected: {
        person_a_label: 'PERSON_A',
        person_b_label: 'PERSON_B',
      },
      archetype: {
        archetype_title: 'LOW-MAINTENANCE PLATONIC SOULMATES',
        attachment_pairing: 'PERSON_A (Tactical Pinger) × PERSON_B (Couch-Nap Time Traveler)',
        compatibility_note: '100% Loyalty · 0% Emotional Vocabulary',
        unspoken_truth:
          'Neither of you has typed a full paragraph of feelings since 2019, yet queuing until 3:12 AM together is how you check in and make sure the other bro is doing okay.',
      },
      line_items: [
        {
          qty: '83x',
          item_name: '"HOPPING ON IN 5" FICTION',
          subtext_note: 'Standard conversion rate: 5 bro-minutes = 1 hour 42 mins',
          price: '$59.99',
        },
        {
          qty: '1x',
          item_name: 'MAJOR LIFE UPDATE (3 WORDS)',
          subtext_note: 'Announced a whole new career mid-round like patch notes',
          price: '$0.00',
        },
        {
          qty: '48%',
          item_name: '"CANNOT END ON A LOSS" TAX',
          subtext_note: 'Turned a 12:30 AM sign-off into a 3:12 AM ELO donation',
          price: '$240.00',
        },
        {
          qty: '184x',
          item_name: '1-WORD "QUEUE?" BAT SIGNAL',
          subtext_note: 'Zero greetings, zero small talk, pure tactical efficiency',
          price: '$19.99',
        },
        {
          qty: '0x',
          item_name: 'FOLLOW-UP PERSONAL QUESTIONS',
          subtext_note: 'Zero idea what his new salary or job title actually is',
          price: '$0.00',
        },
        {
          qty: '10/10',
          item_name: 'RIDE-OR-DIE LOYALTY WARRANTY',
          subtext_note: 'Will still be queuing together in the nursing home',
          price: 'PRICELESS',
        },
      ],
      simp_meter: {
        chaser: 'MUTUAL_CHAOS',
        person_a_score: 50,
        person_b_score: 50,
        verdict:
          'Dead-even 50/50 split: zero emotional vocabulary, immaculate 5-minute queue responsiveness.',
      },
      flags: {
        green_flags: [
          'Instant unbothered forgiveness after a 102-minute couch nap ghosting',
          'Genuine hype ("W.") delivered in 1.2 seconds without making it mushy',
        ],
        red_flags: [
          'Sleep schedules mutually destroyed by "one more game" sunk-cost fallacy',
          'Could know each other 8 years without knowing middle names or birthdays',
        ],
      },
      subtext_translator: [
        {
          speaker: 'PERSON_B',
          what_they_said: 'hopping on in 5 just grabbing food',
          what_they_meant: 'I have not even stood up from horizontal position yet.',
        },
        {
          speaker: 'PERSON_A',
          what_they_said: 'last one if we lose we sleep',
          what_they_meant: 'See you at 3:30 AM down 140 RR with work in four hours.',
        },
      ],
      iconic_lore: {
        era_title: 'THE "CAN’T END ON A LOSS" SPIRAL',
        lore_summary:
          'Career milestones get six words of airtime while ranked queue logistics command 6,000 messages of precision coordination. Neither knows what the other ate today, yet they trust each other with their lives on site B.',
        forecast_2027:
          'One of them gets engaged and drops it casually in Discord chat while waiting for shaders to compile.',
      },
      totals: {
        emotional_subtotal: '$319.98',
        delusion_tax: '-$140 RR (RANKED DEFICIT)',
        final_verdict: 'CERTIFIED LIFELONG HOMIES',
        coupon_roast: 'VALID FOR 1 GUILT-FREE COUCH NAP EXCUSE',
        share_dare: 'DARE: Drop this in Discord VC text channel next time someone says "hopping on in 5".',
      },
    },
  },
  {
    id: 'work-bestie-tea',
    buttonLabel: 'Work Bestie Tea',
    zhButtonLabel: '上班摸鱼吐槽搭子',
    emoji: '💅',
    tagline: 'Smiling on Zoom while sending 40-message side-chat commentary',
    zhTagline: '视频会上微笑点头，私聊窗口1分钟狂发40条吐槽老板黑话',
    displayNames: {
      personA: 'Maya',
      personB: 'Sora',
    },
    localStats: {
      sourceType: 'paste',
      totalMessages: 7420,
      activeDays: 165,
      dateRangeLabel: 'Apr 2026 – Dec 2026',
      participants: ['Maya', 'Sora'],
      messageCountByPerson: { PERSON_A: 3790, PERSON_B: 3630 },
      initiatorCountByPerson: { PERSON_A: 112, PERSON_B: 108 },
      medianReplyMinutesByPerson: { PERSON_A: 1, PERSON_B: 1 },
      doubleTextStreaksByPerson: { PERSON_A: 88, PERSON_B: 85 },
      lateNightPercentage: 9,
    },
    sampleTranscript: `[10/04/26, 10:03 AM] PERSON_A: DO NOT MAKE ME LAUGH MY CAMERA IS ON
[10/04/26, 10:03 AM] PERSON_B: did he really just say "let's double click on that synergy" with a straight face
[10/04/26, 10:04 AM] PERSON_A: i muted myself so fast i pulled a muscle
[11/14/26, 2:41 PM] PERSON_B: emergency coffee walk in 4 mins?? i have lore
[11/14/26, 2:41 PM] PERSON_A: shoes are already on meet by the elevator
[12/09/26, 4:58 PM] PERSON_A: if either of us ever quits we have to quit on the exact same Friday`,
    cachedReceipt: {
      store_header: {
        branch_name: 'HR HAZARD TEA LOUNGE #0404',
        vibe_diagnosis: 'TELEPATHIC MEETING SURVIVORS',
        danger_level: 'CRITICAL',
      },
      participants_detected: {
        person_a_label: 'PERSON_A',
        person_b_label: 'PERSON_B',
      },
      archetype: {
        archetype_title: 'CORPORATE CO-CONSPIRATORS & EMOTIONAL SUPPORT DUO',
        attachment_pairing: 'PERSON_A (120-WPM Live Narrator) × PERSON_B (Instant Tea Archivist)',
        compatibility_note: '99.8% Shared Brainwave · 0.2s Zoom Poker-Face Margin',
        unspoken_truth:
          'You came for a paycheck and accidentally found the one person keeping you sane between 9 AM and 5 PM; half your job satisfaction is literally just debriefing meetings together.',
      },
      line_items: [
        {
          qty: '310x',
          item_name: 'CAMERA-ON POKER FACE TEST',
          subtext_note: 'Fighting for your life on Zoom after reading 1 DM',
          price: '$88.00',
        },
        {
          qty: '1m',
          item_name: 'SYNCHRONIZED EYE-ROLL PING',
          subtext_note: 'Sub-second latency whenever someone says "circle back"',
          price: '$129.99',
        },
        {
          qty: '64x',
          item_name: '"EMERGENCY COFFEE WALK" LORE',
          subtext_note: 'Code red debriefs requiring immediate exit from floor 4',
          price: '$256.00',
        },
        {
          qty: '100%',
          item_name: 'PERSONAL-PHONE OPSEC DISCIPLINE',
          subtext_note: 'Smart enough never to type the real tea on company Slack',
          price: '$0.00',
        },
        {
          qty: '2x',
          item_name: 'MUTUAL RESIGNATION PACT',
          subtext_note: '"If you leave, take me with you" signed in blood',
          price: '$499.99',
        },
        {
          qty: '11/10',
          item_name: 'PLATONIC SANITY INSURANCE',
          subtext_note: 'Cheaper and faster than corporate wellness webinars',
          price: 'PRICELESS',
        },
      ],
      simp_meter: {
        chaser: 'MUTUAL_CHAOS',
        person_a_score: 97,
        person_b_score: 96,
        verdict:
          '1-minute median reply speed on both sides: elite synchronized gossip bandwidth with zero dropped packets.',
      },
      flags: {
        green_flags: [
          'Unmatched emotional loyalty and instant backup in every meeting',
          'Strict OPSEC keeping top-tier commentary off corporate Wi-Fi',
        ],
        red_flags: [
          'One accidental screen-share away from an legendary exit interview',
          'Productivity drops 74% the second someone texts "wait I have lore"',
        ],
      },
      subtext_translator: [
        {
          speaker: 'PERSON_B',
          what_they_said: 'emergency coffee walk in 4 mins?? i have lore',
          what_they_meant: 'Clear your afternoon, a 45-minute plot twist just dropped.',
        },
        {
          speaker: 'PERSON_A',
          what_they_said: 'DO NOT MAKE ME LAUGH MY CAMERA IS ON',
          what_they_meant: 'Please keep typing, this meeting could have been a two-line email.',
        },
      ],
      iconic_lore: {
        era_title: 'THE ALL-HANDS SIDE-CHANNEL CHRONICLES',
        lore_summary:
          'Outwardly two composed professionals nodding politely on video calls; privately running a Pulitzer-worthy live commentary desk at 110 WPM. Neither of you could survive a single Town Hall if the other took PTO.',
        forecast_2027:
          'Both move to completely different companies yet still hop on a 3 PM debrief call every Wednesday.',
      },
      totals: {
        emotional_subtotal: '$973.98',
        delusion_tax: '-$450.00 (ICED OAT LATTE WRITE-OFF)',
        final_verdict: 'PROTECT THIS WORK BESTIE AT ALL COSTS',
        coupon_roast: 'GOOD FOR 1 FAKE "CONNECTION FROZE" CAMERA-OFF ESCAPE',
        share_dare: 'DARE: Send this to your work bestie on personal DMs right before your next standup.',
      },
    },
  },
  {
    id: 'married-energy',
    buttonLabel: 'Domestic Couple',
    zhButtonLabel: '同居情侣老夫老妻',
    emoji: '🏠',
    tagline: 'Sending 14 reels from the next room & "what do we eat tonight"',
    zhTagline: '坐同一张沙发还要隔空互发14条视频，每天纠结“今晚吃啥→随便”',
    displayNames: {
      personA: 'Sam',
      personB: 'Jules',
    },
    localStats: {
      sourceType: 'paste',
      totalMessages: 11240,
      activeDays: 310,
      dateRangeLabel: 'Feb 2026 – Dec 2026',
      participants: ['Sam', 'Jules'],
      messageCountByPerson: { PERSON_A: 5690, PERSON_B: 5550 },
      initiatorCountByPerson: { PERSON_A: 140, PERSON_B: 136 },
      medianReplyMinutesByPerson: { PERSON_A: 5, PERSON_B: 7 },
      doubleTextStreaksByPerson: { PERSON_A: 64, PERSON_B: 59 },
      lateNightPercentage: 14,
    },
    sampleTranscript: `[11/02/26, 5:42 PM] PERSON_A: what are we thinking for dinner
[11/02/26, 5:44 PM] PERSON_B: honestly down for whatever u want!!
[11/02/26, 5:45 PM] PERSON_A: tacos?
[11/02/26, 5:45 PM] PERSON_B: mmm not tacos
[11/20/26, 9:14 PM] PERSON_B: [link] [link] [link] watch these rn
[11/20/26, 9:15 PM] PERSON_A: babe i am literally sitting 4 feet to your left on the same couch
[11/20/26, 9:15 PM] PERSON_B: yes and you still haven't reacted to the 2nd cat video
[12/08/26, 6:18 PM] PERSON_A: heading Trader Joe's need anything?
[12/08/26, 6:19 PM] PERSON_B: just one sweet little treat (surprise me)`,
    cachedReceipt: {
      store_header: {
        branch_name: 'DOMESTIC SOULS GROCERY #1008',
        vibe_diagnosis: 'COZY CO-OP & DINNER INDECISION',
        danger_level: 'LOW',
      },
      participants_detected: {
        person_a_label: 'PERSON_A',
        person_b_label: 'PERSON_B',
      },
      archetype: {
        archetype_title: 'SECURE HOMEBODIES & SWEET-TREAT ENABLERS',
        attachment_pairing: 'PERSON_A (Chief Snack Procurer) × PERSON_B (Same-Couch Reel DJ)',
        compatibility_note: '98% Comfort Level · 45m Average Dinner Negotiation',
        unspoken_truth:
          'Your chat log looks 60% grocery logistics and 40% cat reels to outsiders, which is actually the rarest flex on the internet: zero games, pure safety, and always remembering the sweet little treat.',
      },
      line_items: [
        {
          qty: '192x',
          item_name: '"DOWN FOR WHATEVER" DINNER TRAP',
          subtext_note: 'Followed immediately by vetoing the first 3 suggestions',
          price: '$64.50',
        },
        {
          qty: '4ft',
          item_name: 'SAME-COUCH REEL DELIVERY',
          subtext_note: 'DMing memes instead of turning heads 30 degrees left',
          price: '$19.99',
        },
        {
          qty: '87x',
          item_name: '"ONE SWEET LITTLE TREAT" TAX',
          subtext_note: 'Mandatory $8 artisanal snack added to every errand run',
          price: '$696.00',
        },
        {
          qty: '310d',
          item_name: '"MADE IT HOME SAFE?" CHECK-IN',
          subtext_note: 'Quietly undefeated consistency across 11,240 messages',
          price: '$0.00',
        },
        {
          qty: '0%',
          item_name: 'MIND GAMES OR REPLY ANXIETY',
          subtext_note: 'Disgustingly healthy nervous-system regulation',
          price: '-$200.00',
        },
        {
          qty: '∞',
          item_name: 'OLD-MARRIED-COUPLE COMFORT',
          subtext_note: 'Already arguing fondly like you share a Costco card',
          price: 'PRICELESS',
        },
      ],
      simp_meter: {
        chaser: 'MUTUAL_CHAOS',
        person_a_score: 92,
        person_b_score: 93,
        verdict:
          'Mutual simping disguised as grocery runs and mandatory reel auditions from four feet away.',
      },
      flags: {
        green_flags: [
          '"Need anything from the store?" fluency is top 1% relationship tier',
          'Zero performative coolness — pure unfiltered comfort on both sides',
        ],
        red_flags: [
          'Combined dinner decision latency exceeds major UN treaty negotiations',
          '"Just one little treat" budget is quietly funding the local bakery',
        ],
      },
      subtext_translator: [
        {
          speaker: 'PERSON_B',
          what_they_said: 'honestly down for whatever u want!!',
          what_they_meant: 'Guess the exact cuisine I am craving in three tries or less.',
        },
        {
          speaker: 'PERSON_A',
          what_they_said: 'heading Trader Joe’s need anything?',
          what_they_meant: 'I am already standing in the frozen dessert aisle holding your favorite.',
        },
      ],
      iconic_lore: {
        era_title: 'THE FOUR-FEET-APART REEL ECONOMY',
        lore_summary:
          'Half logistics hotline, half curated meme museum transmitted across a single living room couch. You took all the exhausting guesswork out of texting and replaced it with snack negotiations.',
        forecast_2027:
          'Still debating dinner at 5:45 PM, except now with an extra pet named after a pasta shape.',
      },
      totals: {
        emotional_subtotal: '$580.49',
        delusion_tax: '$0.00 (ACTUALLY HEALTHY EXEMPTION)',
        final_verdict: 'DISGUSTINGLY WHOLESOME · KEEP',
        coupon_roast: 'REDEEM FOR 1 INSTANT VETO-FREE DINNER PICK TONIGHT',
        share_dare: 'DARE: Text this receipt across the couch and claim your sweet little treat.',
      },
    },
  },
];
