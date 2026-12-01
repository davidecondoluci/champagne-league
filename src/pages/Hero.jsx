import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Button from "../components/Button";
import Navbar from "../components/Navbar";
import { scrollToTarget } from "../lenis.js";

// Funzione per calcolare quanto manca all'evento
const TARGET_DATE = new Date("2026-07-04T00:00:00");

function getTimeLeft() {
  const diff = TARGET_DATE - new Date();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function CountdownUnit({ value, label }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-blue-900/5 p-3 sm:p-4">
      <span className="w-[2ch] text-center text-[clamp(2.25rem,11vw,3rem)] font-medium text-blue-900 tabular-nums md:text-8xl">
        {String(value).padStart(2, "0")}
      </span>
      <span className="text-xs text-blue-900 md:text-sm">{label}</span>
    </div>
  );
}

// FUNZIONE PER GENERARE E SCARICARE IL FILE .ICS
function downloadICS() {
  // Orario evento UTC (modifica se vuoi altro orario)
  const start = "20260704T070000Z"; // 4 luglio 2026, ore 09:00 italiane CEST (07:00 UTC)
  const end = "20260704T190000Z"; // 4 luglio 2026, ore 21:00 italiane CEST (19:00 UTC)
  const icsContent = `
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Il Torneo di calcio a 5//IT
BEGIN:VEVENT
UID:torneo-calcetto-2026@example.com
DTSTAMP:${start}
DTSTART:${start}
DTEND:${end}
SUMMARY:Torneo di calcio a 5 - La Pinetina
DESCRIPTION:Torneo amatoriale da 12 ore a 32 squadre presso il Centro Sportivo La Pinetina Appiano Gentile
LOCATION:Centro Sportivo La Pinetina, Appiano Gentile
END:VEVENT
END:VCALENDAR
  `.trim();

  const blob = new Blob([icsContent], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "torneo-calcetto-2026.ics";
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 0);
}

function wrapLetters(text, extraClass = "") {
  return text.split("").map((char, i) =>
    char === " " ? (
      <span key={i}>&nbsp;</span>
    ) : (
      <span
        key={i}
        className={`hero-letter relative inline-block ${extraClass}`}
      >
        <span className="inline-block">{char}</span>
        <span className="pointer-events-none absolute bottom-full left-0 inline-block">
          {char}
        </span>
      </span>
    ),
  );
}

function Hero() {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft());
  const h1Ref = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const h1 = h1Ref.current;
    if (!h1) return;
    const letters = h1.querySelectorAll(".hero-letter");
    const ctx = gsap.context(() => {
      gsap.set(letters, { yPercent: 100 });
      gsap.to(letters, {
        yPercent: 0,
        ease: "power1.inOut",
        duration: 1,
        stagger: { each: 0.05, from: "random" },
      });
    }, h1);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home"
      className="flex min-h-svh flex-col overflow-hidden bg-white text-blue-900"
    >
      <Navbar />
      <div className="flex flex-1 flex-col items-center justify-center px-4 pb-8 text-center">
        {/* Date badge → testo cliccabile per download ICS */}
        <button
          type="button"
          onClick={downloadICS}
          title="Aggiungi al calendario"
          className="mb-6 inline-flex cursor-pointer items-center bg-[linear-gradient(currentColor,currentColor)] bg-size-[0%_1px] bg-bottom-left bg-no-repeat text-lg text-blue-900 transition-[background-size] duration-300 hover:bg-size-[100%_1px] md:text-xl"
        >
          Sabato, 4 luglio 2026, ore 09:00
        </button>

        {/* Resto invariato */}
        <h1
          ref={h1Ref}
          className="text-[clamp(2.5rem,14.5vw,3.75rem)] md:text-8xl"
        >
          <span className="font-playfair text-grape-800 flex justify-center overflow-hidden italic">
            {wrapLetters("Il Torneo 12h")}
          </span>
          <span className="flex justify-center overflow-hidden text-blue-900">
            {wrapLetters("di calcio a 5")}
          </span>
        </h1>
        <p className="mt-6 text-xl text-blue-900 md:text-2xl">
          Centro Sportivo La Pinetina di Appiano Gentile
        </p>
        <div className="mt-8 grid grid-cols-4 gap-2 sm:gap-4 md:mt-12">
          <CountdownUnit value={timeLeft.days} label="Giorni" />
          <CountdownUnit value={timeLeft.hours} label="Ore" />
          <CountdownUnit value={timeLeft.minutes} label="Minuti" />
          <CountdownUnit value={timeLeft.seconds} label="Secondi" />
        </div>
        <Button
          onClick={() => scrollToTarget("#iscriviti")}
          className="mt-8 bg-blue-900 text-white"
        >
          Come iscriversi
        </Button>
      </div>
    </section>
  );
}

export default Hero;
