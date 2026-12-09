import CardStudio from "@/components/CardStudio";
import WaitlistForm from "@/components/WaitlistForm";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-20 border-b border-[#E8DFD1] bg-[#FAF6F0]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <a href="#" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B4332] text-sm font-bold text-[#FAF6F0]">
              S
            </span>
            <span className="font-display text-xl font-semibold tracking-tight text-[#1B4332]">
              SnapCard
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A4238]">
            <a href="#studio" className="hover:text-[#1B4332] transition">
              Design Studio
            </a>
            <a href="#compare" className="hover:text-[#1B4332] transition">
              Compare Value
            </a>
            <a href="#pricing" className="hover:text-[#1B4332] transition">
              Pricing (￥3.9 / ￥9.9)
            </a>
          </nav>

          <a
            href="/create"
            className="rounded-full bg-[#1B4332] px-4 py-2 text-sm font-semibold text-white hover:bg-[#143326] transition"
          >
            New: Memory Canvas ✦
          </a>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 pt-12 pb-10 md:pt-16 md:pb-14 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DFD2BE] bg-white px-4 py-1.5 text-xs font-semibold text-[#1B4332] shadow-2xs">
            <span>🎄 Holiday 2026 &amp; New Year 2027</span>
            <span className="text-[#C9973B]">•</span>
            <span>￥3.9 起一次买断 · 绝无自动续费</span>
          </div>

          <h1 className="mx-auto mt-5 max-w-3xl font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.08] tracking-tight text-[#182820]">
            Turn your favorite phone photo into a frame-worthy holiday card in 30 seconds.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[#4E463D]">
            上传宠物、家人或情侣照片，支持 AI 氛围重绘与正反面自由定制，300 DPI 高清导出——仅需{" "}
            <strong className="font-semibold text-[#1B4332]">￥3.9 起一次买断</strong>，支持微信/支付宝扫码解锁。
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#studio"
              className="rounded-xl bg-[#B5382A] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#992C20] transition"
            >
              立即开始设计 ↓
            </a>
            <a
              href="/create"
              className="rounded-xl border border-[#1B4332] bg-white px-6 py-3.5 text-sm font-semibold text-[#1B4332] hover:bg-[#1B4332] hover:text-white transition"
            >
              体验自由记忆画布 ✦
            </a>
          </div>
        </section>

        {/* Full Interactive SnapCard Studio */}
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
                Honest Value
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#182820]">
                Boutique holiday cards for less than a cup of coffee
              </h2>
            </div>

            <div className="mt-10 overflow-hidden rounded-2xl border border-[#E5DAC8] bg-[#FAF6F0]">
              <div className="grid grid-cols-4 border-b border-[#E5DAC8] bg-[#F3ECE1] px-4 py-3.5 text-xs font-bold uppercase tracking-wider text-[#5A4F42]">
                <div>Option</div>
                <div>Cost</div>
                <div>Wait Time</div>
                <div>Subscription?</div>
              </div>

              <div className="grid grid-cols-4 items-center border-b border-[#EAE1D3] px-4 py-4 text-sm text-[#564D43]">
                <div className="font-semibold text-[#182820]">Holiday Photoshoot</div>
                <div>$150 – $350</div>
                <div>1 – 2 weeks</div>
                <div>No</div>
              </div>

              <div className="grid grid-cols-4 items-center border-b border-[#EAE1D3] px-4 py-4 text-sm text-[#564D43]">
                <div className="font-semibold text-[#182820]">Print Mail Shops</div>
                <div>$60 – $140+</div>
                <div>5 – 10 days shipping</div>
                <div>No</div>
              </div>

              <div className="grid grid-cols-4 items-center border-b border-[#EAE1D3] px-4 py-4 text-sm text-[#564D43]">
                <div className="font-semibold text-[#182820]">Holiday Phone Apps</div>
                <div>$4.99 – $9.99 / wk</div>
                <div>Instant</div>
                <div className="font-semibold text-[#B5382A]">Yes (auto-renews)</div>
              </div>

              <div className="grid grid-cols-4 items-center bg-[#1B4332] px-4 py-4 text-sm text-[#FAF6F0]">
                <div className="font-bold">SnapCard</div>
                <div className="font-bold text-[#F4D58D]">￥3.9 或 ￥9.9 一次买断</div>
                <div className="font-semibold">30 秒完成</div>
                <div className="font-bold text-[#F4D58D]">永不续费</div>
              </div>
            </div>
          </div>
        </section>

        {/* Privacy & Guarantee */}
        <section id="privacy" className="mx-auto max-w-6xl px-5 py-16 md:py-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-[#E8DFD1] bg-white p-6 shadow-2xs">
              <div className="text-2xl mb-3">🔒</div>
              <h3 className="font-display text-xl font-semibold text-[#182820]">
                Your Photos Stay Private
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#564D43]">
                Studio card rendering runs right inside your browser, and any
                uploaded photos are never sold or used to train public models.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E8DFD1] bg-white p-6 shadow-2xs">
              <div className="text-2xl mb-3">🖨️</div>
              <h3 className="font-display text-xl font-semibold text-[#182820]">
                300 DPI Print &amp; Instant Share
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#564D43]">
                Print crisp 5×7&quot; cards at home, Walgreens, Boots, or CVS—or text
                your vertical holiday card to family on WhatsApp and iMessage.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E8DFD1] bg-white p-6 shadow-2xs">
              <div className="text-2xl mb-3">💛</div>
              <h3 className="font-display text-xl font-semibold text-[#182820]">
                100% Love-It Guarantee
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#564D43]">
                Not smiling when you see your finished card? Email us once and
                we&apos;ll refund every penny—no hoops, no awkward forms.
              </p>
            </div>
          </div>
        </section>

        {/* 2-Tier Pricing (￥3.9 Quick Card / ￥9.9 Designer Pack) */}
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
            {/* ￥3.9 Quick Card */}
            <div className="rounded-3xl border border-[#E5DAC8] bg-white p-8 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B]">
                  单卡高清版 · Quick Card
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
                  <li>✓ 适配 5×7&quot; 打印与微信/朋友圈分享</li>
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

            {/* ￥9.9 Designer Pack */}
            <div className="rounded-3xl bg-[#1B4332] text-[#FAF6F0] p-8 shadow-xl flex flex-col justify-between relative">
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F4D58D]">
                    全套自由设计包 · Designer Pack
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

        {/* Newsletter / Updates */}
        <section id="waitlist" className="mx-auto max-w-3xl px-5 pb-20">
          <div className="rounded-3xl border border-[#E5DAC8] bg-[#F3ECE1] p-7 sm:p-10 text-center">
            <h3 className="font-display text-2xl font-semibold text-[#182820]">
              Want new holiday &amp; Valentine&apos;s styles first?
            </h3>
            <p className="mt-2 text-sm text-[#564D43]">
              Drop your email for seasonal templates and early-bird deals.
            </p>
            <div className="mt-5 flex justify-center">
              <WaitlistForm buttonLabel="Notify Me" compact />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E8DFD1] bg-[#F4EEE4] py-8">
        <div className="mx-auto max-w-6xl px-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B5B4B]">
          <p>© 2026 SnapCard. Boutique holiday &amp; pet cards without subscriptions.</p>
          <p>Christmas • New Year 2027 • Pet Cards • Birthdays</p>
        </div>
      </footer>
    </div>
  );
}
