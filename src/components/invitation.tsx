"use client";

import { MapPin, Volume2, VolumeX } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { LanguageSwitch } from "@/components/language-switch";
import { PhotoGallery } from "@/components/photo-gallery";
import { MAPS_URL, WEDDING_AT, copy, type Language } from "@/lib/copy";
import { HERO_PORTRAIT } from "@/lib/photos";

const ease = [0.22, 1, 0.36, 1] as const;
const UNIT_GLOSS = ["Days", "Hours", "Minutes", "Seconds"] as const;
const ink = "text-[#4A2230]";
const heading = "text-[#A85D68]";

function face(language: Language) {
  if (language === "my") return "font-padauk";
  if (language === "ja") return "font-mincho";
  return "font-serif";
}

function accompanyingCount(value: string) {
  return value
    .split(/,|၊|&|နှင့်|\n/)
    .map((name) => name.trim())
    .filter((name) => name.length > 0).length;
}

function useCountdown(target: string) {
  const [parts, setParts] = useState<[number, number, number, number] | null>(null);

  useEffect(() => {
    const tick = () => {
      const distance = Math.max(0, new Date(target).getTime() - Date.now());
      setParts([
        Math.floor(distance / 86400000),
        Math.floor((distance % 86400000) / 3600000),
        Math.floor((distance % 3600000) / 60000),
        Math.floor((distance % 60000) / 1000),
      ]);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [target]);

  return parts;
}

function pillScallop(x: number, y: number, w: number, h: number, amp: number, step: number) {
  const r = w / 2;
  const cx = x + r;
  const top = y + r;
  const bot = y + h - r;
  const arcSteps = Math.max(8, Math.round((Math.PI * r) / step));
  const sideSteps = Math.max(2, Math.round((bot - top) / step));
  const pts: { x: number; y: number; nx: number; ny: number }[] = [];
  for (let i = 0; i <= arcSteps; i++) {
    const a = Math.PI + (i / arcSteps) * Math.PI;
    pts.push({ x: cx + r * Math.cos(a), y: top + r * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) });
  }
  for (let i = 1; i <= sideSteps; i++) {
    pts.push({ x: x + w, y: top + ((bot - top) * i) / sideSteps, nx: 1, ny: 0 });
  }
  for (let i = 1; i <= arcSteps; i++) {
    const a = (i / arcSteps) * Math.PI;
    pts.push({ x: cx + r * Math.cos(a), y: bot + r * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) });
  }
  for (let i = 1; i < sideSteps; i++) {
    pts.push({ x, y: bot - ((bot - top) * i) / sideSteps, nx: -1, ny: 0 });
  }
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const mx = (a.x + b.x) / 2 + ((a.nx + b.nx) / 2) * amp;
    const my = (a.y + b.y) / 2 + ((a.ny + b.ny) / 2) * amp;
    d += ` Q ${mx.toFixed(2)} ${my.toFixed(2)} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
  }
  return { d, pts };
}

function HeroPortraitMist({ children, reduce }: { children: ReactNode; reduce: boolean | null }) {
  return (
    <motion.div
      className="relative"
      initial={reduce ? { opacity: 1, filter: "blur(0px)" } : { opacity: 0, filter: "blur(8px)" }}
      animate={{ opacity: 1, filter: "blur(0px)" }}
      transition={{ duration: reduce ? 0 : 1.5, ease: "easeOut" }}
    >
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-x-[10%] inset-y-[6%] rounded-[999px]"
        animate={
          reduce
            ? undefined
            : {
                boxShadow: [
                  "0 0 16px 2px rgba(183,110,121,0.28)",
                  "0 0 34px 10px rgba(201,133,152,0.5)",
                  "0 0 16px 2px rgba(183,110,121,0.28)",
                ],
              }
        }
        transition={reduce ? undefined : { duration: 5.6, repeat: Infinity, ease: "easeInOut" }}
      />
      {children}
      {reduce ? null : (
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {[
            { left: "6%", top: "16%", delay: 0.2, duration: 7.6, drift: 12 },
            { left: "76%", top: "28%", delay: 1.3, duration: 8.4, drift: -11 },
            { left: "14%", top: "70%", delay: 0.7, duration: 9.1, drift: 8 },
            { left: "68%", top: "62%", delay: 1.9, duration: 7.8, drift: -9 },
          ].map((petal) => (
            <motion.span
              key={petal.left}
              className="absolute"
              style={{ left: petal.left, top: petal.top }}
              animate={{
                y: [6, -16, 4, -8],
                x: [0, petal.drift, petal.drift * -0.35, 0],
                rotate: [-8, 16, -6, 10],
                opacity: [0.35, 0.9, 0.5, 0.4],
              }}
              transition={{ duration: petal.duration, delay: petal.delay, repeat: Infinity, ease: "easeInOut" }}
            >
              <svg viewBox="-8 -8 16 16" className="h-2.5 w-2.5">
                <Blossom x={0} y={0} s={0.55} />
              </svg>
            </motion.span>
          ))}
        </div>
      )}
    </motion.div>
  );
}

function ScallopedPortrait({
  src,
  alt,
  reduce,
  calm = false,
  living = false,
  className = "h-[300px] w-[220px] sm:h-[332px] sm:w-[244px]",
}: {
  src: string;
  alt: string;
  reduce: boolean | null;
  calm?: boolean;
  living?: boolean;
  className?: string;
}) {
  const lace = pillScallop(16, 16, 188, 268, 5.5, 11);
  const inner = pillScallop(22, 22, 176, 256, 3.2, 9);
  const still = living || calm || reduce;
  const frame = (
    <>
      <div className="absolute inset-x-[7.2%] inset-y-[5.4%] overflow-hidden rounded-[999px]">
        {still ? (
          <img src={src} alt={alt} className="h-full w-full object-cover object-top" />
        ) : (
          <motion.img
            src={src}
            alt={alt}
            className="h-full w-full object-cover object-top"
            initial={{ scale: 1.04 }}
            animate={{ scale: [1.04, 1.08, 1.04] }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </div>
      <svg viewBox="0 0 220 300" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
        <path d={lace.d} fill="none" stroke="#C98996" strokeWidth="1.15" />
        <path d={inner.d} fill="none" stroke="#E7C2CC" strokeWidth="0.7" />
        {lace.pts.filter((_, index) => index % 2 === 0).map((point, index) => (
          <circle key={index} cx={point.x.toFixed(2)} cy={point.y.toFixed(2)} r="0.85" fill="#B76E79" opacity="0.55" />
        ))}
      </svg>
    </>
  );
  if (!living) {
    return <div className={`relative mx-auto mt-3 ${className}`}>{frame}</div>;
  }
  return (
    <motion.div
      className={`relative mx-auto mt-3 ${className}`}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.8, ease: "easeOut" }}
    >
      {frame}
    </motion.div>
  );
}

function SideVine({ mirror = false }: { mirror?: boolean }) {
  return (
    <svg
      viewBox="0 0 52 240"
      className={`pointer-events-none absolute top-[30%] h-[36%] w-9 sm:w-11 ${mirror ? "right-0 -scale-x-100" : "left-0"}`}
      aria-hidden
    >
      <path d="M10 6c12 36 4 58 18 86 10 22 2 48 14 74" stroke="#C7D8C8" strokeWidth="1.15" fill="none" />
      <path d="M18 52c14-10 22-2 14 12-12 0-18-2-14-12z" fill="#D5E6D6" opacity="0.9" />
      <path d="M22 108c12-8 20-2 12 10-10 0-16-2-12-10z" fill="#E7C9D4" />
      <path d="M26 164c14-8 20 2 10 12-10 0-16-2-10-12z" fill="#C9DDD0" />
      <Blossom x={24} y={78} s={0.55} />
      <Blossom x={28} y={138} s={0.42} />
    </svg>
  );
}

function BotanicalCorner({ mirror = false }: { mirror?: boolean }) {
  const wash = mirror ? "corner-wash-r" : "corner-wash-l";
  return (
    <svg
      viewBox="0 0 280 360"
      className={`pointer-events-none absolute top-0 h-auto w-[36%] max-w-[190px] ${mirror ? "right-0 -scale-x-100" : "left-0"}`}
      aria-hidden
    >
      <defs>
        <filter id={wash} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="1.15" />
        </filter>
      </defs>
      <g filter={`url(#${wash})`} opacity="0.95">
        <ellipse cx="34" cy="40" rx="84" ry="62" fill="#F4C3D2" />
        <ellipse cx="16" cy="108" rx="58" ry="44" fill="#D7EAD8" />
        <ellipse cx="96" cy="62" rx="40" ry="30" fill="#F8D5E2" />
      </g>
      <path d="M6 18C42 36 36 78 78 86c28 6 34-18 62-8" stroke="#C7D8C8" strokeWidth="1.2" fill="none" />
      <path d="M22 70c18-16 28-8 24 10-16 2-28-2-24-10z" fill="#D5E6D6" opacity="0.9" />
      <path d="M48 40c16-10 26-2 18 14-14 0-24-4-18-14z" fill="#E7C9D4" />
      <path d="M70 96c14 12 28 6 22-10-16-2-26 2-22 10z" fill="#C9DDD0" />
      <path d="M96 58c12-14 28-8 22 8-14 4-24 2-22-8z" fill="#F0C9D6" />
      <Blossom x={30} y={46} s={1.55} />
      <Blossom x={86} y={28} s={1.15} />
      <Blossom x={124} y={78} s={0.9} />
      <Blossom x={48} y={118} s={0.85} />
    </svg>
  );
}

