import Link from "next/link";
import CardStudio from "@/components/CardStudio";
import WaitlistForm from "@/components/WaitlistForm";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-20 border-b border-[#E8DFD1] bg-[#FAF6F0]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B4332] text-sm font-bold text-[#FAF6F0]">
              帧
            </span>
            <span className="font-display text-xl font-semibold tracking-tight text-[#1B4332]">
              帧心
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A4238]">
            <Link href="/create" className="hover:text-[#1B4332] transition">
              自由记忆画布
            </Link>
            <a href="#studio" className="hover:text-[#1B4332] transition">
              高清贺卡工作室
            </a>
            <a href="#pricing" className="hover:text-[#1B4332] transition">
              透明定价（￥3.9 / ￥9.9）
            </a>
          </nav>

          <Link
            href="/create"
            className="rounded-full bg-[#1B4332] px-4 py-2 text-sm font-semibold text-white hover:bg-[#143326] transition"
          >
            制作专属记忆画布 ✦
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 pt-12 pb-10 md:pt-16 md:pb-14 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DFD2BE] bg-white px-4 py-1.5 text-xs font-semibold text-[#1B4332] shadow-2xs">
            <span>🎄 2026 圣诞 · 2027 跨年 · 纪念日</span>
            <span className="text-[#C9973B]">•</span>
            <span>一次买断 · 绝无自动续费</span>
          </div>

          <h1 className="mx-auto mt-5 max-w-3xl font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.14] tracking-tight text-[#182820]">
            以帧存心，把这一年的珍贵瞬间，做成一封有温度的专属礼物。
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[#4E463D]">
            告别敷衍的群发祝福。在<strong>帧心</strong>，你可以自由拼搭火漆信封、背景音乐、照片故事与秘密彩蛋，生成
            <strong className="font-semibold text-[#1B4332]"> 6 位微信直开超短链</strong>；也可以 30 秒生成 AI 节日氛围大片与 300 DPI 可打印贺卡。
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/create"
              className="rounded-xl bg-[#B5382A] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#992C20] transition"
            >
              免费体验「自由记忆画布」→
            </Link>
            <a
              href="#studio"
              className="rounded-xl border border-[#1B4332] bg-white px-6 py-3.5 text-sm font-semibold text-[#1B4332] hover:bg-[#1B4332] hover:text-white transition"
            >
              制作 AI 高清贺卡 ↓
            </a>
          </div>
        </section>

        {/* Feature Highlight Banner for Memory Canvas */}
        <section className="mx-auto max-w-6xl px-5 pb-12">
          <div className="rounded-3xl bg-gradient-to-r from-[#132924] via-[#1B4332] to-[#233D36] p-7 sm:p-10 text-[#FAF6F0] shadow-xl">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-8">
                <span className="inline-block rounded-full bg-[#F4D58D]/20 px-3 py-1 text-xs font-bold text-[#F4D58D]">
                  ✦ 帧心核心玩法 · 高自由度互动链接
                </span>
                <h2 className="mt-3 font-display text-2xl sm:text-3xl font-semibold">
                  不是冷冰冰的一张图，而是一次充满仪式感的拆信体验
                </h2>
                <p className="mt-2.5 text-sm sm:text-base text-[#D8E2DC] leading-relaxed">
                  自由增删与排序积木：定制火漆印章、飘雪/樱花/爱心特效、八音盒与钢琴轻音乐、专属歌单卡片、AI 氛围重绘照片、以及点击揭晓的隐藏小秘密。
                </p>
              </div>
              <div className="md:col-span-4 flex md:justify-end">
                <Link
                  href="/create"
                  className="inline-flex items-center justify-center rounded-2xl bg-[#F4D58D] px-6 py-3.5 text-sm font-bold text-[#182820] shadow-md hover:bg-[#ecc770] transition"
                >
                  立即进入记忆画布 →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Full Interactive Card Studio */}
        <section id="studio" className="mx-auto max-w-6xl px-5 pb-16 md:pb-24">
          <CardStudio />
        </section>

        {/* Real-World Value Comparison */}
        <section
          id="compare"
          className="border-y border-[#E8DFD1] bg-white/80 py-16 md:py-20"
        >
          <div className="mx-auto max-w-5xl px-5">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-widest text-[#B5382A]">
                真诚透明
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#182820]">
                不到一杯奶茶的价格，换一份让对方珍藏的心意
              </h2>
            </div>

            <div className="mt-10 overflow-hidden rounded-2xl border border-[#E5DAC8] bg-[#FAF6F0]">
              <div className="grid grid-cols-4 border-b border-[#E5DAC8] bg-[#F3ECE1] px-4 py-3.5 text-xs font-bold tracking-wider text-[#5A4F42]">
                <div>方式</div>
                <div>花费</div>
                <div>耗时</div>
                <div>隐藏自动续费？</div>
              </div>

              <div className="grid grid-cols-4 items-center border-b border-[#EAE1D3] px-4 py-4 text-sm text-[#564D43]">
                <div className="font-semibold text-[#182820]">线下节日写真</div>
                <div>￥300 – ￥1,200</div>
                <div>1 – 2 周修图</div>
                <div>无</div>
              </div>

              <div className="grid grid-cols-4 items-center border-b border-[#EAE1D3] px-4 py-4 text-sm text-[#564D43]">
                <div className="font-semibold text-[#182820]">定制实体印卡</div>
                <div>￥60 – ￥150+</div>
                <div>3 – 7 天快递</div>
                <div>无</div>
              </div>

              <div className="grid grid-cols-4 items-center border-b border-[#EAE1D3] px-4 py-4 text-sm text-[#564D43]">
                <div className="font-semibold text-[#182820]">部分手机修图 App</div>
                <div>￥30 – ￥68 / 周</div>
                <div>即时</div>
                <div className="font-semibold text-[#B5382A]">常默认自动续费</div>
              </div>

              <div className="grid grid-cols-4 items-center bg-[#1B4332] px-4 py-4 text-sm text-[#FAF6F0]">
                <div className="font-bold">帧心 ZhenXin</div>
                <div className="font-bold text-[#F4D58D]">￥3.9 或 ￥9.9 一次买断</div>
                <div className="font-semibold">30 秒完成</div>
                <div className="font-bold text-[#F4D58D]">绝不续费</div>
              </div>
            </div>
          </div>
        </section>

        {/* Privacy & Quality Guarantees */}
        <section id="privacy" className="mx-auto max-w-6xl px-5 py-16 md:py-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-[#E8DFD1] bg-white p-6 shadow-2xs">
              <div className="text-2xl mb-3">🔒</div>
              <h3 className="font-display text-xl font-semibold text-[#182820]">
                保护照片隐私
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#564D43]">
                贺卡排版与 300 DPI 导出直接在本地浏览器完成，你的照片绝不会被公开展示或拿去售卖。
              </p>
            </div>

            <div className="rounded-2xl border border-[#E8DFD1] bg-white p-6 shadow-2xs">
              <div className="text-2xl mb-3">🖨️</div>
              <h3 className="font-display text-xl font-semibold text-[#182820]">
                300 DPI 打印 &amp; 微信直开
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#564D43]">
                既可以生成 6 位微信直开超短链分享互动仪式感，也能导出 300 DPI 高清 PNG 直接冲印实体贺卡。
              </p>
            </div>

            <div className="rounded-2xl border border-[#E8DFD1] bg-white p-6 shadow-2xs">
              <div className="text-2xl mb-3">💛</div>
              <h3 className="font-display text-xl font-semibold text-[#182820]">
                明码标价，绝无套路
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#564D43]">
                先免费预览效果、满意再扫码解锁。支持微信与支付宝一次性付款，不用担心忘记取消订阅扣费。
              </p>
            </div>
          </div>
        </section>

        {/* 2-Tier Pricing (￥3.9 / ￥9.9) */}
        <section id="pricing" className="mx-auto max-w-5xl px-5 pb-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-[#1B4332]">
              透明亲民定价 · 支持微信 / 支付宝
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#182820]">
              一次买断，永久保存
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* ￥3.9 */}
            <div className="rounded-3xl border border-[#E5DAC8] bg-white p-8 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B]">
                  单卡高清版
                </p>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="font-display text-5xl font-bold text-[#182820]">
                    ￥3.9
                  </span>
                  <span className="text-sm font-medium text-[#6B5B4B]">一次性</span>
                </div>
                <p className="mt-2 text-sm text-[#564D43]">
                  适合快速做一张精致无水印高清贺卡，比一杯奶茶还便宜。
                </p>

                <ul className="mt-6 space-y-2.5 text-sm text-[#3B332B]">
                  <li>✓ 1 张无水印 300 DPI 正面高清 PNG</li>
                  <li>✓ 自选精品边框与正面祝福语</li>
                  <li>✓ 适配 5×7&quot; 冲印与微信/朋友圈分享</li>
                  <li>✓ 微信 / 支付宝扫码即刻解锁</li>
                </ul>
              </div>

              <a
                href="#studio"
                className="mt-8 block w-full rounded-xl border-2 border-[#1B4332] px-5 py-3 text-center text-sm font-semibold text-[#1B4332] hover:bg-[#1B4332] hover:text-white transition"
              >
                去定制 ￥3.9 单卡 →
              </a>
            </div>

            {/* ￥9.9 */}
            <div className="rounded-3xl bg-[#1B4332] text-[#FAF6F0] p-8 shadow-xl flex flex-col justify-between relative">
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F4D58D]">
                    全套自由设计包
                  </p>
                  <span className="rounded-full bg-[#F4D58D] px-3 py-1 text-xs font-bold text-[#182820]">
                    最受欢迎
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="font-display text-5xl font-bold text-white">
                    ￥9.9
                  </span>
                  <span className="text-sm font-medium text-[#D8E2DC]">一次性</span>
                </div>
                <p className="mt-2 text-sm text-[#D8E2DC]">
                  完整自由度——全部 6 种版式、正反面祝福信与 AI 节日氛围重绘。
                </p>

                <ul className="mt-6 space-y-2.5 text-sm text-[#FAF6F0]">
                  <li>✓ 解锁全部 6 种精品贺卡版式</li>
                  <li>✓ 正面 + 背面专属祝福信高清导出</li>
                  <li>✓ 全套字体、印章与竖屏 Story 尺寸</li>
                  <li>✓ 含豆包 AI 节日氛围写真重绘</li>
                  <li>✓ 绝无任何自动续费或隐藏扣款</li>
                </ul>
              </div>

              <a
                href="#studio"
                className="mt-8 block w-full rounded-xl bg-[#F4D58D] px-5 py-3 text-center text-sm font-bold text-[#182820] hover:bg-[#ecc770] transition"
              >
                解锁 ￥9.9 全套包 →
              </a>
            </div>
          </div>
        </section>

        {/* Updates */}
        <section id="waitlist" className="mx-auto max-w-3xl px-5 pb-20">
          <div className="rounded-3xl border border-[#E5DAC8] bg-[#F3ECE1] p-7 sm:p-10 text-center">
            <h3 className="font-display text-2xl font-semibold text-[#182820]">
              想第一时间收到新年 / 情人节新主题？
            </h3>
            <p className="mt-2 text-sm text-[#564D43]">
              留下邮箱，节日上新与限定玩法第一时间通知你。
            </p>
            <div className="mt-5 flex justify-center">
              <WaitlistForm buttonLabel="订阅上新" compact />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E8DFD1] bg-[#F4EEE4] py-8">
        <div className="mx-auto max-w-6xl px-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B5B4B]">
          <p>© 2026 帧心 ZhenXin · 以帧存心，用心封存每一份记忆。</p>
          <p>圣诞 · 2027 跨年 · 宠物纪念 · 生日祝福</p>
        </div>
      </footer>
    </div>
  );
}
