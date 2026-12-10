import { contact, profile, projects } from "@/content/resume";
import credits from "../../../public/assets/credits.json";
import { Portrait } from "./Portrait";

const SECTIONS = [
  { href: "#experience", label: "Experience" },
  { href: "#work", label: "Work" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
];

const live = projects.find((p) => p.href);
const ELSEWHERE = [
  { href: `mailto:${contact.email}`, label: "Email" },
  { href: contact.linkedin, label: "LinkedIn", external: true },
  { href: contact.github, label: "GitHub", external: true },
  ...(live?.href ? [{ href: live.href, label: live.name, external: true }] : []),
];

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="font-mono text-[0.75rem] font-medium uppercase tracking-[0.14em] text-(--l-muted)">
        <span className="text-(--l-yellow)">{"//"}</span> {title}
      </p>
      <div className="mt-5">{children}</div>
    </div>
  );
}

/** The page's last screen: who, where to go next, how the site was made, and the credits. */
export function Footer() {
  const year = new Date(process.env.BUILD_DATE as string).getFullYear();
  const name = profile.name.toUpperCase();
  return (
    <footer className="relative isolate overflow-hidden bg-(--l-bg) px-[clamp(20px,4vw,64px)] pt-[clamp(72px,9vw,128px)] text-(--l-text)">
      <div aria-hidden className="l-grid-wrap l-grid-foot absolute inset-0 -z-10">
        <div className="l-grid absolute inset-0" />
      </div>

      <div className="mx-auto grid max-w-[1520px] gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-5">
            <Portrait kind="face" alt="" className="h-16 w-16 rounded-full object-cover ring-2 ring-(--l-yellow) ring-offset-4 ring-offset-(--l-bg)" />
            <div>
              <p className="l-display text-[2.25rem]">{profile.name}</p>
              <p className="mt-1 text-[0.9375rem] text-(--l-muted)">{profile.role}</p>
            </div>
          </div>
          <p className="mt-8 flex items-center gap-3 text-[0.9375rem] font-semibold">
            <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-(--l-green)" />
            {profile.status} · {profile.location}
          </p>
          <a
            href={`mailto:${contact.email}`}
            className="mt-3 inline-block text-[clamp(1.125rem,1.6vw,1.375rem)] font-bold underline decoration-(--l-yellow) decoration-2 underline-offset-[0.25em] transition-colors duration-200 hover:text-(--l-yellow)"
          >
            {contact.email}
          </a>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 lg:col-span-4">
          <Column title="On this page">
            <ul className="space-y-3 text-[1.0625rem] font-semibold">
              {SECTIONS.map((l) => (
                <li key={l.href}>
                  <a className="l-foot-link" href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          </Column>
          <Column title="Elsewhere">
            <ul className="space-y-3 text-[1.0625rem] font-semibold">
              {ELSEWHERE.map((l) => (
                <li key={l.label}>
                  <a className="l-foot-link" href={l.href} {...(l.external ? ext : {})}>
                    {l.label}
                    {l.external && <span aria-hidden className="ml-1 text-(--l-muted)">↗</span>}
                  </a>
                </li>
              ))}
            </ul>
          </Column>
        </nav>

        <div className="md:col-span-2 lg:col-span-3">
          <Column title="This site">
            <p className="text-[0.9375rem] leading-relaxed text-(--l-muted)">
              Designed and built by hand with Next.js, GSAP and a little raw WebGL. A static page: no trackers, no cookies, and the
              motion waits until the words have arrived.
            </p>
          </Column>
        </div>
      </div>

      {/* the closing wordmark: decorative (the name is above), letters give under the pointer */}
      <p aria-hidden className="l-display l-foot-name mx-auto mt-[clamp(64px,8vw,120px)] max-w-[1520px] select-none whitespace-nowrap">
        {[...name].map((c, i) => (
          <span key={i} style={{ "--i": i } as React.CSSProperties}>
            {c === " " ? "\u00a0" : c}
          </span>
        ))}
      </p>

      <div className="relative mx-auto flex max-w-[1520px] flex-wrap items-start justify-between gap-x-8 gap-y-4 border-t border-(--l-raise) py-6 text-[0.875rem] text-(--l-muted)">
        <p>
          © {year} {profile.name}
        </p>
        <details className="l-credits max-w-[60ch] text-[0.8125rem]">
          <summary className="cursor-pointer font-semibold text-(--l-text)">Picture credits</summary>
          <ul className="mt-3 space-y-1">
            {credits.map((c) => (
              <li key={c.file}>
                <a className="underline decoration-(--l-raise) underline-offset-[0.2em] hover:text-(--l-text)" href={c.page} {...ext}>
                  {c.title.length > 52 ? `${c.title.slice(0, 50)}…` : c.title}
                </a>{" "}
                · {c.license}, via {c.via}
              </li>
            ))}
          </ul>
          <p className="mt-2">Company logos are trademarks of their owners, shown to name past and present employers.</p>
        </details>
        <a className="font-semibold text-(--l-text) hover:text-(--l-yellow)" href="#top">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
