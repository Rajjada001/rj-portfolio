import { contact } from "@/content/resume";
import { Magnetic } from "./motion";

export const mailto = `mailto:${contact.email}?subject=${encodeURIComponent("Role at ")}`;

const LINKS = [
  { href: "#experience", label: "Experience" },
  { href: "#work", label: "Work" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
];

export function Nav() {
  return (
    <header id="site-nav" className="group fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex h-[76px] max-w-[1520px] items-center justify-between px-[clamp(20px,4vw,64px)] text-[#f2efe6] transition-colors duration-300 group-[.on-yellow]:text-[#101113]">
        <a href="#top" className="l-mark l-display text-[1.75rem] tracking-[0.01em]" data-cursor="Top">
          <span>Nagaraju Jada</span>
        </a>
        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex gap-9 text-[0.9375rem] font-semibold">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="opacity-80 transition-opacity duration-200 hover:opacity-100">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <Magnetic>
          <a
            href={mailto}
            data-cursor="Email"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#f2efe6] px-5 text-[0.9375rem] font-bold text-[#101113] transition-[background-color,color,transform] duration-300 active:scale-[0.97] group-[.on-yellow]:bg-[#101113] group-[.on-yellow]:text-[#f7c948]"
          >
            Email me
          </a>
        </Magnetic>
      </div>
    </header>
  );
}
