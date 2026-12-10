"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { contact, profile } from "@/content/resume";
import { getLenis } from "./motion";

type Link = { href: string; label: string };

/** The icon: a yellow disc with three bars that move like a live meter (styles: .l-burger in globals.css). */
function Disc() {
  return (
    <span aria-hidden className="l-burger-disc">
      <span />
      <span />
      <span />
    </span>
  );
}
const noop = () => () => {};

/**
 * Below lg: a live-disc icon that opens a full-screen overlay with the sections, large, and the contact
 * links, small. The overlay fades in over 200ms while its close button, a twin of the icon in the same
 * spot, turns into an X. With reduced motion, none of it moves (the global rule zeroes it).
 * The page is locked while it is open; focus moves in, stays in, and returns to the button.
 * The overlay is portalled to <body>: the nav's backdrop-filter would otherwise trap a fixed child.
 */
export function MobileMenu({ links, mailto }: { links: Link[]; mailto: string }) {
  const [open, setOpen] = useState(false);
  // true in the browser, false while server-rendering (the portal needs document.body)
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLAnchorElement>(null);
  const restore = useRef(true);
  // the close button, a twin of the icon in the same spot, turns into an X a frame after opening
  const [crossed, setCrossed] = useState(false);
  const openMenu = () => {
    setOpen(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setCrossed(true)));
  };

  const close = useCallback((returnFocus = true) => {
    restore.current = returnFocus;
    setCrossed(false);
    setOpen(false);
  }, []);

  // lock the page, move focus in; on close, unlock and hand focus back
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const btn = button.current;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    getLenis()?.stop();
    // everything behind the menu is inert while it is open, so focus cannot leave it
    const behind = [...document.body.children].filter((el) => el.id !== "mobile-menu" && !el.hasAttribute("inert")) as HTMLElement[];
    behind.forEach((el) => (el.inert = true));
    first.current?.focus();
    return () => {
      behind.forEach((el) => (el.inert = false));
      html.style.overflow = prev;
      getLenis()?.start();
      if (restore.current) btn?.focus({ preventScroll: true });
      restore.current = true;
    };
  }, [open]);

  // Escape closes; Tab cycles inside the menu
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>("a[href], button")];
      if (!items.length) return;
      const a = items[0];
      const z = items[items.length - 1];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open, close]);

  // a section link: close, then scroll there once the page is unlocked (through Lenis when it runs)
  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const target = document.querySelector<HTMLElement>(href);
    close(false);
    requestAnimationFrame(() => {
      if (!target) return;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(target); // Lenis honours the page's scroll-padding-top (88px) itself
      else target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      history.replaceState(null, "", href);
      // keyboard users land where they were sent
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  };

  const small = "inline-flex min-h-11 min-w-11 items-center text-[0.9375rem] font-semibold text-(--l-muted) hover:text-(--l-text)";

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label="Open menu"
        onClick={openMenu}
        className="l-burger lg:hidden"
      >
        <Disc />
      </button>
      {mounted &&
        createPortal(
          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            inert={!open}
            onClick={(e) => {
              if (!(e.target as Element).closest("a, button")) close();
            }}
            className={`lab fixed inset-0 z-[80] flex flex-col bg-(--l-bg) px-[clamp(20px,4vw,64px)] pb-8 lg:hidden ${
              open ? "visible opacity-100 [transition:opacity_200ms_ease]" : "invisible opacity-0 [transition:opacity_200ms_ease,visibility_0s_linear_200ms]"
            }`}
          >
            <div ref={panel} className="flex min-h-full flex-col">
              {/* the header's own row, so the close button sits exactly where the icon was and turns in place */}
              <div className="flex h-[76px] shrink-0 items-center justify-between">
                <span aria-hidden className="l-mark l-display text-[1.75rem] tracking-[0.01em]">
                  <span>{profile.name}</span>
                </span>
                <div className="flex items-center gap-2">
                  <button type="button" aria-label="Close menu" onClick={() => close()} className={`l-burger ${crossed ? "is-x" : ""}`}>
                    <Disc />
                  </button>
                </div>
              </div>
              <nav aria-label="Sections" className="my-auto py-8">
                <ul className="space-y-1">
                  {links.map((l, i) => (
                    <li key={l.href}>
                      <a
                        ref={i === 0 ? first : undefined}
                        href={l.href}
                        onClick={(e) => go(e, l.href)}
                        className="l-display inline-flex min-h-11 items-center text-[clamp(3.25rem,15vw,6rem)] transition-colors duration-200 hover:text-(--l-yellow) focus-visible:text-(--l-yellow)"
                      >
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <ul className="flex shrink-0 flex-wrap gap-x-6 border-t border-(--l-raise) pt-4">
                <li>
                  <a className={small} href={mailto}>Email</a>
                </li>
                <li>
                  <a className={small} href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                </li>
                <li>
                  <a className={small} href={contact.github} target="_blank" rel="noopener noreferrer">GitHub</a>
                </li>
              </ul>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
