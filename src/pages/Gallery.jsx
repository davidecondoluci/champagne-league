import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Intrinsic sizes let the browser reserve space before the images load,
// so the horizontal scroll distance is correct from the first paint.
const images = [
  { src: "/gallery/1.webp", w: 900, h: 600 },
  { src: "/gallery/2.webp", w: 900, h: 1350 },
  { src: "/gallery/3.webp", w: 900, h: 600 },
  { src: "/gallery/4.webp", w: 900, h: 1350 },
  { src: "/gallery/5.webp", w: 900, h: 1350 },
  { src: "/gallery/6.webp", w: 900, h: 1350 },
  { src: "/gallery/7.webp", w: 900, h: 1350 },
  { src: "/gallery/8.webp", w: 900, h: 1350 },
  { src: "/gallery/9.webp", w: 900, h: 1350 },
  { src: "/gallery/10.webp", w: 900, h: 600 },
  { src: "/gallery/11.webp", w: 900, h: 600 },
  { src: "/gallery/12.webp", w: 900, h: 600 },
  { src: "/gallery/13.webp", w: 900, h: 600 },
  { src: "/gallery/14.webp", w: 900, h: 1350 },
  { src: "/gallery/15.webp", w: 900, h: 1350 },
  { src: "/gallery/16.webp", w: 900, h: 1350 },
  { src: "/gallery/17.webp", w: 900, h: 1350 },
  { src: "/gallery/18.webp", w: 900, h: 600 },
  { src: "/gallery/19.webp", w: 900, h: 1350 },
  { src: "/gallery/20.webp", w: 900, h: 600 },
  { src: "/gallery/21.webp", w: 900, h: 1350 },
  { src: "/gallery/22.webp", w: 900, h: 600 },
  { src: "/gallery/23.webp", w: 900, h: 1350 },
  { src: "/gallery/24.webp", w: 900, h: 600 },
];

// Deterministic pseudo-random in [0, 1): same layout on every render/visit
const rand = (i, seed) => {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const getViewport = () => ({
  w: window.innerWidth,
  h: window.innerHeight,
});

/* Free "collage" layout: photos are placed left → right at random heights,
   each one in the first free spot (no overlaps), so they spread over the
   whole screen height instead of sitting on fixed rows. */
function computeLayout({ w: vw, h: vh }) {
  const mobile = vw < 768;
  const padY = mobile ? 32 : 48; // free space above/below
  const gap = mobile ? 14 : 28; // minimum distance between photos
  const top = padY;
  const bottom = vh - padY;
  const placed = [];
  let cursor = 0;

  const items = images.map((img, i) => {
    const portrait = img.h > img.w;
    const ratio = img.w / img.h;
    // Size from the viewport height (+ a width cap on phones)
    let h = portrait
      ? vh * (mobile ? 0.34 : 0.44) * (0.85 + rand(i, 1) * 0.3)
      : vh * (mobile ? 0.24 : 0.32) * (0.85 + rand(i, 1) * 0.3);
    let w = h * ratio;
    const maxW = mobile ? vw * 0.72 : vw * 0.34;
    if (w > maxW) {
      w = maxW;
      h = w / ratio;
    }
    h = Math.min(h, bottom - top);
    w = h * ratio;

    const fits = (x, y) =>
      placed.every(
        (r) =>
          x + w + gap <= r.x ||
          x >= r.x + r.w + gap ||
          y + h + gap <= r.y ||
          y >= r.y + r.h + gap,
      );

    // Start a bit after the previous photo, then slide right until a
    // random height has room
    let x = cursor + rand(i, 2) * gap * 3;
    let y = null;
    for (let guard = 0; guard < 400 && y === null; guard++) {
      for (let k = 0; k < 10; k++) {
        const cy = top + rand(i * 10 + k, 3 + guard) * (bottom - top - h);
        if (fits(x, cy)) {
          y = cy;
          break;
        }
      }
      if (y === null) x += gap;
    }
    if (y === null) y = top;

    const rect = { x, y, w, h };
    placed.push(rect);
    cursor = x + w * (0.25 + rand(i, 4) * 0.35);
    return { ...rect, rotate: (rand(i, 5) - 0.5) * 8 }; // ±4°
  });

  const width = Math.max(...items.map((r) => r.x + r.w));
  return { items, width };
}

function Gallery() {
  const sectionRef = useRef(null);
  const containerRef = useRef(null);
  const [viewport, setViewport] = useState(getViewport);
  const layout = useMemo(() => computeLayout(viewport), [viewport]);

  // Recompute on real resizes (width change), not on the mobile address bar
  useEffect(() => {
    let lastW = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      setViewport(getViewport());
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // New layout → new scroll distance
  useEffect(() => {
    ScrollTrigger.refresh();
  }, [layout]);

  useEffect(() => {
    const container = containerRef.current;
    const section = sectionRef.current;
    if (!container || !section) return;

    const ctx = gsap.context(() => {
      const medias = container.querySelectorAll(".gallery-media");

      gsap.set(medias, { scale: 0.92, opacity: 0, force3D: true });

      const getDistance = () =>
        container.scrollWidth - document.documentElement.clientWidth;

      const scrollTween = gsap.to(container, {
        x: () => -getDistance(),
        ease: "none",
        force3D: true,
        scrollTrigger: {
          trigger: section,
          pin: true,
          anticipatePin: 1,
          scrub: 1,
          end: () => "+=" + getDistance(),
          invalidateOnRefresh: true,
        },
      });

      medias.forEach((media) => {
        gsap.to(media, {
          opacity: 1,
          scale: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: media,
            containerAnimation: scrollTween,
            start: "left 95%",
            end: "left 65%",
            scrub: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="gallery"
      className="relative h-svh w-full overflow-hidden bg-white"
    >
      {/* Background title */}
      <h2
        className="font-playfair pointer-events-none absolute inset-0 flex items-center justify-center whitespace-nowrap text-blue-900/5 italic select-none"
        style={{ fontSize: "24vw" }}
      >
        Gallery
      </h2>

      {/* Horizontal scroll — all screens */}
      <div
        ref={containerRef}
        className="h-full w-max px-[110vw] will-change-transform"
      >
        <div className="relative h-full" style={{ width: layout.width }}>
          {images.map(({ src, w, h }, i) => {
            const r = layout.items[i];
            return (
              <div
                key={src}
                className="absolute"
                style={{
                  left: r.x,
                  top: r.y,
                  width: r.w,
                  height: r.h,
                  transform: `rotate(${r.rotate.toFixed(1)}deg)`,
                }}
              >
                <img
                  src={src}
                  width={w}
                  height={h}
                  alt={`Foto ${i + 1}`}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="gallery-media block h-full w-full rounded-2xl object-cover"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Gallery;
