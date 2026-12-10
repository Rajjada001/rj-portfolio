/** Copy an email address; resolves "fallback" (never throws) when the Clipboard API is missing or denied. */
export async function copyEmail(email: string, nav: Pick<Navigator, "clipboard"> = navigator): Promise<"copied" | "fallback"> {
  try {
    if (!nav?.clipboard?.writeText) return "fallback";
    await nav.clipboard.writeText(email);
    return "copied";
  } catch {
    return "fallback";
  }
}
