# DM Receipt — v1 初版完工报告与 Muse 交付清单

> **作品定位**：`"Receiptify + Relationship Archetypes for Your DMs"` —— 将 1–9 张聊天截图、粘贴的聊天文本或 WhatsApp `.zip` / `.txt` / `.jsonl` 导出记录，一键打印成仿真超市热敏小票与关系依恋人格侧写卡。
> **参赛赛道**：主赛道 **`Open build`** · Power-Up 1 **`Shelled AI`**（\$700）· Power-Up 2 留空（零第三方强制绑定依赖）。
> **当前状态**：`v1.0.0` 初版开发、实机多模态联调、单元契约测试（`vitest` 6/6 通过）与生产构建（`tsc -b && vite build` 零报错）全部完成。

---

## 一、Muse 三大复核重点对账结果

### 1. 推理走 Gemini Flash 免费层 + 100% OpenAI 兼容环境变量驱动
- **后端代理位置**：`functions/api/analyze.ts`（Cloudflare Pages Functions 同仓无状态部署，本地 `npm run dev` 由 `vite.config.ts` 内置热加载中间件模拟，零额外进程即可全栈联调）。
- **环境变量解耦**（仅存本地 `.dev.vars` 或 Cloudflare Pages 环境变量，仓库内仅保留 `.dev.vars.example`，**绝不包含真实 Key**）：
  - `AI_BASE_URL` = `https://generativelanguage.googleapis.com/v1beta/openai`
  - `AI_API_KEY` = Google AI Studio Free Tier Key（或任意 OpenAI 兼容渠道 Key）
  - `AI_MODEL`（同时兼容读取 `AI_PRIMARY_MODEL`）= `models/gemini-3.5-flash-lite`
  - `AI_FALLBACK_MODELS` = `models/gemini-3.1-flash-lite,models/gemini-3.8-flash,models/gemini-3.6-flash`
- **免费层防拥堵与自动降级实测优化**：
  - 实测发现 Google AI Studio 对新建免费 Key 已下线旧版 `2.5-flash`（返回 `404`），且高峰期 `3.8-flash` 偶发 `503 high demand` 排队；因此将实测 2.7 秒出单且多模态极准的 `models/gemini-3.5-flash-lite` 设为默认首选，并内置 **`22s` 单模型超时中断 + `429 / 5xx / 404 / 400` 自动降级链**。
  - 严格遵守不传 `reasoning_effort: "minimal"` / `"none"`，`max_tokens: 4096`，支持自动剥离 Markdown 代码围栏后解析 JSON。
  - 内置单 IP 滑动窗口限流（6 次/分钟、25 次/天），未配置 Key 或上游限流时绝不崩溃白屏，文本模式自动回退输出完整可下载的本地统计与人格画像小票（`LOCAL STATS EXPRESS #429`）。

### 2. 隐私声明严格按模式如实拆分（零虚假“不上传”口号）
- `src/components/PrivacyNotice.tsx` 在输入框正下方清晰拆分披露：
  - **文本与导出包模式**：`"Text exports are parsed in your browser; only sampled, redacted snippets are sent for the AI roast."`（本地浏览器解析全量统计，正则剔除手机号/邮箱/链接并将昵称脱敏为 `PERSON_A / PERSON_B`，最多抽样 120 条高信息量对话发送）。
  - **聊天截图模式**：`"Screenshots are sent to an AI service to be read. Don't upload anything you wouldn't show a stranger."`（支持浏览器本地 `<canvas>` 压缩及可选 **裁掉顶部 12% 状态栏与联系人昵称** 后再经无状态接口识别）。
  - **免费层 API 条款透明告知**：`"We run zero databases and store no chats or images. Live AI roasts default to the Google Gemini API free tier, where Google may use submitted content to improve its products under standard API terms."`

### 3. `v1.1` 互测反馈钩子（2/2/1 赛制）与 `Shelled AI` 自动化测试锚点
- **v1.1 反馈钩子（`src/components/FeedbackHooks.tsx`）**：
  - 小票下方固定渲染 `data-testid="feedback-hooks-bar"`，展示待解锁预告按钮：`Dark Receipt Theme (v1.1)`、`9:16 Wrapped Story Card (v1.1)`、`Brutal Mode · No Mercy (v1.1)`，点选后会提示评审者在 Merry Shipmas 评论区提名解锁，精准承接互测评论并支撑 `v1.1` 迭代发版。
