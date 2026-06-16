import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-bone">
      <header className="flex items-center justify-between px-6 py-6 md:px-12">
        <div className="font-display text-xl font-medium tracking-tight text-charcoal">
          habit<span className="text-ember">loop</span>
        </div>
        <Link
          href="/login"
          className="rounded-full border border-charcoal/15 px-5 py-2 text-sm font-medium text-charcoal transition hover:border-charcoal/40"
        >
          Sign in
        </Link>
      </header>

      <section className="mx-auto max-w-3xl px-6 pt-16 pb-20 md:pt-24 text-center">
        <h1 className="font-display text-[2.5rem] font-medium leading-[1.05] tracking-tight text-charcoal md:text-[3.75rem]">
          Small reps.
          <br />
          Every day.
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-slate">
          Habitloop tracks the things you do daily and shows you the chain
          you're building. One tap to mark it done. No streak guilt, no
          clutter — just the pattern, right in front of you.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link
            href="/login"
            className="rounded-full bg-charcoal px-7 py-3 font-medium text-bone transition hover:bg-charcoal/85"
          >
            Start tracking — free
          </Link>
        </div>

        {/* Signature element: live demo of the 7-day square row + streak counter */}
        <div className="mx-auto mt-20 max-w-md rounded-2xl border border-hairline bg-white/70 p-8 text-left shadow-sm">
          <DemoHabit label="Morning run" streak={12} pattern={[1, 1, 1, 0, 1, 1, 1]} />
          <div className="my-4 h-px bg-hairline" />
          <DemoHabit label="Read 20 pages" streak={4} pattern={[0, 1, 1, 1, 1, 1, 1]} />
          <div className="my-4 h-px bg-hairline" />
          <DemoHabit label="No phone after 10pm" streak={27} pattern={[1, 1, 1, 1, 1, 1, 1]} />
        </div>
      </section>

      <section className="border-t border-hairline px-6 py-16 md:px-12">
        <div className="mx-auto grid max-w-4xl gap-10 md:grid-cols-3">
          <Feature
            title="See the chain"
            body="Every habit shows its last 7 days as a row of squares — the pattern is visible at a glance, not buried in a number."
          />
          <Feature
            title="One tap, done"
            body="No forms, no notes required. Tap today's square and move on with your day."
          />
          <Feature
            title="It's yours"
            body="Sign in once, your habits and history follow you everywhere — phone, laptop, wherever you check in."
          />
        </div>
      </section>

      <footer className="px-6 py-10 text-center text-sm text-slate/60">
        Habitloop — built for the chain, not the guilt.
      </footer>
    </main>
  );
}

function DemoHabit({
  label,
  streak,
  pattern,
}: {
  label: string;
  streak: number;
  pattern: number[];
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-charcoal">{label}</p>
        <p className="mt-1 flex items-center gap-1 text-xs text-ember">
          <span aria-hidden>🔥</span> {streak} day streak
        </p>
      </div>
      <div className="flex gap-1.5">
        {pattern.map((filled, i) => (
          <span
            key={i}
            className={`h-3.5 w-3.5 rounded-[3px] ${
              filled ? "bg-ember" : "bg-hairline"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h3 className="font-display text-lg font-medium text-charcoal">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate">{body}</p>
    </div>
  );
}
