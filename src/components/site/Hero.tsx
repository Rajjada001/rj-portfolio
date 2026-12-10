import type { CSSProperties } from "react";
import { copy, profile } from "@/content/resume";
import { Btn } from "./Btn";
import { HeroGrid } from "./HeroGrid";
import { mailto } from "./Nav";
import { Portrait } from "./Portrait";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const h = copy.hero;
// the duotone's colour layers are cut to the photo's own outline: the same files the <img> loads, at
// the same density, so they come from the cache
const cut = profile.photo.cut;
const duoMask = { "--duo-mask": `image-set(url("${cut}-600.avif") 1x, url("${cut}-940.avif") 2x)` } as CSSProperties;

// Server-rendered: every word here paints with the HTML, the headline's lines rise in CSS from the
// first paint, and the grid behind is drawn in CSS too. Only the grid's give (HeroGrid) runs in the browser.
export function Hero() {
  return (
    <section id="top" aria-labelledby="hero-h" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <HeroGrid />

      <div data-lift className="mx-auto my-auto grid w-full max-w-[1520px] items-start gap-x-[clamp(40px,5vw,96px)] px-[clamp(20px,4vw,64px)] pt-[clamp(112px,16vh,168px)] pb-10 lg:grid-cols-[minmax(0,1fr)_auto]">
       <div>
        <p data-load style={d(60)} className="font-mono text-[0.8125rem] font-medium uppercase tracking-[0.14em] text-(--l-muted)">
          {h.eyebrow.map((e) => (
            <span key={e} className="mr-4 inline-block">
              <span className="text-(--l-yellow)">{"//"}</span> {e}
            </span>
          ))}
        </p>

        <h1 id="hero-h" className="l-display mt-6 text-[clamp(3.4rem,9.2vw,9.75rem)]">
          <span className="sr-only">{profile.name}: </span>
          <span className="l-line">
            <span style={d(120)}>{h.headline[0]}</span>
          </span>
          <span className="l-line">
            <span style={d(230)}>
              {h.headline[1]}
              <span className="text-(--l-yellow)">{h.headline[2]}</span>
            </span>
          </span>
        </h1>

        <p data-load style={d(420)} className="mt-8 max-w-[46ch] text-[1.1875rem] leading-relaxed">
          {profile.intro}
        </p>
        <div data-load style={d(520)} className="mt-9 flex flex-wrap gap-3">
          <Btn href={mailto} cursor="Email">
            {h.primary}
          </Btn>
          <Btn href="#work" ghost cursor="Scroll">
            {h.secondary}
          </Btn>
        </div>
       </div>

        {/* desktops only: the cut-out spans the text beside it, top of the eyebrow to the foot of the
            buttons, its jacket dissolving into the dark */}
        <figure data-load style={d(340)} className="l-cut relative hidden w-[clamp(250px,23vw,340px)] self-stretch lg:block">
          {/* the duotone (ink shadows, paper highlights) is CSS only: see .l-duo in globals.css */}
          <div className="l-duo absolute inset-0" style={duoMask}>
            <Portrait eager className="absolute inset-0 h-full w-full object-cover object-top" />
          </div>
        </figure>
      </div>

      <div data-load style={d(760)} className="mx-auto flex w-full max-w-[1520px] flex-wrap items-end justify-between gap-x-8 gap-y-3 px-[clamp(20px,4vw,64px)] pb-8">
        <p className="flex items-center gap-3 text-[0.9375rem] font-semibold">
          <span className="relative flex h-2.5 w-2.5" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-(--l-green) opacity-70 motion-reduce:hidden" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-(--l-green)" />
          </span>
          {profile.status}
        </p>
        <p aria-hidden className="l-label l-hint max-w-[44ch]">
          <span className="text-(--l-text)">
            <span className="l-hint-pointer">{h.hint.pointer}</span>
            <span className="l-hint-touch">{h.hint.touch}</span>
          </span>{" "}
          {h.hint.why}
        </p>
      </div>
    </section>
  );
}
