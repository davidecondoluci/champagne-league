import { useEffect, useRef } from "react";
import gsap from "gsap";

// padding: V H — wide logos need less H to fill the card; square logos need more.
const partners = [
  {
    src: "/partner/mc.svg",
    alt: "McDonald's",
    href: "https://www.mcdonalds.it",
  },
  {
    src: "/partner/orgoglio-comasco.svg",
    alt: "Orgoglio Comasco",
    href: "https://www.instagram.com/orgoglio_comasco/",
  },
  {
    src: "/partner/brancostore.svg",
    alt: "Branco Store",
    href: "https://www.brancostore.it",
  },
  {
    src: "/partner/bak-pasticceria.svg",
    alt: "BAK Pasticceria",
    href: "https://www.pasticceriabak.com/",
  },
  {
    src: "/partner/fk-pizzeria.svg",
    alt: "FK Pizzeria",
    href: "https://fkpizza.com/laterrazza/",
  },
  {
    src: "/partner/jessico.svg",
    alt: "Jessico",
    href: "http://www.jessico.app/",
  },
  {
    src: "/partner/lariosport.svg",
    alt: "Lario Sport",
    href: "http://www.lariosport.it/",
  },
  {
    src: "/partner/sydney-pasticceria.svg",
    alt: "Sydney Pasticceria",
    href: "https://www.instagram.com/sydney2000.pasticceria.gelato/",
  },
  {
    src: "/partner/wall-street-english.svg",
    alt: "Wall Street English",
    href: "https://www.wallstreetenglish.it/scuola-inglese/como/",
  },
  {
    src: "/partner/le-noir.svg",
    alt: "Le Noir Studio",
    href: "https://www.instagram.com/le_noir_studio_",
  },
  {
    src: "/partner/powsh.svg",
    alt: "Powsh",
    href: "https://powshpet.com/",
  },
  {
    src: "/partner/health-hub.svg",
    alt: "Health Hub",
    href: "https://www.health-hub.it/",
  },
  {
    src: "/partner/primato.svg",
    alt: "Primato",
    href: "https://www.primato.it/",
  },
  {
    src: "/partner/phoenix-agency.svg",
    alt: "Phoenix Agency",
    href: "https://share.google/DWibuk8EXhdciDhxA",
  },
];

const row1 = partners.slice(0, 6);
const row2 = partners.slice(6);

/* Single partner card */
function PartnerCard({ src, alt, padding, href }) {
  const cardRef = useRef(null);

  const handleMouseEnter = () => {
    gsap.to(cardRef.current, {
      scale: 0.92,
      duration: 0.35,
      ease: "power2.out",
    });
  };

  const handleMouseLeave = () => {
    gsap.to(cardRef.current, {
      scale: 1,
      duration: 0.45,
      ease: "power2.out",
    });
  };

  const cardClass =
    "group mx-2 flex h-40 w-40 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-6 md:mx-4 md:h-56 md:w-56";

  const inner = (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className="pointer-events-none h-full w-full object-contain opacity-50 grayscale transition-all duration-500 select-none group-hover:opacity-100 group-hover:grayscale-0 group-active:opacity-100 group-active:grayscale-0"
      draggable={false}
    />
  );

  if (!href) {
    return (
      <div ref={cardRef} className={cardClass} style={{ padding }}>
        {inner}
      </div>
    );
  }

  return (
    <a
      ref={cardRef}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cardClass}
      style={{ padding }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {inner}
    </a>
  );
}

/* Infinite marquee — GSAP modifiers: anima verso un numero enorme, il modifier
   wrappa matematicamente il valore ogni frame → zero reset, zero scatto. */
function MarqueeRow({ items, direction = "left", speed = 32 }) {
  const rowRef = useRef(null);
  const trackRef = useRef(null);
  const tweenRef = useRef(null);

  useEffect(() => {
    const row = rowRef.current;
    const track = trackRef.current;
    if (!row || !track) return;

    let oneSetWidth = 0;
    let lastWidth = 0;
    let visible = true;
    const measure = () => {
      oneSetWidth = track.scrollWidth / 5;
    };

    const raf = requestAnimationFrame(() => {
      measure();
      lastWidth = window.innerWidth;
      // 500 set-widths di distanza → in pratica non finisce mai
      const bigDist = oneSetWidth * 500;

      gsap.set(track, { x: 0 });
      tweenRef.current = gsap.to(track, {
        x: direction === "left" ? -bigDist : bigDist,
        duration: 500 * speed,
        ease: "none",
        modifiers: {
          x: gsap.utils.unitize((x) => {
            const v = parseFloat(x);
            if (!oneSetWidth) return 0;
            // left: 0 → -oneSetWidth → 0 → … (wrapping negativo)
            // right: -oneSetWidth → 0 → … (wrapping positivo)
            return direction === "left"
              ? -(Math.abs(v) % oneSetWidth)
              : (v % oneSetWidth) - oneSetWidth;
          }),
        },
      });
      if (!visible) tweenRef.current.pause();
    });

    // Card size changes at the md breakpoint: re-measure on width changes
    // (ignore the height-only resizes caused by the mobile address bar)
    const onResize = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      measure();
    };
    window.addEventListener("resize", onResize);

    // Don't animate while the section is off-screen (saves CPU/battery)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!tweenRef.current) return;
      if (visible) tweenRef.current.resume();
      else tweenRef.current.pause();
    });
    io.observe(row);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      io.disconnect();
      tweenRef.current?.kill();
    };
  }, [direction, speed]);

  const slowDown = () => tweenRef.current?.timeScale(0.15);
  const speedUp = () => tweenRef.current?.timeScale(1);

  const quintupled = [...items, ...items, ...items, ...items, ...items];

  return (
    <div
      ref={rowRef}
      className="w-full overflow-hidden"
      onMouseEnter={slowDown}
      onMouseLeave={speedUp}
    >
      <div
        ref={trackRef}
        className="flex w-max py-2"
        style={{ willChange: "transform" }}
      >
        {quintupled.map((p, i) => (
          <PartnerCard key={`${p.alt}-${i}`} {...p} />
        ))}
      </div>
    </div>
  );
}

/* Section */
function Partner() {
  return (
    <section
      id="partner"
      className="flex min-h-svh flex-col items-center justify-center overflow-hidden bg-blue-900 py-16 md:py-0"
    >
      <h2 className="mb-12 px-4 text-center text-white">
        <span>I nostri </span>
        <span className="font-playfair italic">Partner</span>
      </h2>

      <div
        className="flex flex-col gap-2"
        style={{ transform: "rotate(-2deg)", margin: "0 -8%" }}
      >
        <MarqueeRow items={row1} direction="left" speed={32} />
        <MarqueeRow items={row2} direction="right" speed={32} />
      </div>
    </section>
  );
}

export default Partner;
