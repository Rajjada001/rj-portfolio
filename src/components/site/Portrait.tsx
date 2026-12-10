import { profile } from "@/content/resume";

// a 1x1 transparent GIF: what narrow screens get instead of the hero cut-out
const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/**
 * The hero's portrait cut-out (background removed), as AVIF with a WebP fallback, at 600 and 940px
 * wide: it shows at about 460px, so 1x screens take the smaller file and 2x screens the larger.
 * Server-rendered. Served only to desktop widths, so phones never download it.
 * Source: assets-src/nagaraju-cut.png (940x1056).
 */
export function Portrait({ className, alt = profile.photo.alt, eager }: { className?: string; alt?: string; eager?: boolean }) {
  const base = profile.photo.cut;
  const media = "(min-width: 1024px)";
  const set = (ext: string) => `${base}-600.${ext} 600w, ${base}-940.${ext} 940w`;
  const sizes = "min(460px, 34vw)";
  return (
    <picture className="contents">
      <source media={media} srcSet={set("avif")} sizes={sizes} type="image/avif" />
      <source media={media} srcSet={set("webp")} sizes={sizes} type="image/webp" />
      <img src={BLANK} alt={alt} width={940} height={1056} loading={eager ? "eager" : "lazy"} decoding="async" className={className} />
    </picture>
  );
}
