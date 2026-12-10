# Project Rules (read this first)
# 项目规则（AI 每次先读这个文件）

> Both Antigravity and Codex read `AGENTS.md` automatically.
> Antigravity 和 Codex 都会自动读取 `AGENTS.md`，所以你只需要写一次。

## 1. What is this product? / 产品是什么？
- Name: 帧心 (ZhenXin) — `https://www.zhenxining.site`
- One sentence: 面向国内用户的高自由度专属记忆画布与 AI 氛围贺卡网站（￥3.9 / ￥9.9 一次买断，无隐藏订阅，支持微信/支付宝扫码解锁）。
- Target market: Mainland China / 中国大陆（微信、小红书、朋友圈）
- Target users: 想给重要的人（伴侣、挚友、家人、宠物）制作有仪式感的互动回忆链接或精致节日贺卡的用户。

## 2. Current stage / 当前阶段
- [x] Step 0: Set up tools
- [x] Step 1: Market research -> see `research.md`
- [x] Step 2: Choose one idea -> see `ideas.md`
- [x] Step 3: Landing page and waitlist
- [x] Step 4: Build MVP (Memory Canvas `/create`, 6-char short links `/m/[id]`, ambient music, custom elements, Doubao Seedream AI makeover, 300 DPI PNG export)
- [ ] Step 5: Launch & get first paying users (replace QR placeholders, share on 小红书 / 朋友圈)

## 3. Tech stack / 技术栈
- Website: Next.js + Tailwind CSS (Vercel + Cloudflare CDN + `zhenxining.site`)
- Short-Link Storage: Upstash Redis (6-char `/m/xxxxxx` links, 180-day TTL)
- AI Image Engine: Volcengine Doubao Seedream 5.5 (`ARK_API_KEY`, ~0.23 RMB/image)
- Payments: WeChat Pay / Alipay personal QR + `/api/unlock` code verification (￥3.9 / ￥9.9 one-time)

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
