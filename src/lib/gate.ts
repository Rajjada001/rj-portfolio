/** A decorative animation loop runs only when on screen, tab visible, and motion allowed. */
export function shouldRun(inView: boolean, docVisible: boolean, reducedMotion: boolean): boolean {
  return inView && docVisible && !reducedMotion;
}