function Hydrangea({ x, y, s = 1, color }: { x: number; y: number; s?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="-7" r="5.2" fill={color} opacity="0.82" />
      <circle cx="6.4" cy="-2.2" r="5" fill={color} opacity="0.74" />
      <circle cx="4" cy="5.6" r="4.8" fill={color} opacity="0.8" />
      <circle cx="-4" cy="5.4" r="5" fill={color} opacity="0.7" />
      <circle cx="-6.2" cy="-2" r="4.6" fill={color} opacity="0.76" />
      <circle r="2.1" fill="#F4E7EE" />
    </g>
  );
}

function GardenWash({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 540 150" className="pointer-events-none block h-[118px] w-full sm:h-[132px]" aria-hidden>
      <defs>
        <filter id={id} x="-10%" y="-20%" width="120%" height="150%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      <g filter={`url(#${id})`}>
        <ellipse cx="70" cy="128" rx="120" ry="46" fill="#F6D5E0" opacity="0.85" />
        <ellipse cx="470" cy="132" rx="130" ry="48" fill="#E9D5EA" opacity="0.7" />
        <ellipse cx="270" cy="146" rx="160" ry="28" fill="#F8E4EA" opacity="0.8" />
        <ellipse cx="40" cy="118" rx="70" ry="26" fill="#E4F0E5" opacity="0.7" />
        <ellipse cx="500" cy="116" rx="74" ry="28" fill="#E4F0E5" opacity="0.65" />
      </g>
      <path d="M18 124c24-18 40-8 36 12" fill="#D5E6D6" />
      <path d="M86 118c18-16 34-4 22 14-16 0-28-4-22-14z" fill="#C9DDD0" />
      <path d="M430 116c20-18 36-6 24 14-18 2-30-4-24-14z" fill="#D7E8D8" />
      <path d="M492 120c16 14 34 4 18-12-16 0-24 4-18 12z" fill="#E7C9D4" />
      <Hydrangea x={48} y={96} s={1.35} color="#F4C9D6" />
      <Hydrangea x={92} y={108} s={1.05} color="#E7D0E4" />
      <Hydrangea x={128} y={118} s={0.85} color="#F7DDE6" />
      <Hydrangea x={168} y={124} s={0.7} color="#F3D3DE" />
      <Hydrangea x={372} y={124} s={0.72} color="#F3D3DE" />
      <Hydrangea x={414} y={114} s={0.95} color="#E7D0E4" />
      <Hydrangea x={462} y={100} s={1.25} color="#F4C9D6" />
      <Hydrangea x={508} y={112} s={0.9} color="#F8E0EA" />
      <Blossom x={24} y={108} s={0.7} />
      <Blossom x={520} y={96} s={0.65} />
    </svg>
  );
}

