import CardPreview from "@/components/CardPreview";
import WaitlistForm from "@/components/WaitlistForm";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-20 border-b border-[#E8DFD1] bg-[#FAF6F0]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <a href="#" className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B4332] text-sm font-bold text-[#FAF6F0]">
              S
            </span>
            <span className="font-display text-xl font-semibold tracking-tight text-[#1B4332]">
              SnapCard
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A4238]">
            <a href="#why" className="hover:text-[#1B4332] transition">
              Why SnapCard
            </a>
            <a href="#how" className="hover:text-[#1B4332] transition">
              How it works
            </a>
            <a href="#pricing" className="hover:text-[#1B4332] transition">
              $5 Pricing
            </a>
          </nav>

          <a
            href="#waitlist"
            className="rounded-full bg-[#1B4332] px-4 py-2 text-sm font-semibold text-white hover:bg-[#143326] transition"
          >
            Join Waitlist
          </a>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 pt-12 pb-16 md:pt-20 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#DFD2BE] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1B4332] shadow-2xs">
                <span>🎄 Holiday 2026</span>
                <span className="text-[#C9973B]">•</span>
                <span>No Subscription Ever</span>
              </div>

              <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] tracking-tight text-[#182820]">
                Turn any photo into a print-ready holiday card in 30 seconds.
              </h1>

              <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#4E463D] max-w-xl">
                Upload a photo of your pet, family, or partner. Pick a cozy festive
                style, type your own message, and download ready-to-print cards for{" "}
                <strong className="font-semibold text-[#1B4332]">$5 once</strong>—no
                sneaky $9.99/week app subscriptions.
              </p>

              <div id="waitlist" className="mt-8">
                <WaitlistForm buttonLabel="Get Early Access + Free Preview" />
                <p className="mt-3 text-xs text-[#726759]">
                  Launching this week for US &amp; UK. No spam—just one email when doors open.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-[#4A4238]">
                <span className="flex items-center gap-1.5">
                  <span className="text-[#1B4332]">✓</span> 5×7&quot; print-ready &amp; social sizes
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-[#1B4332]">✓</span> Real editable text (no weird AI spelling)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-[#1B4332]">✓</span> Works in your browser
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <CardPreview />
            </div>
          </div>
        </section>

        {/* Why SnapCard vs General AI / Mobile Apps */}
        <section id="why" className="border-y border-[#E8DFD1] bg-white/75 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-5">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-[#B5382A]">
                Why SnapCard?
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#182820]">
                Faster than ChatGPT. Fairer than mobile apps.
              </h2>
              <p className="mt-3 text-base text-[#564D43]">
                You shouldn&apos;t have to write ten prompts or cancel a hidden weekly
                subscription just to send cute holiday cards.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-[#E8DFD1] bg-[#FAF6F0] p-6">
                <div className="text-2xl mb-3">⚡</div>
                <h3 className="font-display text-xl font-semibold text-[#182820]">
                  Zero Prompting
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#564D43]">
                  Skip the blank chat box. Choose from curated festive styles like
                  Cozy Watercolor, Snow Globe, or Storybook Fireplace in one click.
                </p>
              </div>

              <div className="rounded-2xl border border-[#E8DFD1] bg-[#FAF6F0] p-6">
                <div className="text-2xl mb-3">✍️</div>
                <h3 className="font-display text-xl font-semibold text-[#182820]">
                  Crisp, Editable Typography
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#564D43]">
                  General AI loves misspelling &ldquo;Merry Christmas.&rdquo; SnapCard
                  renders real, sharp fonts and clean borders on top of your artwork.
                </p>
              </div>

              <div className="rounded-2xl border border-[#E8DFD1] bg-[#FAF6F0] p-6">
                <div className="text-2xl mb-3">💳</div>
                <h3 className="font-display text-xl font-semibold text-[#182820]">
                  $5 Once. Never Recurring.
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#564D43]">
                  Most holiday photo apps charge $4.99–$9.99 every week. Pay $5 one
                  time on the web, download your pack, and never worry about billing.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how" className="mx-auto max-w-6xl px-5 py-16 md:py-20">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-widest text-[#1B4332]">
              3 Simple Steps
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#182820]">
              From camera roll to holiday card in half a minute
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Upload 1 Photo",
                desc: "Drop in a clear photo of your dog, cat, kids, or couple—straight from your phone or laptop.",
              },
              {
                step: "02",
                title: "Pick Style & Message",
                desc: "Choose your favorite festive artwork style, frame color, and type your personal greeting.",
              },
              {
                step: "03",
                title: "Download & Share",
                desc: "Get instant high-resolution 5×7\" files ready for printing, WhatsApp, iMessage, or Instagram.",
              },
            ].map((item) => (
              <div key={item.step} className="relative rounded-2xl bg-white border border-[#E8DFD1] p-6 shadow-2xs">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#1B4332] text-sm font-bold text-[#FAF6F0]">
                  {item.step}
                </span>
                <h3 className="mt-4 font-display text-xl font-semibold text-[#182820]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#564D43]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Simple Pricing */}
        <section id="pricing" className="mx-auto max-w-4xl px-5 pb-20">
          <div className="rounded-3xl bg-[#1B4332] text-[#FAF6F0] p-8 sm:p-12 shadow-xl">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7">
                <span className="inline-block rounded-full bg-[#FAF6F0]/15 px-3 py-1 text-xs font-semibold text-[#F4D58D]">
                  Simple Holiday Pricing
                </span>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold">
                  One pack. Five dollars. Done.
                </h2>
                <p className="mt-3 text-sm sm:text-base text-[#D8E2DC] leading-relaxed">
                  No account trap, no monthly fee. Coming soon for New Year,
                  Valentine&apos;s Day, and Birthday cards too.
                </p>

                <ul className="mt-6 space-y-2.5 text-sm text-[#FAF6F0]">
                  <li>✓ 5 festive holiday &amp; pet card styles from your photo</li>
                  <li>✓ Unlimited live text &amp; border edits before download</li>
                  <li>✓ High-res 5×7&quot; print PDF/PNG + vertical social share image</li>
                  <li>✓ 100% one-time payment — zero subscriptions</li>
                </ul>
              </div>

              <div className="md:col-span-5 rounded-2xl bg-[#FAF6F0] text-[#1F2421] p-6 text-center shadow-md">
                <p className="text-xs font-bold uppercase tracking-wider text-[#6B5B4B]">
                  Holiday Card Pack
                </p>
                <div className="mt-2 flex items-baseline justify-center gap-1">
                  <span className="font-display text-5xl font-bold text-[#1B4332]">$5</span>
                  <span className="text-sm font-medium text-[#6B5B4B]">one-time</span>
                </div>
                <p className="mt-2 text-xs text-[#6B5B4B]">
                  Join the waitlist now for early access + 1 free preview card.
                </p>
                <div className="mt-5">
                  <WaitlistForm buttonLabel="Save My Spot" compact />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E8DFD1] bg-[#F4EEE4] py-8">
        <div className="mx-auto max-w-6xl px-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B5B4B]">
          <p>© 2026 SnapCard. Made for quick, cozy cards without subscriptions.</p>
          <p>Christmas • New Year • Pet Cards • Birthdays</p>
        </div>
      </footer>
    </div>
  );
}
