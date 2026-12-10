import { contact, copy, projects, projectStatus, type Project } from "@/content/resume";
import { Demo } from "./Demo";
import { Btn } from "./Btn";
import { WorkScene } from "./scenes";

// Server-rendered. The three demos are the approved ones: client components, each in its own chunk.

const VISUAL: Record<Project["id"], { aspect: string }> = {
  stormwatch: { aspect: "aspect-[4/3] md:aspect-video" },
  cdc: { aspect: "aspect-[4/3] md:aspect-[16/10]" },
  platewiz: { aspect: "aspect-[4/5] md:aspect-[16/10]" },
};

function Row({ project, i }: { project: Project; i: number }) {
  const flip = i % 2 === 1;
  const v = VISUAL[project.id];
  const st = projectStatus[project.id];
  return (
    <article data-row aria-labelledby={`${project.id}-h`} className="grid items-center gap-x-6 gap-y-10 lg:grid-cols-12">
      <div className={`lg:col-span-8 ${flip ? "lg:order-2" : ""}`}>
        <div data-frame className={`relative overflow-hidden rounded-[28px] bg-(--l-surface) ${v.aspect}`}>
          <Demo id={project.id} />
        </div>
      </div>
      <div className={`lg:col-span-4 ${flip ? "lg:order-1" : ""}`}>
        <p data-in className="flex items-baseline gap-3">
          <span className="l-display l-num text-[3rem] text-(--l-yellow)">0{i + 1}</span>
          <span className="inline-flex items-center gap-2 font-mono text-[0.8125rem] text-(--l-muted)">
            {st.status.startsWith("Live") && <span aria-hidden className="h-2 w-2 rounded-full bg-(--l-green)" />}
            {st.status}
            {st.links.repo && (
              <>
                {" · Repo: "}
                <a className="underline underline-offset-2" href={st.links.repo} target="_blank" rel="noopener noreferrer">{st.links.repo.replace(/^https?:\/\//, "")}</a>
              </>
            )}
          </span>
        </p>
        <h3 id={`${project.id}-h`} data-in className="l-display mt-3 text-[clamp(2.75rem,4.6vw,4.5rem)]">
          {project.name}
        </h3>
        <p data-in className="mt-3 text-[1.25rem] font-semibold">{project.tagline}</p>
        <p data-in className="mt-4 leading-relaxed text-(--l-muted)">{project.summary}</p>
        <ul data-in className="mt-6 flex flex-wrap gap-2" aria-label={`${project.name} technologies`}>
          {project.tech.map((t) => (
            <li key={t} className="rounded-full bg-(--l-flap) px-4 py-2 text-[0.875rem] font-semibold">
              {t}
            </li>
          ))}
        </ul>
        {st.links.site && (
          <div data-in className="mt-8">
            <Btn href={st.links.site} external cursor="Open">{`See ${project.name}`}</Btn>
          </div>
        )}
      </div>
    </article>
  );
}

export function Work() {
  return (
    <section id="work" aria-labelledby="work-h" className="mx-auto max-w-[1520px] px-[clamp(20px,4vw,64px)] pt-[clamp(120px,14vw,200px)]">
      <div className="flex flex-wrap items-end justify-between gap-8">
        <h2 id="work-h" data-rise-lines className="l-display text-[clamp(3.4rem,8.4vw,9rem)]">
          {copy.work.heading[0]}
          <br />
          {copy.work.heading[1]}
        </h2>
        <p className="max-w-[40ch] text-[1.125rem] leading-relaxed text-(--l-muted) lg:pb-4">{copy.work.lede}</p>
      </div>

      <div className="mt-20 space-y-28 md:mt-28 md:space-y-40">
        {projects.map((p, i) => (
          <Row key={p.id} project={p} i={i} />
        ))}
      </div>

      <div className="mt-24 flex justify-center">
        <Btn href={contact.github} ghost external cursor="Open">{copy.work.more}</Btn>
      </div>
      <WorkScene />
    </section>
  );
}
