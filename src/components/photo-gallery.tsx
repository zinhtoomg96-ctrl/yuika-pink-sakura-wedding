"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { copy, type Language } from "@/lib/copy";
import { COUPLE_PHOTOS } from "@/lib/photos";

function face(language: Language) {
  if (language === "my") return "font-padauk";
  if (language === "ja") return "font-mincho";
  return "font-serif";
}

export function PhotoGallery({ language }: { language: Language }) {
  const text = copy[language];
  const script = face(language);
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const photo = COUPLE_PHOTOS[index];

  function step(direction: number) {
    setIndex((current) => (current + direction + COUPLE_PHOTOS.length) % COUPLE_PHOTOS.length);
  }

  useEffect(() => {
    if (reduce || lightbox || paused) return;
    const id = window.setInterval(() => step(1), 4200);
    return () => window.clearInterval(id);
  }, [reduce, lightbox, paused, index]);

  useEffect(() => {
    if (!lightbox) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(false);
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox]);

  const arrow =
    "absolute top-1/2 z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-[#B76E79] bg-[#FFF9FB]/90 text-[#A85D68] shadow-md";

  return (
    <section
      id="gallery"
      className="relative z-[2] bg-cover bg-center py-10 sm:py-12"
      style={{ backgroundImage: "url(/gal.JPG)" }}
    >
      <div className="mx-auto max-w-[330px] sm:max-w-[360px]">
      <h2 className={`whitespace-nowrap text-center text-[clamp(1.05rem,4.4vw,1.45rem)] !leading-[1.8] text-[#A85D68] [text-shadow:0_1px_10px_rgba(255,248,250,0.98)] ${script}`}>{text.galleryTitle}</h2>
      <div
        className="relative mx-auto mt-8 aspect-[4/5] w-full overflow-hidden rounded-[1.6rem] border-2 border-[#B76E79] bg-[#F6E4EB] shadow-[0_14px_40px_rgba(183,110,121,0.16)]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <span className="pointer-events-none absolute inset-2 z-[1] rounded-[1.2rem] border border-[#E7C2CC]" aria-hidden />
        {COUPLE_PHOTOS.map((src, slide) => (
          <img
            key={src}
            src={src}
            alt=""
            className={`gallery-fade absolute inset-0 h-full w-full object-cover object-top ${
              slide === index ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <button
          type="button"
          className="absolute inset-0 z-10"
          aria-label={`${text.galleryOpen} ${index + 1} / ${COUPLE_PHOTOS.length}`}
          onClick={() => setLightbox(true)}
        />
        <button type="button" className={`${arrow} left-3`} aria-label={text.galleryPrev} onClick={() => step(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button type="button" className={`${arrow} right-3`} aria-label={text.galleryNext} onClick={() => step(1)}>
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
      <div className="mt-4 flex justify-center gap-2">
        {COUPLE_PHOTOS.map((src, thumb) => (
          <button
            key={src}
            type="button"
            className={`relative h-16 w-12 overflow-hidden rounded-lg border-2 ${
              thumb === index ? "border-[#B76E79]" : "border-[#E7C2CC]"
            }`}
            aria-label={`${text.galleryOpen} ${thumb + 1}`}
            aria-pressed={thumb === index}
            onClick={() => setIndex(thumb)}
          >
            <img src={src} alt="" className="h-full w-full object-cover object-top" />
          </button>
        ))}
      </div>
      </div>
      {lightbox ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#4A2230]/60 p-5"
          role="dialog"
          aria-modal="true"
          aria-label={text.galleryTitle}
          onClick={() => setLightbox(false)}
        >
          <div
            className="relative aspect-[3/4] w-full max-w-md overflow-hidden rounded-[1.6rem] border-2 border-[#B76E79] bg-[#F6E4EB]"
            onClick={(event) => event.stopPropagation()}
          >
            <img src={photo} alt={text.names} className="h-full w-full object-cover object-top" />
            <button
              type="button"
              className="absolute top-3 right-3 z-20 grid h-9 w-9 place-items-center rounded-full border border-[#B76E79] bg-[#FFF9FB]/90 text-[#A85D68]"
              aria-label={text.galleryClose}
              onClick={() => setLightbox(false)}
            >
              <X className="h-4 w-4" />
            </button>
            <button type="button" className={`${arrow} left-3`} aria-label={text.galleryPrev} onClick={() => step(-1)}>
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" className={`${arrow} right-3`} aria-label={text.galleryNext} onClick={() => step(1)}>
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
