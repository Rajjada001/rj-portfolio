import { copy, skillGroups } from "@/content/resume";
import { SkillsScene } from "./scenes";

// The stack, set as a departures board: one row per group, each skill a split flap. Hovering a row
// lights it, like the board calling a platform. Server-rendered; SkillsScene drops the flaps in.
export function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-h" className="mx-auto max-w-[1520px] px-[clamp(20px,4vw,64px)] pt-[clamp(120px,14vw,200px)]">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <h2 id="skills-h" data-rise-lines className="l-display text-[clamp(3.4rem,8.4vw,9rem)]">
          {copy.skills.heading[0]}
          <br />
          {copy.skills.heading[1]}
        </h2>
        <p className="max-w-[40ch] text-[1.125rem] leading-relaxed text-(--l-muted) lg:pb-4">{copy.skills.lede}</p>
      </div>

      <div className="mt-16 border-t border-(--l-raise) md:mt-20" role="list">
        {skillGroups.map((g, i) => (
          <div
            key={g.name}
            role="listitem"
            data-board-row
            className="group grid gap-5 border-b border-(--l-raise) py-7 transition-colors duration-300 hover:bg-(--l-surface) md:grid-cols-12 md:items-center md:gap-6 md:py-9"
          >
            <div data-group className="flex items-baseline gap-4 md:col-span-4 md:pl-2">
              <span className="l-label l-num">0{i + 1}</span>
              <h3 className="l-display text-[clamp(2rem,3.2vw,3.25rem)] transition-colors duration-300 group-hover:text-(--l-yellow)">{g.name}</h3>
            </div>
            <ul className="flex flex-wrap gap-2.5 md:col-span-8" aria-label={`${g.name} skills`}>
              {g.skills.map((s) => (
                <li
                  key={s}
                  data-flap
                  className="l-flap l-display relative overflow-hidden rounded-[10px] bg-(--l-flap) px-4 pb-2 pt-2.5 text-[clamp(1.375rem,2vw,1.875rem)] transition-colors duration-300 group-hover:bg-(--l-yellow) group-hover:text-(--l-bg)"
                >
                  {s}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <SkillsScene />
    </section>
  );
}
