// One motion vocabulary for the whole site.
export const ease = {
  out: [0.22, 1, 0.36, 1] as const, // reveals
  inOut: [0.65, 0, 0.35, 1] as const, // scene changes
};

export const dur = { fast: 0.18, base: 0.5, slow: 0.9, count: 1.6 };

export const spring = {
  press: { type: "spring", stiffness: 520, damping: 30 } as const,
  soft: { type: "spring", stiffness: 160, damping: 22 } as const,
};

/** Staggered entrance: heading → text → picture, 70ms apart, rising 24px. */
export const rise = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: dur.base, ease: ease.out, delay: i * 0.07 } }),
};
