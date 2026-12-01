import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
import App from "./App.jsx";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { lenis } from "./lenis.js";

gsap.registerPlugin(ScrollTrigger);

// On mobile the address bar shows/hides while scrolling and changes the
// viewport height: don't recalculate every pin on that, it causes jumps.
ScrollTrigger.config({ ignoreMobileResize: true });

lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Fonts/images change layout after first paint: recompute pin positions
// once everything is loaded so pinned sections start at the right place.
if (document.readyState === "complete") ScrollTrigger.refresh();
else
  window.addEventListener("load", () => ScrollTrigger.refresh(), {
    once: true,
  });
document.fonts?.ready.then(() => ScrollTrigger.refresh());