function ScrollCue({ reduce }: { reduce: boolean | null }) {
  return (
    <a href="#letter" className="mb-1 flex flex-col items-center gap-2 text-[#A85D68]">
      <span className="flex h-8 w-[18px] justify-center rounded-full border border-[#B76E79]/70 pt-1.5">
        <motion.span
          className="block h-1.5 w-1 rounded-full bg-[#B76E79]"
          animate={reduce ? undefined : { y: [0, 8, 0], opacity: [1, 0.35, 1] }}
          transition={reduce ? undefined : { duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </span>
      <span className="font-serif text-[10px] tracking-[0.22em]">SCROLL FOR MORE DETAILS</span>
    </a>
  );
}

const MIST_PETALS = [
  { left: "7%", top: "4%", delay: "0s", duration: "15s", size: 11 },
  { left: "28%", top: "12%", delay: "3s", duration: "18s", size: 8 },
  { left: "52%", top: "7%", delay: "1.2s", duration: "16s", size: 10 },
  { left: "74%", top: "18%", delay: "5s", duration: "17s", size: 9 },
  { left: "90%", top: "9%", delay: "2s", duration: "19s", size: 12 },
  { left: "16%", top: "36%", delay: "4s", duration: "16s", size: 8 },
  { left: "61%", top: "44%", delay: "1s", duration: "18s", size: 10 },
  { left: "84%", top: "52%", delay: "6s", duration: "15s", size: 9 },
  { left: "34%", top: "64%", delay: "2.6s", duration: "17s", size: 11 },
  { left: "72%", top: "72%", delay: "4.4s", duration: "19s", size: 8 },
  { left: "12%", top: "82%", delay: "0.8s", duration: "16s", size: 10 },
  { left: "48%", top: "90%", delay: "3.4s", duration: "18s", size: 9 },
] as const;

function MistPetals() {
  return (
    <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden>
      {MIST_PETALS.map((petal) => (
        <span
          key={`${petal.left}-${petal.top}`}
          className="mist-petal"
          style={{
            left: petal.left,
            top: petal.top,
            width: petal.size,
            height: petal.size + 4,
            animationDelay: petal.delay,
            animationDuration: petal.duration,
          }}
        />
      ))}
    </div>
  );
}

function WinterDivider({ flip = false }: { flip?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="mx-auto h-12 w-full max-w-[280px] origin-center"
      initial={reduce ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 0 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: false, amount: 0.35 }}
      transition={{ duration: reduce ? 0 : 1.6, ease }}
    >
    <svg
      viewBox="0 0 360 56"
      className={`h-full w-full ${flip ? "rotate-180" : ""}`}
      fill="none"
      aria-hidden
    >
      <path d="M18 34C52 30 70 14 108 22c30 6 40 18 62 12" stroke="#B76E79" strokeWidth="1.15" strokeLinecap="round" />
      <path d="M342 34C308 30 290 14 252 22c-30 6-40 18-62 12" stroke="#B76E79" strokeWidth="1.15" strokeLinecap="round" />
      <path d="M148 36c18-12 30-10 40 2 10-12 22-14 40-2" stroke="#C98598" strokeWidth="0.85" strokeLinecap="round" />
      <Blossom x={24} y={32} s={0.72} />
      <Blossom x={336} y={30} s={0.62} />
      <Blossom x={180} y={34} s={0.5} />
    </svg>
    </motion.div>
  );
}

const letterViewport = { once: false, amount: 0.25 } as const;

const BLOSSOMS = [
  { x: "3%", y: "22%", delay: 0.3, size: 16, tilt: -24 },
  { x: "11%", y: "46%", delay: 0.44, size: 12, tilt: 18 },
  { x: "88%", y: "16%", delay: 0.36, size: 15, tilt: 16 },
  { x: "93%", y: "42%", delay: 0.56, size: 13, tilt: -20 },
  { x: "6%", y: "78%", delay: 0.4, size: 14, tilt: 22 },
  { x: "84%", y: "84%", delay: 0.5, size: 16, tilt: -14 },
];

function graphemes(value: string) {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(value)].map((part) => part.segment);
  }
  return Array.from(value);
}

