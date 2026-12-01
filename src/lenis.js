import Lenis from "lenis";
import "lenis/dist/lenis.css";

// Lenis smooths wheel/trackpad scrolling only: touch devices keep native
// scrolling (syncTouch is off by default), so it is safe to run everywhere.
// It must always be driven by a RAF loop (see main.jsx), otherwise wheel
// events get swallowed on touch-screen laptops and scrollTo() does nothing.
export const lenis = new Lenis();

// Smooth scroll helper usable from any component (anchors, buttons, "back to top")
export function scrollToTarget(target) {
  lenis.scrollTo(target, { offset: 0 });
}
