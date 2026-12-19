"use client";

import { weddingConfig } from "@/config/weddingConfig";
import type { Language } from "@/lib/copy";

export function HeroScene({ language }: { language: Language }) {
  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#FBF3F4] opacity-100">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={weddingConfig.assets.lastFrame}
        alt=""
        className="h-[100dvh] w-full object-cover object-center opacity-100"
      />

      <span
        className="pointer-events-none m-0"
        style={{
          position: "absolute",
          top: weddingConfig.hero.monogramTop,
          left: "50%",
          transform: "translate(-50%, -50%)",
          whiteSpace: "nowrap",
          fontFamily: "var(--font-script-family), 'Great Vibes', 'Playfair Display', Georgia, serif",
          fontSize: "clamp(46px, 12vw, 60px)",
          color: "#9A7B4F",
          textShadow: "0 1px 1px rgba(255,255,255,0.6)",
        }}
      >
        {weddingConfig.groomInitial} & {weddingConfig.brideInitial}
      </span>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={weddingConfig.assets.coupleCutout}
        alt={`${weddingConfig.groomName} & ${weddingConfig.brideName}`}
        style={{
          position: "absolute",
          bottom: weddingConfig.hero.portraitBottom,
          left: "50%",
          width: weddingConfig.hero.portraitWidth,
          transform: "translateX(-50%)",
          pointerEvents: "none",
        }}
      />

      <p
        className={`pointer-events-none m-0 max-w-[88%] text-center text-[0.92rem] leading-relaxed text-[#8C5A4A] ${
          language === "my" ? "font-padauk" : language === "ja" ? "font-mincho" : "font-serif"
        }`}
        style={{
          position: "absolute",
          bottom: weddingConfig.hero.dateBottom,
          left: "50%",
          transform: "translateX(-50%)",
          textShadow: "0 1px 8px rgba(255, 248, 244, 0.95)",
          whiteSpace: "nowrap",
        }}
      >
        {weddingConfig.event.heroDateLine[language]}
      </p>
    </div>
  );
}
