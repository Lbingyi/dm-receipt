import type { LocalStats, ReceiptAnalysis, RoastLensOption } from '../types/receipt';

export const ROAST_LENSES: RoastLensOption[] = [
  {
    id: 'classic',
    label: 'Deadpan Cashier',
    zhLabel: '冷面收银员',
    emoji: '🧾',
    cashierName: 'REG #04 · JADED CLERK',
    zhCashierName: '04号收银台 · 厌世店员',
    tagline: 'Dry CVS receipt humor & itemized emotional damages',
    zhTagline: '超市小票式冷幽默，把字里行间全算成精神损失费',
  },
  {
    id: 'psychic',
    label: 'Attachment Psychic',
    zhLabel: '心理读心大师',
    emoji: '🔮',
    cashierName: 'REG #09 · CO-STAR ORACLE',
    zhCashierName: '09号收银台 · 读心大师',
    tagline: 'Attachment styles, unspoken crushes & nervous-system truth',
    zhTagline: '专扒依恋人格、嘴硬心软与没说出口的潜台词',
  },
  {
    id: 'corporate',
    label: 'HR Audit',
    zhLabel: '大厂 HR 审计',
    emoji: '💼',
    cashierName: 'REG #02 · PEOPLE OPS',
    zhCashierName: '02号收银台 · 大厂HR',
    tagline: 'Treats your chat like a Q4 KPI review & PIP warning',
    zhTagline: '把聊天当 Q4 绩效考核，秒回算 SLA、鸽人开除警告',
  },
  {
    id: 'bestie',
    label: 'Unfiltered Bestie',
    zhLabel: '毒舌损友锐评',
    emoji: '💅',
    cashierName: 'REG #07 · GROUPCHAT INTERVENTION',
    zhCashierName: '07号收银台 · 毒舌损友',
    tagline: 'Clocks every excuse while secretly rooting for you',
    zhTagline: '像最懂你们的损友：一边拆穿借口，一边看破羁绊',
  },
  {
    id: 'plain',
    label: 'Plain Deadpan',
    zhLabel: '冷淡大白话',
    emoji: '🧊',
    cashierName: 'REG #00 · PLAIN TALK',
    zhCashierName: '00号收银台 · 冷淡白话',
    tagline: 'Zero slang, ultra-flat everyday truths',
    zhTagline: '零网络词零感叹号，面无表情用大白话扎心',
  },
  {
    id: 'brutal',
    label: 'Brutal Mode',
    zhLabel: '火力全开毒舌',
    emoji: '🔥',
    cashierName: 'REG #666 · NO MERCY',
    zhCashierName: '666号收银台 · 火力全开',
    tagline: 'Zero sugarcoating, maximum emotional damage',
    zhTagline: '零情面火力全开，刀刀扎进肺管子',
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
  zhDisplayNames: {
    personA: string;
    personB: string;
  };
  localStats: LocalStats;
  sampleTranscript: string;
  cachedReceipt: ReceiptAnalysis;
  zhCachedReceipt: ReceiptAnalysis;
}

export const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: '3am-situationship',
    buttonLabel: '3AM Situationship',
    zhButtonLabel: '凌晨2点暧昧拉扯',
    emoji: '🚩',
    tagline: '7 months of "we’re just vibing" and 4-hour reply gaps',
    zhTagline: '白天失踪像掉海里，凌晨两点准时闪现发“睡了吗”',
    displayNames: {
      personA: 'Chloe',
      personB: 'Marcus',
    },
    zhDisplayNames: {
      personA: '小鹿',
      personB: '陈某',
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
    zhCachedReceipt: {
      store_header: {
        branch_name: '深夜海王水产急诊部 #0234',
        vibe_diagnosis: '无名分恋爱实习 · 第七个月续费单',
        danger_level: 'BIOHAZARD',
      },
      participants_detected: {
        person_a_label: 'PERSON_A',
        person_b_label: 'PERSON_B',
      },
      archetype: {
        archetype_title: '秒回显微镜女孩 × 凌晨两点诈尸选手',
        attachment_pairing: 'PERSON_A (连标点符号都要复盘) × PERSON_B (只谈感觉不给名分)',
        compatibility_note: '94% 半夜宿命拉扯 · 6% 白天能找着活人',
        unspoken_truth:
          'PERSON_A 嘴硬说“顺其自然”是怕多问一句就把人吓跑；PERSON_B 凌晨两点半突然提那件落下的卫衣，是因为发现你不主动找他之后真坐不住了。',
      },
      line_items: [
        {
          qty: '94杯',
          item_name: '三连发后秒补“没事哈哈”特饮',
          subtext_note: '大胆提问90秒未获回复，火速自己找台阶撤退',
          price: '¥149.90',
        },
        {
          qty: '247分',
          item_name: '“今天工作巨忙”标准时差盲盒',
          subtext_note: '你回消息像开了自动挂，他回消息像隔海寄信鸽',
          price: '¥89.50',
        },
        {
          qty: '41%',
          item_name: '凌晨01:42“睡了吗”夜间闹钟',
          subtext_note: '太阳不下山绝不喘气，一过半夜准时仰卧起坐',
          price: '¥420.00',
        },
        {
          qty: '1件',
          item_name: '扣押七个月未归还的人质卫衣',
          subtext_note: '口头声明“现阶段不想谈恋爱”，衣服倒是死活不退',
          price: '¥0.00',
        },
        {
          qty: '68条',
          item_name: '硬甩抖音搞笑视频破冰套餐',
          subtext_note: '一个人苦苦扛起了整个对话框 83% 的活跃度 KPI',
          price: '¥299.00',
        },
        {
          qty: '4个群',
          item_name: '表面回笑脸·背地闺蜜团审判席',
          subtext_note: '对话框敲下“我懂 :)”，反手截屏发群里逐帧破案',
          price: '无价',
        },
      ],
      simp_meter: {
        chaser: 'PERSON_A',
        person_a_score: 96,
        person_b_score: 11,
        verdict: 'PERSON_A 盯锁屏像盯股票大盘，PERSON_B 回微信像逢年过节才抽空批奏折。',
      },
      flags: {
        green_flags: [
          '对着隔了四小时才回的一句“哈哈”还能丝滑接上话',
          '至少目前还没出现写小作文被回一个“大拇指”表情',
        ],
        red_flags: [
          '全网最铁的深夜网友，一到白天立刻互不认识',
          '嘴上答应不贴标签，脑子里连以后养什么猫都选好了',
        ],
      },
      subtext_translator: [
        {
          speaker: 'PERSON_B',
          what_they_said: '我很喜欢现在这种氛围，不想太快被关系束缚',
          what_they_meant: '我想白嫖对象的全套情绪价值，但不想交转正押金。',
        },
        {
          speaker: 'PERSON_A',
          what_they_said: '我也觉得顺其自然挺好的呀 :)',
          what_they_meant: '我那四个好闺蜜已经连你星座带大名一起骂八百遍了。',
        },
      ],
      iconic_lore: {
        era_title: '《那件被扣作人质的连帽卫衣》',
        lore_summary:
          '一个下午两点连发三条视频试探动静，一个凌晨两点半凭空闪现问睡没睡。谁也不肯先捅破窗户纸，全靠一件卫衣把这段拉扯续到了年底。',
        forecast_2027:
          '跨年夜零点大概率会收到一条“手滑发错了”的试探消息，然后继续仰卧起坐四个月。',
      },
      totals: {
        emotional_subtotal: '¥958.40',
        delusion_tax: '脑补转正利息 +¥383.40',
        final_verdict: '赎回那件卫衣，当场销户',
        coupon_roast: '凭此小票下次追问“我们算什么关系”可兑换防冷场台阶一个',
        share_dare: '挑战：不打一个字直接把这张小票甩给他，谁先回“哈哈哈”谁心虚！',
      },
    },
  },
  {
    id: 'cofounder-crashout',
    buttonLabel: 'Co-Founder Crashout',
    zhButtonLabel: '深夜改需求草台班子',
    emoji: '🔥',
    tagline: '4 pivots, $12 MRR, and arguing over button border-radius at 3 AM',
    zhTagline: '总营收全靠亲妈充了9块钱，凌晨3点还在改需求把服务器搞崩',
    displayNames: {
      personA: 'Liam (CEO)',
      personB: 'Dev (CTO)',
    },
    zhDisplayNames: {
      personA: '点子王老李',
      personB: '写代码小周',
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
    zhCachedReceipt: {
      store_header: {
        branch_name: '五彩斑斓的黑数码城 #502',
        vibe_diagnosis: '月入九块钱 · 吵出上市集团分家气势',
        danger_level: 'CRITICAL',
      },
      participants_detected: {
        person_a_label: 'PERSON_A',
        person_b_label: 'PERSON_B',
      },
      archetype: {
        archetype_title: '凌晨两点刷风口点子王 × 含泪删库重写工具人',
        attachment_pairing: 'PERSON_A (每天想做一个新APP) × PERSON_B (半夜爬起来修502报错)',
        compatibility_note: '99% 相爱相杀孽缘 · 亲妈赞助 ¥9.00 总流水',
        unspoken_truth:
          'PERSON_B 每次都威胁“再改需求我就退群”，但每次还是默默把代码敲完了；因为 PERSON_A 心里门儿清，全天下只有这个冤种搭档能把他的吹牛落地。',
      },
      line_items: [
        {
          qty: '4套',
          item_name: '“推翻重做_打死不改版_v9”压缩包',
          subtext_note: '距离程序员刚把旧数据库搬完仅仅过去了20分钟',
          price: '¥499.00',
        },
        {
          qty: '112条',
          item_name: '“想要苹果那种高级极简感”嘴炮卡',
          subtext_note: '一页草图都没画，全靠半夜发语音比划玄学审美',
          price: '¥199.90',
        },
        {
          qty: '1起',
          item_name: '凌晨03:15手欠乱改后台炸服事故',
          subtext_note: '亲手把网站改出502白屏，还在群里装无辜问咋挂了',
          price: '¥502.00',
        },
        {
          qty: '¥9.00',
          item_name: '亲妈微信扫码首单充值纪念锦旗',
          subtext_note: '一分钟后被截图发朋友圈吹成“早期付费用户爆发”',
          price: '-¥9.00',
        },
        {
          qty: '36罐',
          item_name: '“原代码别动套个AI就行”冰红牛特调',
          subtext_note: '刷了半小时短视频突然发作的深夜技术盲目自信',
          price: '¥350.00',
        },
        {
          qty: '五五分',
          item_name: '尚未兑现的百亿敲钟大饼卖身契',
          subtext_note: '守着九块钱总营收的摊子，开会像在商量纳斯达克致辞',
          price: '无价',
        },
      ],
      simp_meter: {
        chaser: 'MUTUAL_CHAOS',
        person_a_score: 88,
        person_b_score: 84,
        verdict: '一个每隔两分钟甩来一个新风口链接，一个一边叹气一边通宵填坑。',
      },
      flags: {
        green_flags: [
          '凌晨三点网站挂掉的时候，两个人真的都在电脑前秒回救火',
          '亲妈对项目相当认可，真舍得掏真金白银付那 9 块钱',
        ],
        red_flags: [
          '不懂代码的人手里居然还捏着正式服的环境变量密码',
          '这季度换赛道的次数比真实注册用户的总人数还多',
        ],
      },
      subtext_translator: [
        {
          speaker: 'PERSON_A',
          what_they_said: '在吗？我刚突然有个小想法，把首页改得更苹果风一点',
          what_they_meant: '我刚躺床上刷了40分钟别人融资的帖子，现在焦虑得睡不着。',
        },
        {
          speaker: 'PERSON_B',
          what_they_said: '大哥我20分钟前才刚把整个数据库迁完',
          what_they_meant: '你今晚敢再提一句改需求，我现在就把你踢出代码仓库。',
        },
      ],
      iconic_lore: {
        era_title: '《靠亲妈九块钱撑起的商业帝国》',
        lore_summary:
          '一边是永不停歇的深夜新点子制造机，一边是雷打不动的服务器守夜人。虽然线上每周都要崩一回，但把这俩人扔回正经大厂坐班肯定两天就憋疯。',
        forecast_2027:
          '要么靠一个周末乱改出来的Demo真拿到了投资，要么明年还在为99块域名续费猜拳。',
      },
      totals: {
        emotional_subtotal: '¥1,541.90',
        delusion_tax: '脑补上市估值溢价 ¥10,000,000',
        final_verdict: '立刻没收点子王后台密码',
        coupon_roast: '凭此小票可兑换“周末48小时禁止提新想法”封嘴贴一张',
        share_dare: '挑战：今晚改代码前先把这张小票甩进群里，看谁先撤回消息！',
      },
    },
  },
  {
    id: 'bro-group-chat',
    buttonLabel: 'Bro Group Chat',
    zhButtonLabel: '瓦搭子与开黑固玩',
    emoji: '🎮',
    tagline: '"Hopping on in 5" (sent 2 hours ago) and zero serious life updates',
    zhTagline: '平时三天不聊一句废话，一发“瓦？/ 火影？”三秒内必回“1”',
    displayNames: {
      personA: 'Tyler',
      personB: 'Jay',
    },
    zhDisplayNames: {
      personA: '瓦搭子阿哲',
      personB: '发枪怨种杰哥',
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
    zhCachedReceipt: {
      store_header: {
        branch_name: '莲花古城坐牢网咖 #2407',
        vibe_diagnosis: '十一点说最后一把 · 凌晨四点还在掉分',
        danger_level: 'ELEVATED',
      },
      participants_detected: {
        person_a_label: 'PERSON_A',
        person_b_label: 'PERSON_B',
      },
      archetype: {
        archetype_title: '秒锁决斗位莽夫 × 沙发睡死鸽王兼发枪工具人',
        attachment_pairing: 'PERSON_A (到点准时发单字暗号) × PERSON_B (嘴上5分钟实则两小时)',
        compatibility_note: '100% 过命开黑交情 · 今晚净亏 -140 RR',
        unspoken_truth:
          '每次连跪完嘴上发誓“再跟你双排我是狗”，但只要微信弹出一句“瓦？”和“1”，开电脑的速度比谁都快。掉的分是假的，深夜麦里一起怪服务器丢包的快乐是真的。',
      },
      line_items: [
        {
          qty: '184次',
          item_name: '单字“瓦？”配数字“1”号特饮',
          subtext_note: '全年聊天记录像摩斯密码，多打一个标点符号都算输',
          price: '¥1.00',
        },
        {
          qty: '83张',
          item_name: '“拿个外卖5分钟上号”鸽王赠券',
          subtext_note: '国际标准换算：好兄弟嘴里的5分钟 = 沙发睡死1小时42分',
          price: '¥59.90',
        },
        {
          qty: '47把',
          item_name: '“赢一把就去睡”凌晨四点通宵套餐',
          subtext_note: '绝不带着一页红战绩上床，成功护送彼此看到窗外太阳',
          price: '¥240.00',
        },
        {
          qty: '16把',
          item_name: 'ECO局强起狂徒慈善赞助盲盒',
          subtext_note: '“哥发把枪这把必C”，然后开局3秒在对面脸上掉枪',
          price: '¥2,900.00',
        },
        {
          qty: '6个字',
          item_name: '找到新工作Offer游戏补丁式通报',
          subtext_note: '人生大事只占半秒：“哦对周一入职，快封烟他们进B了”',
          price: '¥0.00',
        },
        {
          qty: '终身',
          item_name: '残局马枪绝不压力免死金牌',
          subtext_note: '四个人看着你人体描边，只有他在麦里硬夸“好枪不亏”',
          price: '无价',
        },
      ],
      simp_meter: {
        chaser: 'MUTUAL_CHAOS',
        person_a_score: 95,
        person_b_score: 94,
        verdict: '双向奔赴的掉分永动机：平时装死不聊闲天，一喊上号随叫随到绝不含糊。',
      },
      flags: {
        green_flags: [
          '自己经济崩了拿把小手枪，只要你开口还是给你买满配步枪',
          '在沙发睡着鸽了快两小时，上线一句“我的”就一秒翻篇绝不记仇',
        ],
        red_flags: [
          '对“五分钟上号”和“最后一把”两个词存在严重时间认知障碍',
          '认识好几年了，至今不知道他新公司叫啥、具体哪天过生日',
        ],
      },
      subtext_translator: [
        {
          speaker: 'PERSON_B',
          what_they_said: '等我5分钟，去拿个吃的马上来',
          what_they_meant: '我现在还横躺在床上刷短视频，连袜子都没穿。',
        },
        {
          speaker: 'PERSON_A',
          what_they_said: '最后一把，这把再输真去睡了',
          what_they_meant: '今晚不赢一把回来谁也别想关电脑，凌晨四点见。',
        },
      ],
      iconic_lore: {
        era_title: '《不能带着败绩入睡的凌晨四点》',
        lore_summary:
          '升职跳槽的人生大事只配占六个字，怎么守B点能聊六千条。虽然不知道对方今天晚饭吃了啥，但在游戏里永远敢把后背交给对方。',
        forecast_2027:
          '以后哪天其中一个人结婚领证了，大概率也是在等游戏加载读条时随口提一嘴。',
      },
      totals: {
        emotional_subtotal: '¥3,200.90',
        delusion_tax: '红温连跪折损 -140 RR',
        final_verdict: '生死与共最佳掉分固玩',
        coupon_roast: '凭此小票下次ECO局可强行白嫖对方皮肤狂徒一把（不包活过8秒）',
        share_dare: '挑战：不说话直接把这张小票甩给你的游戏搭子，看他几秒回你一个“1”！',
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
    zhDisplayNames: {
      personA: '圆圆',
      personB: '可可',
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
    zhCachedReceipt: {
      store_header: {
        branch_name: '四楼茶水间地下情报局 #0404',
        vibe_diagnosis: '大会镜头前微笑点头 · 私聊框里火力全开',
        danger_level: 'CRITICAL',
      },
      participants_detected: {
        person_a_label: 'PERSON_A',
        person_b_label: 'PERSON_B',
      },
      archetype: {
        archetype_title: '会议实时弹幕嘴替 × 全公司一线吃瓜雷达',
        attachment_pairing: 'PERSON_A (一边憋笑一边秒静音) × PERSON_B (手速120播报大瓜)',
        compatibility_note: '99.8% 同步翻白眼 · 0.2秒表情管理极限',
        unspoken_truth:
          '原本只是为了挣份窝囊费来上个班，结果意外捡到了每天9点到6点唯一能保住你精神正常的救命搭子；这班还没辞，一半为了房租，一半为了跟她买瑞幸吐槽。',
      },
      line_items: [
        {
          qty: '310次',
          item_name: '开摄像头憋笑面部防崩套餐',
          subtext_note: '领导在台上画大饼，低头瞄一眼她发的微信差点当场破功',
          price: '¥88.00',
        },
        {
          qty: '0.5秒',
          item_name: '听到职场黑话同步震动感应器',
          subtext_note: '只要有人说出“抓手赋能闭环”，你俩小窗必定同时亮起',
          price: '¥129.90',
        },
        {
          qty: '64张',
          item_name: '“下楼买瑞幸我有惊天大瓜”召集令',
          subtext_note: '最高级别红色暗号，人还没站起来鞋带已经系好了',
          price: '¥256.00',
        },
        {
          qty: '100%',
          item_name: '切回手机5G流量私聊反侦察卡',
          subtext_note: '真话绝不发公司软件、绝不连公司Wi-Fi，严谨堪比谍战片',
          price: '¥0.00',
        },
        {
          qty: '1份',
          item_name: '“你敢离职必须带我走”生死状',
          subtext_note: '约好谁也别把谁单独留在这家公司受苦，要走同一天走',
          price: '¥499.90',
        },
        {
          qty: '无限杯',
          item_name: '工作日防疯冰美式续命吊瓶',
          subtext_note: '比公司搞的所有破冰团建和下午茶都管用一万倍',
          price: '无价',
        },
      ],
      simp_meter: {
        chaser: 'MUTUAL_CHAOS',
        person_a_score: 97,
        person_b_score: 96,
        verdict: '上班时间双向秒回，全公司响应速度最快的专线就是你俩的私聊小窗。',
      },
      flags: {
        green_flags: [
          '大群里发汇报永远第一个给你捧场接话防冷场',
          '保密意识极强，吐槽八百回也没留过一次投屏事故',
        ],
        red_flags: [
          '但凡哪天共享屏幕忘了关微信弹窗，俩人当天就得一起打包走人',
          '只要下午两点收到一句“等下跟你说个事”，一下午基本无心干活',
        ],
      },
      subtext_translator: [
        {
          speaker: 'PERSON_B',
          what_they_said: '4分钟后电梯口见买咖啡吗？我有新瓜',
          what_they_meant: '快把手头PPT停一下，刚爆出了一个够聊45分钟的离谱大戏！',
        },
        {
          speaker: 'PERSON_A',
          what_they_said: '求你别发了，我摄像头开着呢嘴角压不住了',
          what_they_meant: '千万别停继续骂，这个破会本来发两行字就能解决的！',
        },
      ],
      iconic_lore: {
        era_title: '《大群安静如鸡，小窗敲出火星》',
        lore_summary:
          '工作群里是两个只会回“收到、好的”的得体打工人，私聊框里是两台火力全开的实时吐槽机。只要其中一个人请假一天，另一个人上班就像度日如年。',
        forecast_2027:
          '就算以后跳槽去了完全不同的两家公司，每周三下午三点还是会准时连线互骂新老板。',
      },
      totals: {
        emotional_subtotal: '¥973.80',
        delusion_tax: '冰美式精神工伤补贴 -¥450.00',
        final_verdict: '国家一级上班救命搭子',
        coupon_roast: '凭此小票下次无聊大会可借口“网络卡了”关摄像头摸鱼十分钟',
        share_dare: '挑战：趁下个会开始前，切手机流量把这张单子偷偷发给你的摸鱼搭子！',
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
    zhDisplayNames: {
      personA: '阿满',
      personB: '小橘',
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
    zhCachedReceipt: {
      store_header: {
        branch_name: '世纪难题晚饭吃啥研究所 #1008',
        vibe_diagnosis: '同坐一张沙发隔空发视频 · 每天纠结吃什么',
        danger_level: 'LOW',
      },
      participants_detected: {
        person_a_label: 'PERSON_A',
        person_b_label: 'PERSON_B',
      },
      archetype: {
        archetype_title: '下班顺路投喂饲养员 × 沙发一米外刷视频DJ',
        attachment_pairing: 'PERSON_A (路过超市必问吃啥) × PERSON_B (伸腿能踢到也要发微信)',
        compatibility_note: '98% 零防备松弛感 · 45分钟点外卖拉锯战',
        unspoken_truth:
          '外人翻你们聊天记录，一半是取快递买酱油，一半是搞笑小猫视频和表情包。但这恰恰是最顶级的浪漫——不用试探不用装，知道下班永远有人顺手给你带口甜的。',
      },
      line_items: [
        {
          qty: '192盒',
          item_name: '“随便吃啥→不吃这个”套娃盲盒',
          subtext_note: '嘴上说着啥都行，然后一秒否决掉对方提的前三个菜名',
          price: '¥64.50',
        },
        {
          qty: '14条',
          item_name: '同坐一张沙发隔空发抖音懒人包',
          subtext_note: '明明坐得伸腿就能踢到，宁可狂甩链接也懒得转头看一眼',
          price: '¥19.90',
        },
        {
          qty: '87袋',
          item_name: '下楼买酱油顺带小蛋糕投喂礼',
          subtext_note: '每次说“就买一小口解馋”，回来手里拎满两袋子零食',
          price: '¥696.00',
        },
        {
          qty: '99%',
          item_name: '白毛猫猫头表情包万能糊弄特饮',
          subtext_note: '一到谁去洗碗拿外卖的环节，就开始连发三张猫猫打滚',
          price: '¥9.90',
        },
        {
          qty: '310天',
          item_name: '“到家了吗”全勤零内耗打卡本',
          subtext_note: '一万多条日常废话里，藏着不用动脑子猜忌的满级踏实',
          price: '-¥200.00',
        },
        {
          qty: '永久',
          item_name: '提前三十年退休养老院体验卡',
          subtext_note: '二十多岁的年纪，已经过上了老头老太拌嘴买菜的舒坦日子',
          price: '无价',
        },
      ],
      simp_meter: {
        chaser: 'MUTUAL_CHAOS',
        person_a_score: 92,
        person_b_score: 93,
        verdict: '一个负责下班顺路买好吃的，一个负责隔着一米催对方快给第二条小猫视频点赞。',
      },
      flags: {
        green_flags: [
          '每次进便利店前必发一句“想吃点啥”，含金量胜过一切甜言蜜语',
          '在彼此面前完全不用端着，怎么舒服怎么来的松弛感',
        ],
        red_flags: [
          '每天商量晚饭吃什么的时间，比真正吃饭的时间还要长',
          '“顺便买个小甜点”的账单加起来已经够盘下半家蛋糕店了',
        ],
      },
      subtext_translator: [
        {
          speaker: 'PERSON_B',
          what_they_said: '今晚吃啥我都行，看你想吃什么呀',
          what_they_meant: '给你三次机会，精准猜中我现在肚子里偷偷馋的那家店。',
        },
        {
          speaker: 'PERSON_A',
          what_they_said: '刚路过超市门口，家里缺啥要带的吗',
          what_they_meant: '其实我已经站在冰柜前面，把你最爱吃的那个拿在手里了。',
        },
      ],
      iconic_lore: {
        era_title: '《相距一米二的搞笑视频专线》',
        lore_summary:
          '聊天框一半当家庭采购备忘录，一半当搞笑视频收藏夹。把所有累人的欲擒故纵全扔掉以后，剩下的全是热腾腾的零食和烟火气。',
        forecast_2027:
          '2027年傍晚五点半依然在纠结吃啥，只不过沙发中间多了一只拿食物起名的小肥猫。',
      },
      totals: {
        emotional_subtotal: '¥590.30',
        delusion_tax: '零内耗健康豁免 ¥0.00',
        final_verdict: '顶级饭搭子兼终身饲养员',
        coupon_roast: '凭此小票今晚点外卖拥有一票决定权（对方不准说“不太想吃这个”）',
        share_dare: '挑战：不用抬头，现在就隔着沙发把这张小票甩到对方手机上讨零食！',
      },
    },
  },
];
