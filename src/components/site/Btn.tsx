import { Magnetic } from "./motion";

export function Arrow() {
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M2.5 8h10.5M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The rolling-label button: two copies of the label, the twin rolls up on hover. Server-rendered;
 *  only the magnetic pull around it runs in the browser. */
export function Btn({ href, children, ghost, dark, external, cursor }: { href: string; children: string; ghost?: boolean; dark?: boolean; external?: boolean; cursor?: string }) {
  return (
    <Magnetic>
      <a
        href={href}
        className={`l-btn ${ghost ? "l-btn-ghost" : ""} ${dark ? "l-btn-dark" : ""}`}
        data-cursor={cursor}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        <span className="l-roll">
          <span>{children}</span>
          <span aria-hidden>{children}</span>
        </span>
        {!ghost && (
          <span className="l-disc">
            <Arrow />
          </span>
        )}
      </a>
    </Magnetic>
  );
}