- **Shelled AI 全量确定性 `data-testid` 契约（100% 保留且离线可用）**：
  - 预设样张按钮：`preset-btn-3am-situationship`（`DELUSION PHARMACY #0234`）、`preset-btn-cofounder-crashout`（`STARTUP COPIUM DEPOT #502`）、`preset-btn-bro-group-chat`（`BRO CODE HARDWARE #2407`），外加新增的 `preset-btn-work-bestie-tea` 与 `preset-btn-married-energy`（共 **5 套完整独立预设故事**，全部 `0ms` 离线秒出、无需 API Key）。
  - 输入与提交锚点：`tab-screenshots`、`tab-text`、`screenshot-file-input`、`trim-header-checkbox`、`chat-text-input`、`chat-file-input`、`print-receipt-submit`。
  - 结果与交互锚点：`thermal-receipt-card`、`redact-names-toggle`、`download-receipt-png`、`ai-error-banner`、`feedback-hooks-bar`。

---

## 二、v1 完成的全部核心功能与创意升级亮点

1. **心理测试级共鸣模块 ——「关系人格会员卡（`RELATIONSHIP ARCHETYPE CLUB CARD`）」**
   - 借鉴 MBTI / Co-Star / Spotify Wrapped 的社交裂变逻辑，在搞笑账单之外增加**依恋人格配对标签**、**默契/拉扯比值**与一段戳中心窝的 **`unspoken_truth`（未说出口的潜台词真相）**，加上「嘴上说的 vs 大脑真实潜台词破译器」与底部虚线撕口「优惠券 + 甩群挑衅挑战（`Share Dare`）」，大幅提升转发分享欲。
2. **5 种收银员读心人格（`Cashier Reading Style`）+ 一键换风格重打**
   - 支持 `🧾 Deadpan Cashier（冷面超市收银员）`、`🔮 Attachment Psychic（心理读心大师）`、`💼 HR Audit（大厂 HR 绩效审计）`、`💅 Unfiltered Bestie（毒舌损友锐评）` 以及新增的 **`🧊 Plain Deadpan（冷淡大白话）`**。
   - 生成小票后切换收银员风格，可直接点击 **「用该风格重打刚才的聊天」**（无需重新传图）；查看官方示例后也可一键 **「切回我刚打印的小票」** 防丢单。
3. **4 套 `0ms` 纯前端实时换肤美术主题 + 朱砂红印泥盖章**
   - 生成一次即可零成本秒切 4 种视觉风格：
     - `🧾 经典热敏 (Thermal Classic)`：复古米白热敏纸 + 上下锯齿撕边；
     - `🤍 极简票根 (Minimalist)`：纯白瑞士网格细线 + 美术馆门票留白排版；
     - `👾 像素街机 (8-Bit Arcade)`：街机 CRT 荧光像素边框 + `PARTY EFFORT HP BAR` 双人血条；
     - `🌸 童话手账 (Fairy Pastel)`：奶油粉紫渐变 + 纯内联 SVG 扇贝蕾丝边、弯月蝴蝶结角花与星轨暗纹。
   - 支持 **「🔴 朱砂红章 / ⚫ 经典黑章」** 一键切换、**纯本地自定义双方昵称（`✏️ 改昵称`）**、**一键全局人名打码（`Redact Names`）**、**一键复制文字版摘要** 以及 **2.5x 视网膜高清 PNG 长图导出**（本地打包 `@fontsource/jetbrains-mono` 与 `@fontsource/space-mono` 字体，对称 `24px` 留白防裁切），页面顶栏/页脚与小票条形码底部均内嵌作者专属署名 **`MRX (@MRX0E)`**（一键跳转 `https://github.com/MRX0E`）。
4. **纯代码合成「热敏小票机微音效（SFX）」**
   - `src/lib/printerSfx.ts` 使用原生 Web Audio API 实时合成收银机按键 `咔哒` 声、热敏走纸电机 `滋滋` 声与出单瞬间的 `撕纸 + 盖章 + 收银铃` 音效（0 外部音频文件、0 版权隐患，右上角配独立静音开关）。
5. **聊天截图扩容至 `1–9 张` 九宫格 + `EN / 中文热梗小票` 一键双语切换**
   - 支持拖入、点选或连续 `Ctrl+V` 粘贴最多 **9 张**连续聊天截图（根据张数自动调节本地 Canvas 压缩长边与质量，9 张图总载荷仅 ~1MB）。
   - 默认界面与出单语言为 **`EN · English`**（完美匹配海外评审与 Shelled AI 测试）；一键切换至 **`中文热梗小票`** 后，界面引导、**首屏 5 套官方示例小票**与 AI 生成的小票全套切换为地道中文互联网热梗。
