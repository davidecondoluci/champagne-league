import { useState, useEffect, useRef, useCallback } from "react";
import gsap from "gsap";
import { lenis, scrollToTarget } from "../lenis.js";

const links = [
  { label: "Dettagli", href: "#dettagli" },
  { label: "Premi", href: "#premi" },
  { label: "Pacchetti", href: "#pacchetti" },
  { label: "Giornata", href: "#giornata" },
  { label: "Partner", href: "#partner" },
  { label: "Iscriviti", href: "#iscriviti" },
  { label: "Storia", href: "#storia" },
  { label: "Divise", href: "#divise" },
  { label: "Gallery", href: "#gallery" },
  { label: "Contatti", href: "#contatti" },
];

function NavLink({ label, href, onClick, large }) {
  const itemRef = useRef(null);

  const handleMouseOver = useCallback((e) => {
    if (window.matchMedia("(hover: none)").matches) return;
    const item = itemRef.current;
    if (!item) return;

    const visibleSpans = item.querySelectorAll("[data-nav='visible'] span");
    const hiddenSpans = item.querySelectorAll("[data-nav='hidden'] span");
    const hiddenContainer = item.querySelector("[data-nav='hidden']");

    if (!gsap.isTweening(visibleSpans) && item.classList.contains("hovered")) {
      item.classList.remove("hovered");
    }

    if (e.target.classList.contains("letter")) {
      item.classList.add("hovered");
      const indexHover = Array.from(e.target.parentNode.children).indexOf(
        e.target,
      );

      gsap.set(hiddenContainer, { opacity: 1 });
      gsap.to(visibleSpans, {
        yPercent: 100,
        ease: "back.out(2)",
        duration: 0.6,
        stagger: { each: 0.023, from: indexHover },
      });
      gsap.set([visibleSpans, hiddenSpans], { pointerEvents: "none" });
      gsap.to(hiddenSpans, {
        yPercent: 100,
        ease: "back.out(2)",
        duration: 0.6,
        stagger: { each: 0.023, from: indexHover },
        onComplete: () => {
          gsap.set(visibleSpans, { clearProps: "all" });
          gsap.set(hiddenSpans, { clearProps: "all" });
          gsap.set(hiddenContainer, { clearProps: "opacity" });
          item.classList.remove("hovered");
        },
      });
    }
  }, []);

  const letters = label.split("").map((char, i) =>
    char === " " ? (
      <span key={i}>&nbsp;</span>
    ) : (
      <span key={i} className="letter inline-block will-change-transform">
        {char}
      </span>
    ),
  );

  return (
    <li>
      <a
        ref={itemRef}
        href={href}
        className={`block cursor-pointer ${large ? "text-4xl" : "text-base"} text-blue-900`}
        onMouseOver={handleMouseOver}
        onClick={(e) => {
          if (href.startsWith("#")) {
            e.preventDefault();
            // Close the menu first (re-enables scrolling), then scroll
            onClick?.();
            requestAnimationFrame(() => scrollToTarget(href));
            return;
          }
          onClick?.();
        }}
      >
        <span className="relative -mb-[0.2em] block overflow-hidden pb-[0.2em]">
          <span
            data-nav="hidden"
            className="pointer-events-none absolute bottom-full left-0 opacity-0"
          >
            {letters}
          </span>
          <span data-nav="visible" className="block">
            {letters}
          </span>
        </span>
      </a>
    </li>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);
  const overlayRef = useRef(null);

  // Lock page scroll while the full-screen menu is open
  useEffect(() => {
    if (!open) return;
    lenis.stop();
    document.documentElement.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      lenis.start();
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Animate overlay open/close
  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    if (open) {
      gsap.fromTo(
        overlay,
        { autoAlpha: 0, y: -20 },
        { autoAlpha: 1, y: 0, duration: 0.35, ease: "power3.out" },
      );
    } else {
      gsap.to(overlay, {
        autoAlpha: 0,
        y: -20,
        duration: 0.25,
        ease: "power3.in",
      });
    }
  }, [open]);

  const navTextColor = "text-blue-900";

  return (
    <>
      <nav className="relative z-50 flex items-center justify-between px-4 py-4 md:px-8">
        {/* Logo */}
        <a href="#home" aria-label="Champagne League">
          <img
            src="/logo.svg"
            alt="Champagne League"
            width="48"
            height="48"
            className="h-12 w-auto"
          />
        </a>

        {/* Desktop links — hidden on mobile/tablet */}
        <ul className="hidden items-center gap-6 lg:flex">
          {links.map((link) => (
            <NavLink key={link.href} label={link.label} href={link.href} />
          ))}
        </ul>

        {/* Hamburger — mobile & tablet only */}
        <button
          type="button"
          className={`flex cursor-pointer items-center transition-opacity hover:opacity-60 lg:hidden ${navTextColor}`}
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Chiudi menu" : "Apri menu"}
          aria-expanded={open}
        >
          <span
            className="material-symbols-rounded"
            style={{ fontSize: "1.75rem" }}
          >
            {open ? "close" : "menu"}
          </span>
        </button>
      </nav>

      {/* Full-page overlay menu */}
      <div
        ref={overlayRef}
        data-lenis-prevent
        className="fixed inset-0 z-40 flex flex-col items-end overflow-y-auto overscroll-contain bg-white py-24 pr-4 lg:hidden"
        style={{ visibility: "hidden", opacity: 0 }}
      >
        <ul className="my-auto flex flex-col items-end gap-4">
          {links.map((link) => (
            <NavLink
              key={link.href}
              label={link.label}
              href={link.href}
              large
              onClick={() => setOpen(false)}
            />
          ))}
        </ul>
      </div>
    </>
  );
}

export default Navbar;
