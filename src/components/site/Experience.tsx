import { copy, roles } from "@/content/resume";
import { ExperienceScene } from "./scenes";

type Stat = { to: number; prefix?: string; suffix: string; label: string };

// What each role proved, in numbers from the résumé, plus how it is drawn here.
const EXTRA: Record<string, { year: string; logo?: { src: string; h: number }; stats: Stat[]; current?: boolean; tone: string }> = {
  Citi: {
    year: "2025",
    current: true,
    logo: { src: "/assets/logos/citi.svg", h: 64 },
    stats: [{ to: 5, suffix: "M+", label: "transactions a day through Kafka" }],
    tone: "#101113",
  },
  "The Home Depot": {
    year: "2023",
    logo: { src: "/assets/logos/home-depot.svg", h: 104 },
    stats: [
      { to: 30, prefix: "−", suffix: "%", label: "service downtime" },
      { to: 20, prefix: "−", suffix: "%", label: "API response time" },
    ],
    tone: "#141517",
  },
  "Vonic Edtech": {
    year: "2019",
    stats: [{ to: 10000, suffix: "+", label: "students and teachers on the portal" }],
    tone: "#17181a",
  },
};

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

function Panel({ i }: { i: number }) {
  const r = roles[i];
  const x = EXTRA[r.company];
  return (
    <article
      data-panel
      aria-labelledby={`role-${i}`}
      className="relative flex min-h-[100svh] w-full shrink-0 items-center overflow-hidden lg:h-[100svh] lg:w-screen"
      style={{ background: x.tone }}
    >
      {/* the start year, huge and outlined, drifting behind */}
      <span
        data-year
        aria-hidden
        className="l-display pointer-events-none absolute -bottom-[6vh] right-[-2vw] select-none text-[clamp(14rem,40vw,44rem)] leading-none text-transparent"
        style={{ WebkitTextStroke: "1.5px #2e3034" }}
      >
        {x.year}
      </span>

      <div className="relative mx-auto grid w-full max-w-[1520px] grid-cols-12 gap-x-6 gap-y-12 px-[clamp(20px,4vw,64px)] py-28">
        <div className="col-span-12 lg:col-span-6">
          <div data-in className="flex items-center gap-4">
            <span className="flex h-[132px] w-[248px] items-center justify-center rounded-[20px] bg-white">
              {x.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={x.logo.src} alt={r.company} style={{ height: x.logo.h }} className="w-auto" loading="lazy" />
              ) : (
                <span className="text-[2.4rem] font-extrabold tracking-[-0.04em] text-[#101113]">Vonic</span>
              )}
            </span>
            {x.current && (
              <span className="inline-flex items-center gap-2 rounded-full bg-(--l-flap) px-4 py-2 text-[0.875rem] font-semibold text-(--l-green)">
                <span className="h-2 w-2 animate-pulse rounded-full bg-(--l-green)" aria-hidden />
                Current role
              </span>
            )}
          </div>
          <p data-in className="l-label mt-10">
            {r.start} – {r.end === "Present" ? "now" : r.end} · {r.location}
          </p>
          <h3 id={`role-${i}`} data-in className="l-display mt-3 text-[clamp(3rem,6vw,6.25rem)]">
            <span className="sr-only">{r.company}: </span>
            {r.title}
          </h3>
          <p data-in className="mt-6 max-w-[46ch] text-[1.125rem] leading-relaxed">{r.summary}</p>
          <ul data-in className="mt-6 flex flex-wrap gap-2" aria-label={`${r.company} technologies`}>
            {r.tech.map((t) => (
              <li key={t} className="rounded-full bg-(--l-flap) px-4 py-2 text-[0.875rem] font-semibold">
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-12 flex flex-col justify-center gap-10 lg:col-span-5 lg:col-start-8">
          {x.stats.map((s) => (
            <div key={s.label} data-in>
              <p className="l-display l-num text-[clamp(5rem,11vw,11rem)] text-(--l-yellow)">
                {s.prefix}
                <span data-count={s.to}>{fmt(s.to)}</span>
                {s.suffix}
              </p>
              <p className="mt-2 text-[1.0625rem] font-semibold">{s.label}</p>
            </div>
          ))}
          <ul data-in className="space-y-3 border-t-2 border-(--l-flap) pt-6">
            {r.highlights.map((h) => (
              <li key={h} className="flex gap-3 text-[1rem] leading-relaxed text-(--l-muted)">
                <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-(--l-yellow)" aria-hidden />
                {h}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

export function Experience() {
  return (
    <section id="experience" aria-labelledby="exp-h">
      <div className="mx-auto max-w-[1520px] px-[clamp(20px,4vw,64px)] pb-20 pt-[clamp(120px,16vw,220px)]">
        <h2 id="exp-h" data-rise-lines className="l-display text-[clamp(3.4rem,8.4vw,9rem)]">
          {copy.experience.heading[0]}
          <br />
          {copy.experience.heading[1]}
        </h2>
        <p className="mt-8 max-w-[52ch] text-[1.125rem] leading-relaxed text-(--l-muted)">{copy.experience.lede}</p>
      </div>

      <div data-pin className="relative">
        <div data-track className="flex flex-col lg:w-max lg:flex-row">
          {roles.map((_, i) => (
            <Panel key={i} i={i} />
          ))}
        </div>
        {/* progress along the three roles */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 hidden px-[clamp(20px,4vw,64px)] pb-8 lg:block">
          <div className="mx-auto max-w-[1520px]">
            <div className="grid grid-cols-3 text-[0.875rem] font-semibold text-(--l-muted)">
              {roles.map((r) => (
                <span key={r.company}>{r.company}</span>
              ))}
            </div>
            <div className="mt-3 h-[3px] w-full bg-(--l-flap)">
              <div data-fill className="h-full w-full origin-left scale-x-0 bg-(--l-yellow)" />
            </div>
          </div>
        </div>
      </div>
      <ExperienceScene />
    </section>
  );
}