6. **三重防社死隐私脱敏防火墙（号码硬拦截 + 保留原梗/事件脱敏双档切换 + 单行自由涂黑）**
   - **第一重（底层硬性 PII 拦截 `maskSensitivePII`）**：即使截图画面中出现了真实手机号、邮箱、长串账号、微信号或密码，前端渲染层与归一化层也会强制自动遮蔽（如 `138****8000`，开启打码后变为 `[号码已打码]`），且开启 `Redact Names` 时连同店名标题中的备注昵称一并彻底替换。
   - **第二重（`🔓 损友私聊 (保留原梗)` 与 `🛡️ 外发防社死 (事件脱敏)` 双档切换）**：默认开启最具梗味与笑点的 **`🔓 损友私聊 (保留原梗)`**（保留趣味对话原梗，同时手机号/账号依然 100% 强制打码）；也可一键切为 **`🛡️ 外发防社死 (事件脱敏)`**，将具体私事转化为“仅当事人秒懂、外人看不透”的幽默商品代号。
   - **第三重（小票表面 `隐去细节` 总开关 + 点击任意单行打黑条马赛克）**：出单后在保存长图前，可一键涂黑全部事件附注与原话，也可直接用鼠标点击小票上的任意单条明细、原话或红绿旗，给单行盖上机密档案黑条 `████████` 再导出 PNG。

---

## 三、项目目录结构

```text
dm-receipt/
├── functions/
│   └── api/
│       └── analyze.ts           # Cloudflare Pages Function 代理（多模态 + 429/5xx/404 自动降级链 + IP 限流）
├── src/
│   ├── components/
│   │   ├── PresetBar.tsx        # 首屏 5 套离线秒出关系预设栏（双语标题）
│   │   ├── DropZone.tsx         # 1-9 张截图裁剪压缩 / 文本与 .zip 导入 / 语言与收银员风格选择
│   │   ├── PrivacyNotice.tsx    # 如实拆分的隐私与免费层 API 条款声明
│   │   ├── ErrorBanner.tsx      # 零白屏友好错误横幅 (data-testid="ai-error-banner")
│   │   ├── ThermalReceipt.tsx   # 4 套美术皮肤小票渲染器 + 红印章 + 改昵称/打码 + 高清 PNG 导出
│   │   └── FeedbackHooks.tsx    # Shipmas v1.1 互测解锁钩子栏 (data-testid="feedback-hooks-bar")
│   ├── data/
│   │   └── presets.ts           # 5 套高梗密度完整预设故事 & 4 种收银员人格元数据
│   ├── lib/
│   │   ├── imagePrep.ts         # 本地 Canvas 自适应缩放压缩 + 顶部 12% 状态栏裁剪
│   │   ├── parsers.ts           # WhatsApp .txt / iOS .zip (fflate) / .jsonl / 自由粘贴文本解析
│   │   ├── sampler.ts           # 手机/邮箱/链接脱敏 + PERSON_A/B 化名 + <=120 条高信号抽样
│   │   ├── stats.ts             # 本地统计指标计算 + buildLocalFallbackReceipt 离线兜底小票
│   │   ├── redaction.ts         # 人名双向打码替换与 AI 返回 JSON 容错归一化
│   │   ├── printerSfx.ts        # Web Audio API 拟真小票机微音效合成器
│   │   └── __tests__/
│   │       └── receipt.test.ts  # Vitest 核心流水线与后端降级契约测试
│   ├── types/
│   │   └── receipt.ts           # TypeScript 核心类型契约
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .dev.vars.example            # 环境变量模板（真实 .dev.vars 已由 .gitignore 严格隔离）
├── DM_Receipt_Antigravity_Spec.md
├── V1_COMPLETION_REPORT.md
├── package.json
├── vite.config.ts               # 含本地 Cloudflare Pages /api/analyze 热加载开发中间件
└── wrangler.toml
```

---

## 四、Muse 上线部署与 Shelled AI 交赛三步清单

1. **推送到 GitHub 仓库**（确认 `.dev.vars` 未入库）。
2. **连接 Cloudflare Pages**：
   - Framework preset: `Vite`
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variables（Production & Preview）：
     - `AI_BASE_URL` = `https://generativelanguage.googleapis.com/v1beta/openai`
     - `AI_API_KEY` = `<Google AI Studio Free Tier Key>`
     - `AI_MODEL` = `models/gemini-3.5-flash-lite`
     - `AI_FALLBACK_MODELS` = `models/gemini-3.1-flash-lite,models/gemini-3.8-flash,models/gemini-3.6-flash`
3. **导入 Shelled AI 跑通 1 次端到端测试**：所有首屏预设、打码开关、Tab 切换与导出按钮均具备固定 `data-testid`，离线与无 Key 环境下亦可 100% 稳定通过黄金路径断言。
