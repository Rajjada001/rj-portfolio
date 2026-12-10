import { profile } from "@/content/resume";

// a 1x1 transparent GIF: what narrow screens get instead of the hero cut-out
const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/**
 * The portrait, as AVIF with a WebP fallback, at the size it is shown. Server-rendered.
 * `cut` is the hero's cut-out (background removed); it is served only to desktop widths, so phones
 * never download it. `face` is the round crop used in the footer.
 */
export function Portrait({ kind, className, alt = profile.photo.alt, eager }: { kind: "cut" | "face"; className?: string; alt?: string; eager?: boolean }) {
  const base = profile.photo[kind];
  const [w, h] = kind === "cut" ? [350, 393] : [160, 160];
  const media = kind === "cut" ? "(min-width: 1024px)" : undefined;
  return (
    <picture className="contents">
      <source media={media} srcSet={`${base}.avif`} type="image/avif" />
      <source media={media} srcSet={`${base}.webp`} type="image/webp" />
      <img src={media ? BLANK : `${base}.webp`} alt={alt} width={w} height={h} loading={eager ? "eager" : "lazy"} decoding="async" className={className} />
    </picture>
  );
}
