// The motion runtime: GSAP with its scroll plugins, and Lenis. Nothing on the first screen needs it, so
// it is never part of the page's first JavaScript: motion.tsx imports it once the page has loaded and
// the browser is idle, and every scene, the smooth scroll and the cursor wait for that one promise.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText, Lenis };
export type Runtime = { gsap: typeof gsap; ScrollTrigger: typeof ScrollTrigger; SplitText: typeof SplitText; Lenis: typeof Lenis };
