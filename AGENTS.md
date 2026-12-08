# Project Rules (read this first)
# 项目规则（AI 每次先读这个文件）

> Both Antigravity and Codex read `AGENTS.md` automatically.
> Antigravity 和 Codex 都会自动读取 `AGENTS.md`，所以你只需要写一次。

## 1. What is this product? / 产品是什么？
- Name: SnapCard
- One sentence: One-time \$3 / \$6 holiday & pet card maker on the web, with no sneaky subscription. (一次性付费 3 美元 / 6 美元的网页版节日与宠物贺卡生成器，无隐藏订阅。)
- Target market: US & UK / 美国和英国
- Target users: People & pet owners who want quick, boutique holiday cards without paying weekly app subscriptions. (想要快速制作精致节日贺卡、讨厌周订阅扣费的普通人和宠物主人。)

## 2. Current stage / 当前阶段
- [x] Step 0: Set up tools
- [x] Step 1: Market research -> see `research.md`
- [x] Step 2: Choose one idea -> see `ideas.md` (Idea F)
- [x] Step 3: Landing page and waitlist
- [x] Step 4: Build the first version (MVP)
- [ ] Step 5: Launch and get paid

## 3. Tech stack / 技术栈
- Website: Next.js + Tailwind CSS (deployed free on Vercel)
- Card Export Engine: Browser 300 DPI Canvas PNG renderer (Front + Back, 5×7" & Story)
- AI Image Engine (Optional \$6 Designer Pack): Gemini or OpenAI image API via `.env.local`
- Payments (Step 5): Stripe or Lemon Squeezy (one-time \$3 Quick Card / \$6 Designer Pack, no subscription)

## 4. Rules for AI / 给 AI 的规则
- Keep answers short. Do one task at a time.
- Before big changes, explain the plan first and wait for approval.
- Only use legal data sources. Never copy official logos, photos, or video clips.
- Never post, like, or comment on social media automatically.
- Commit to Git after each working feature, with a clear message.
- The owner is learning English: reply in English, with a Chinese translation right after each paragraph.

## 5. Division of work / 分工
- Antigravity: research, planning, architecture, hard problems.
- Codex: repetitive coding (pages, forms, tests).