const inkShadow = "[text-shadow:0_2px_4px_rgba(74,34,48,0.16),0_-1px_0_rgba(255,255,255,0.9)]";
const hasMyanmar = (value: string) => /[\u1000-\u109F]/.test(value);

function LetterUnfold({
  title,
  letter,
  script,
  reduce,
}: {
  title: string;
  letter: string;
  script: string;
  reduce: boolean | null;
}) {
  const rows = [
    { key: "title", text: title, size: "title" as const, blank: false },
    ...letter.split("\n").map((text, index) => ({
      key: `line-${index}`,
      text,
      size: "body" as const,
      blank: text.trim() === "",
    })),
  ];
  const glyphs = rows.flatMap((row) => {
    if (row.blank) return [];
    const whole = hasMyanmar(row.text);
    const parts = whole ? [row.text] : graphemes(row.text);
    return parts.map((text, index) => ({ key: `${row.key}-${index}`, text, size: row.size, row: row.key, whole }));
  }).map((glyph, order) => ({ ...glyph, order }));
  const staggerChildren = reduce ? 0 : 0.065;
  const inkDelay = reduce ? 0 : 0.8;
  const hiddenInk = reduce
    ? { opacity: 1, filter: "blur(0px)", scale: 1, "--line": 130 }
    : { opacity: 0, filter: "blur(6px)", scale: 0.92, "--line": 0 };
  const shownInk = { opacity: 1, filter: "blur(0px)", scale: 1, "--line": 130 };

  return (
    <div className="relative aspect-[3/4] w-full overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: "url(/Invitation.JPG)" }}
      />
      <div className="pointer-events-none absolute inset-0 z-[2]" aria-hidden>
        {BLOSSOMS.map((petal) => (
          <motion.span
            key={`${petal.x}-${petal.y}`}
            className="absolute"
            style={{
              left: petal.x,
              top: petal.y,
              width: petal.size,
              height: petal.size + 4,
              rotate: petal.tilt,
              borderRadius: "80% 0 80% 0",
              background: "radial-gradient(circle at 30% 30%, #fff 0%, #f6c9d4 46%, #e7a3b4 100%)",
              boxShadow: "0 3px 8px rgba(183, 110, 121, 0.35)",
            }}
            initial={reduce ? { opacity: 0.45, y: 0 } : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 0.7, y: [10, -12, 6, 0] }}
            viewport={letterViewport}
            transition={
              reduce
                ? { duration: 0 }
                : {
                    opacity: { duration: 0.8, delay: petal.delay, ease },
                    y: { duration: 6.2, delay: petal.delay, repeat: Infinity, ease: "easeInOut" },
                  }
            }
          />
        ))}
      </div>
      <div className="relative z-10 flex h-full items-center justify-center p-10 sm:p-14">
        <div className="mx-auto flex w-full min-w-0 max-w-[215px] flex-col items-center justify-center -mt-4 sm:-mt-6 sm:max-w-[295px]">
          <h2 className="sr-only">{title}</h2>
          <p className="sr-only whitespace-pre-line">{letter}</p>
          <motion.div
            className="ink-seep"
            initial={reduce ? { "--ink": 140 } : { "--ink": 0 }}
            whileInView={{ "--ink": 140 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{
              duration: reduce ? 0 : 5.5,
              delay: inkDelay,
              ease: "easeInOut",
            }}
          >
            <motion.div
              className={`floral-copy text-center text-[#4A2230] ${script}`}
              initial="hidden"
              whileInView="show"
              viewport={{ once: false, amount: 0.3 }}
              variants={{ hidden: {}, show: { transition: { staggerChildren, delayChildren: inkDelay } } }}
            >
              {rows.map((row) =>
                row.blank ? (
                  <span key={row.key} className="block h-[0.65em]" />
                ) : (
                  <span
                    key={row.key}
                    className={`block w-full min-w-0 text-[11px] !leading-[1.75] sm:text-[13px] ${
                      row.size === "title" ? "mb-1.5 overflow-visible pt-2" : ""
                    }`}
                  >
                    {glyphs
                      .filter((glyph) => glyph.row === row.key)
                      .map((glyph) => (
                        <motion.span
                          key={glyph.key}
                          className={`origin-center whitespace-pre ${inkShadow} ${glyph.whole ? "ink-line inline-block" : "inline-block"}`}
                          initial={hiddenInk}
                          whileInView={shownInk}
                          viewport={{ once: false, amount: 0.3 }}
                          transition={{
                            duration: reduce ? 0 : 1.3,
                            delay: inkDelay + glyph.order * staggerChildren,
                            ease: "easeInOut",
                          }}
                        >
                          {glyph.text === " " ? "\u00a0" : glyph.text}
                        </motion.span>
                      ))}
                  </span>
                ),
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function Blossom({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#B76E79" strokeWidth="0.55">
      <ellipse cx="0" cy="-4.6" rx="2.2" ry="3.8" fill="#F8D5DE" />
      <ellipse cx="0" cy="4.6" rx="2.2" ry="3.8" fill="#F6E4EB" />
      <ellipse cx="-4.6" cy="0" rx="3.8" ry="2.2" fill="#FFF8FA" />
      <ellipse cx="4.6" cy="0" rx="3.8" ry="2.2" fill="#F8D5DE" />
      <circle r="1.45" fill="#B76E79" stroke="none" />
    </g>
  );
}

function SakuraCrest({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`relative mx-auto ${compact ? "w-[210px]" : "w-64 sm:w-72"}`}>
      <svg viewBox="0 0 360 156" className="block h-auto w-full" fill="none" aria-hidden>
        <path d="M166 128C108 120 46 94 34 62 52 32 114 16 166 30" stroke="#B76E79" strokeWidth="1.05" />
        <path d="M194 128C252 120 314 94 326 62 308 32 246 16 194 30" stroke="#B76E79" strokeWidth="1.05" />
        <path d="M160 120C112 110 64 88 54 64 68 40 122 26 160 38" stroke="#F3C9D4" strokeWidth="0.7" />
        <path d="M200 120C248 110 296 88 306 64 292 40 238 26 200 38" stroke="#F3C9D4" strokeWidth="0.7" />
        <path d="M44 68c12 1 16 9 9 14-10-1-14-8-9-14z" stroke="#B76E79" strokeWidth="0.7" fill="#F6E4EB" />
        <path d="M56 46c10 3 12 11 5 15-9-1-13-8-5-15z" stroke="#B76E79" strokeWidth="0.65" fill="#F8D5DE" />
        <path d="M78 30c9 4 10 12 3 15-8-2-11-9-3-15z" stroke="#A85D68" strokeWidth="0.6" fill="#F6E4EB" />
        <path d="M58 90c9 4 10 12 3 16-8-2-11-9-3-16z" stroke="#B76E79" strokeWidth="0.65" fill="#F8D5DE" />
        <path d="M84 108c8 4 9 11 2 14-7-2-9-8-2-14z" stroke="#E7B4C0" strokeWidth="0.6" fill="#FFF8FA" />
        <path d="M316 68c-12 1-16 9-9 14 10-1 14-8 9-14z" stroke="#B76E79" strokeWidth="0.7" fill="#F6E4EB" />
        <path d="M304 46c-10 3-12 11-5 15 9-1 13-8 5-15z" stroke="#B76E79" strokeWidth="0.65" fill="#F8D5DE" />
        <path d="M282 30c-9 4-10 12-3 15 8-2 11-9 3-15z" stroke="#A85D68" strokeWidth="0.6" fill="#F6E4EB" />
        <path d="M302 90c-9 4-10 12-3 16 8-2 11-9 3-16z" stroke="#B76E79" strokeWidth="0.65" fill="#F8D5DE" />
        <path d="M276 108c-8 4-9 11-2 14 7-2 9-8 2-14z" stroke="#E7B4C0" strokeWidth="0.6" fill="#FFF8FA" />
        <path d="M148 20h64" stroke="#B76E79" strokeWidth="0.55" />
        <path d="M148 136h64" stroke="#B76E79" strokeWidth="0.55" />
        <Blossom x={46} y={66} s={0.92} />
        <Blossom x={70} y={38} s={0.78} />
        <Blossom x={96} y={108} s={0.7} />
        <Blossom x={314} y={66} s={0.92} />
        <Blossom x={290} y={38} s={0.78} />
        <Blossom x={264} y={108} s={0.7} />
        <Blossom x={180} y={18} s={0.72} />
        <Blossom x={180} y={136} s={0.62} />
      </svg>
      <h1
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pl-[0.22em] font-serif tracking-[0.22em] whitespace-nowrap text-[#8A3B4B] ${
          compact ? "text-lg" : "text-xl sm:text-2xl"
        }`}
      >
        KO <span className="text-[#B76E79]">♥</span> CHIT
      </h1>
    </div>
  );
}

function TimelineRow({
  fromLeft,
  reduce,
  children,
}: {
  fromLeft: boolean;
  reduce: boolean | null;
  children: ReactNode;
}) {
  const transition = { duration: reduce ? 0 : 1.1, ease: "easeOut" as const };
  return (
    <motion.li variants={{ hidden: {}, show: {} }} className="relative grid grid-cols-2 items-center py-3">
      <motion.div
        variants={{
          hidden: { opacity: 0, x: fromLeft ? -18 : 18 },
          show: { opacity: 1, x: 0, transition },
        }}
        className={`${fromLeft ? "pr-5 pl-3 text-right sm:pr-6" : "col-start-2 pr-3 pl-5 text-left sm:pl-6"} [text-shadow:0_1px_10px_rgba(255,248,250,0.98),0_0_4px_rgba(255,248,250,0.9)]`}
      >
        {children}
      </motion.div>
      <span className="absolute top-1/2 left-1/2 z-[1] -translate-x-1/2 -translate-y-1/2">
        <motion.span
          variants={{
            hidden: { opacity: 0, scale: 0.4, backgroundColor: "#B76E79" },
            show: { opacity: 1, scale: 1, backgroundColor: "#FAF4EC", transition },
          }}
          className="block h-2.5 w-2.5 rounded-full border border-[#B76E79]"
        />
      </span>
    </motion.li>
  );
}

function Reveal({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: reduce ? 0 : 0.8, ease }}
    >
      {children}
    </motion.div>
  );
}

export function Invitation({
  language,
  onLanguage,
  revealed,
  inEnvelope,
  muted,
  onToggleSound,
}: {
  language: Language;
  onLanguage: (language: Language) => void;
  revealed: boolean;
  settled: boolean;
  inEnvelope: boolean;
  lifting: boolean;
  muted: boolean;
  onToggleSound: () => void;
}) {
  const text = copy[language];
  const script = face(language);
  const reduce = useReducedMotion();
  const parts = useCountdown(WEDDING_AT);
  const [company, setCompany] = useState("");
  const [withChild, setWithChild] = useState(false);
  const [sent, setSent] = useState(false);
  const guestTotal = 1 + accompanyingCount(company);
  const rise = {
    hidden: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.65, ease: "easeOut" as const },
    },
  };
  const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.12 } },
  };
  const soundLabel =
    language === "my" ? (muted ? "အသံဖွင့်" : "အသံပိတ်") : language === "ja" ? (muted ? "音を出す" : "音を消す") : muted ? "Unmute" : "Mute";
  const labelClass = `field-label mb-1 block !text-[11px] !leading-normal font-medium text-[#4A2230] [text-shadow:0_1px_10px_rgba(255,250,252,0.98),0_0_4px_rgba(255,250,252,0.95)] ${script}`;
  const stationery = `w-full rounded-xl border border-[#B76E79]/65 bg-white/65 !px-3.5 !py-2 !text-[12px] !leading-normal text-[#4A2230] backdrop-blur-[2px] outline-none placeholder:!text-[12px] focus:border-[#B76E79] focus:bg-white/85 ${script}`;
  const pill = `flex items-center justify-center gap-1.5 rounded-full border border-[#B76E79]/65 bg-white/65 px-3 py-2 text-center !text-[12px] !leading-normal font-medium text-[#4A2230] backdrop-blur-[2px] [text-shadow:0_1px_10px_rgba(255,250,252,0.98),0_0_4px_rgba(255,250,252,0.95)] has-[:checked]:border-[#B76E79] has-[:checked]:bg-[#B76E79] has-[:checked]:text-white has-[:checked]:[text-shadow:none] ${script}`;

  function onReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
  }

  const [pocket, setPocket] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    setPocket(inEnvelope ? document.getElementById("hero-pocket") : null);
  }, [inEnvelope]);
  const holdPreview = pocket !== null;

  return (
    <article
      inert={!revealed}
      className="relative z-10 mx-auto w-full max-w-[540px] bg-[#FAF4EC] shadow-xl"
    >
      {revealed ? (
        <div className="fixed top-0 left-1/2 z-30 flex w-full max-w-[540px] -translate-x-1/2 items-center justify-between gap-3 border-b border-[#B76E79]/40 bg-[#FBF0F4]/95 px-4 py-2.5 backdrop-blur-sm">
          <LanguageSwitch language={language} onChange={onLanguage} />
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={muted}
            aria-label={soundLabel}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#B76E79] text-white shadow-md"
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
      ) : null}

      {(() => {
        const hero = (pinned: boolean) => (
          <motion.header
            key={pinned ? "hero-card" : "hero-page"}
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ opacity: { duration: 0 }, scale: { duration: 0 } }}
            style={{
              backgroundImage: "url(/intro.JPG)",
              ...(pinned ? { top: "calc((100% - 100dvh) / 2)" } : null),
            }}
            className={`${
              pinned ? "absolute left-0" : "relative mx-auto"
            } flex min-h-[100dvh] w-full max-w-[540px] flex-col justify-end overflow-hidden bg-cover bg-center`}
          >
            <div className="relative z-10 px-6 pb-28 text-center">
              <div className="relative z-10 mx-auto w-fit bg-[radial-gradient(ellipse_at_center,rgba(255,246,249,0.88)_0%,rgba(255,246,249,0)_72%)] px-6 py-2">
                <SakuraCrest />
              </div>
              <HeroPortraitMist reduce={reduce}>
                <ScallopedPortrait
                  src={HERO_PORTRAIT}
                  alt="KO and CHIT"
                  reduce={reduce}
                  calm
                  className="h-[240px] w-[176px] sm:h-[268px] sm:w-[196px]"
                />
              </HeroPortraitMist>
              <p className={`mt-4 text-sm leading-relaxed text-[#4A2230] sm:text-[15px] ${script}`}>{text.dateLine}</p>
            </div>
            <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center">
              <ScrollCue reduce={reduce} />
            </div>
          </motion.header>
        );
        return (
          <>
            {hero(false)}
            {holdPreview && pocket ? createPortal(hero(true), pocket) : null}
          </>
        );
      })()}

      <section id="letter">
        <LetterUnfold key={language} title={text.letterTitle} letter={text.letter} script={script} reduce={reduce} />
      </section>

      <div className="relative bg-gradient-to-b from-[#F5E3EA] via-[#F9ECF1] to-[#F3DCE5]">
      <MistPetals />
      <section
        id="venue"
        className="relative z-[2] bg-cover bg-center"
        style={{ backgroundImage: "url(/time.JPG)" }}
      >
        <div className="relative z-10 px-4 pt-6 pb-6 sm:px-6">
        <Reveal>
          <div className="relative">
          <ScallopedPortrait
            src="/Place-Time.JPG"
            alt="A cottage among cherry blossoms"
            reduce={reduce}
            living
            className="h-[245px] w-[195px] sm:h-[275px] sm:w-[220px]"
          />
          <h2 className={`mx-auto mt-2 whitespace-nowrap text-center text-[clamp(1.05rem,4.4vw,1.45rem)] !leading-[1.8] ${heading} ${script}`}>{text.venueTitle}</h2>
          <p className={`mx-auto mt-1 max-w-[275px] text-center text-[11.5px] !leading-snug text-[#A85D68] [text-shadow:0_1px_10px_rgba(255,248,250,0.98),0_0_4px_rgba(255,248,250,0.9)] sm:max-w-[330px] sm:text-[13px] ${script}`}>{text.dateLine}</p>
          <motion.div
            className="relative mx-auto mt-2 max-w-[275px] sm:max-w-[330px]"
            initial="hidden"
            whileInView="show"
            viewport={{ once: false, amount: 0.25 }}
          >
            <motion.span
              aria-hidden
              className="absolute top-3 bottom-3 left-1/2 w-[1px] bg-[#B76E79]/45"
              style={{ transformOrigin: "top" }}
              variants={{
                hidden: { scaleY: 0, x: "-50%" },
                show: {
                  scaleY: 1,
                  x: "-50%",
                  transition: { duration: reduce ? 0 : 0.8, ease: "easeOut" },
                },
              }}
            />
            <motion.ol
              variants={{
                hidden: {},
                show: {
                  transition: reduce ? { duration: 0 } : { staggerChildren: 0.65, delayChildren: 0.6 },
                },
              }}
            >
              {text.beats.map((beat, index) => {
                const onLeft = index % 2 === 0;
                const clock = /^(?:\d|[၀-၉])/.test(beat.time);
                return (
                  <TimelineRow key={`${beat.time}-${beat.title}`} fromLeft={onLeft} reduce={reduce}>
                    <p className={clock ? "font-serif text-[1.15rem] leading-none italic tracking-wide text-[#A85D68] sm:text-[1.35rem]" : `text-[11.5px] !leading-snug text-[#A85D68] sm:text-[13px] ${script}`}>
                      {beat.time}
                    </p>
                    <p className={`mt-1 text-[11.5px] !leading-snug sm:text-[13px] ${ink} ${script}`}>{beat.title}</p>
                    <p className={`mt-0.5 text-[11.5px] !leading-snug text-[#8A5A66] sm:text-[13px] ${script}`}>({beat.detail})</p>
                  </TimelineRow>
                );
              })}
            </motion.ol>
          </motion.div>
          <div className="mt-3 flex justify-center">
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full border border-[#B76E79] bg-[#FFF9FB]/95 px-4 py-1.5 text-xs text-[#7A3544] shadow-sm ${script}`}
            >
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {text.maps}
            </a>
          </div>
          </div>
        </Reveal>
        </div>
      </section>

      <PhotoGallery language={language} />

      <section
        id="countdown"
        className="relative z-[2] mt-6 bg-cover bg-center px-5 pb-10 text-center sm:px-8"
        style={{ backgroundImage: "url(/Clock.JPG)" }}
        aria-label="Countdown"
      >
        <Reveal>
          <WinterDivider />
          <motion.dl
            className="mx-auto mt-4 flex items-start justify-center"
            initial="hidden"
            whileInView="show"
            viewport={{ once: false, amount: 0.35 }}
            variants={{
              hidden: {},
              show: {
                transition: reduce ? { duration: 0 } : { staggerChildren: 0.42, delayChildren: 0.55 },
              },
            }}
          >
            {(parts ?? [0, 0, 0, 0]).map((value, index) => (
              <motion.div
                key={UNIT_GLOSS[index]}
                className="flex items-start"
                variants={{
                  hidden: reduce ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 14, scale: 0.94 },
                  show: {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: { duration: reduce ? 0 : 1.3, ease: "easeOut" },
                  },
                }}
              >
                {index > 0 ? (
                  <span className="px-1.5 pt-2 text-sm text-[#C98598] sm:px-2" aria-hidden>
                    ❀
                  </span>
                ) : null}
                <div className="flex flex-col items-center [text-shadow:0_1px_10px_rgba(255,248,250,0.98)]">
                  <dd className="font-serif text-3xl text-[#8A3B4B] tabular-nums sm:text-4xl">
                    {parts ? String(value).padStart(2, "0") : "—"}
                  </dd>
                  <dt className="mt-2 text-[#4A2230]">
                    <span
                      className={`block text-[11px] leading-relaxed whitespace-nowrap ${
                        language === "en" ? "font-serif tracking-[0.14em] uppercase" : script
                      }`}
                    >
                      {text.units[index]}
                    </span>
                    {language === "my" ? (
                      <span className="mt-1 block font-serif text-[10px] tracking-[0.14em] text-[#A85D68] uppercase">
                        ({UNIT_GLOSS[index]})
                      </span>
                    ) : null}
                  </dt>
                </div>
              </motion.div>
            ))}
          </motion.dl>
          <div className="mt-4">
            <WinterDivider flip />
          </div>
        </Reveal>
      </section>

      <section
        id="rsvp"
        className="relative z-[2] bg-cover bg-center"
        style={{ backgroundImage: "url('/new%20RSVP.JPG')" }}
      >
        <Reveal>
          <div className="mx-auto max-w-[340px] py-12 sm:max-w-[380px] sm:py-14">
            <motion.div
              className={`text-center ${ink}`}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.15 }}
              variants={stagger}
            >
              <motion.p variants={rise} className={`mx-auto mb-4 inline-flex rounded-full bg-gradient-to-r from-[#B76E79] to-[#A85D68] px-4 py-1.5 text-xs leading-relaxed text-white ${script}`}>
                {text.rsvpDeadline}
              </motion.p>
              <motion.h2 variants={rise} className={`whitespace-nowrap text-center font-serif text-[clamp(1.05rem,4.4vw,1.45rem)] !leading-[1.8] font-medium text-[#4A2230] [text-shadow:0_1px_10px_rgba(255,250,252,0.98),0_0_4px_rgba(255,250,252,0.95)] ${language === "en" ? "" : script}`}>{text.rsvpTitle}</motion.h2>
              {sent ? (
                <motion.div variants={rise} className="mt-6 text-center">
                  <p className={`text-xl ${script}`}>{text.thanks}</p>
                  <p className={`mt-3 text-[15px] leading-loose ${script}`}>{text.thanksLead}</p>
                </motion.div>
              ) : (
                <motion.form variants={stagger} className="mt-6 space-y-4 text-left" onSubmit={onReply}>
                  <motion.label variants={rise} className="block">
                    <span className={labelClass}>{text.fullName}</span>
                    <input className={stationery} name="name" required autoComplete="name" />
                  </motion.label>
                  <motion.label variants={rise} className="block">
                    <span className={labelClass}>{text.phone}</span>
                    <input className={stationery} name="phone" required placeholder={text.phoneHint} autoComplete="tel" />
                  </motion.label>
                  <motion.label variants={rise} className="block">
                    <span className={labelClass}>{text.email}</span>
                    <input
                      className={stationery}
                      type="email"
                      name="email"
                      inputMode="email"
                      placeholder={text.emailHint}
                      autoComplete="email"
                    />
                  </motion.label>
                  <motion.fieldset variants={rise} className="grid grid-cols-2 gap-2">
                    <legend className="sr-only">Side</legend>
                    <label className={pill}>
                      <input className="h-3 w-3 shrink-0 accent-[#B76E79]" type="radio" name="side" value="groom" required />
                      {text.groom}
                    </label>
                    <label className={pill}>
                      <input className="h-3 w-3 shrink-0 accent-[#B76E79]" type="radio" name="side" value="bride" />
                      {text.bride}
                    </label>
                  </motion.fieldset>
                  <motion.fieldset variants={rise} className="grid grid-cols-2 gap-2">
                    <legend className="sr-only">Attendance</legend>
                    <label className={pill}>
                      <input className="h-3 w-3 shrink-0 accent-[#B76E79]" type="radio" name="attendance" value="accept" required />
                      {text.accept}
                    </label>
                    <label className={pill}>
                      <input className="h-3 w-3 shrink-0 accent-[#B76E79]" type="radio" name="attendance" value="decline" />
                      {text.decline}
                    </label>
                  </motion.fieldset>
                  <motion.label variants={rise} className="block">
                    <span className={labelClass}>{text.accompanying}</span>
                    <textarea
                      className={`${stationery} resize-y`}
                      name="accompanying"
                      rows={2}
                      placeholder={text.accompanyingHint}
                      value={company}
                      onChange={(event) => setCompany(event.target.value)}
                    />
                  </motion.label>
                  <motion.div variants={rise}>
                    <span className={labelClass}>{text.childrenAsk}</span>
                    <fieldset className="grid grid-cols-2 gap-2">
                      <legend className="sr-only">{text.childrenAsk}</legend>
                      <label className={pill}>
                        <input
                          className="h-3 w-3 shrink-0 accent-[#B76E79]"
                          type="radio"
                          name="children"
                          value="no"
                          checked={!withChild}
                          onChange={() => setWithChild(false)}
                        />
                        {text.childrenNo}
                      </label>
                      <label className={pill}>
                        <input
                          className="h-3 w-3 shrink-0 accent-[#B76E79]"
                          type="radio"
                          name="children"
                          value="yes"
                          checked={withChild}
                          onChange={() => setWithChild(true)}
                        />
                        {text.childrenYes}
                      </label>
                    </fieldset>
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
                        withChild ? "mt-4 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                      aria-hidden={!withChild}
                    >
                      <div className="overflow-hidden">
                        <label className="block">
                          <span className={labelClass}>{text.childName}</span>
                          <input
                            className={stationery}
                            name="child"
                            placeholder={text.childHint}
                            disabled={!withChild}
                          />
                        </label>
                      </div>
                    </div>
                  </motion.div>
                  <motion.label variants={rise} className="block">
                    <span className={labelClass}>{text.guestCount}</span>
                    <input className={`${stationery} tabular-nums`} name="guests" readOnly value={guestTotal} aria-live="polite" />
                  </motion.label>
                  <motion.label variants={rise} className="block">
                    <span className={labelClass}>{text.diet}</span>
                    <input className={stationery} name="diet" placeholder={text.dietHint} />
                  </motion.label>
                  <motion.button
                    variants={rise}
                    type="submit"
                    className={`w-full rounded-full bg-gradient-to-r from-[#B76E79] via-[#C87D89] to-[#A85D68] !py-2.5 !text-[14px] !leading-normal tracking-wider text-white shadow-md ${script}`}
                  >
                    {text.send}
                  </motion.button>
                </motion.form>
              )}
              <p className={`mt-3 mb-2 text-center text-[11.5px] !leading-relaxed whitespace-pre-line text-[#5A2D3C] ${script}`}>
                {text.arrival}
              </p>
              <p className="mt-6 text-center font-serif text-xs tracking-[0.12em] text-[#4A2230]">
                Designed by Yuika-jp-digital invitation
              </p>
            </motion.div>
          </div>
        </Reveal>
      </section>
    </div>
    </article>
  );
}
