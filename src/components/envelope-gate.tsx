"use client";

import { useEffect, useRef, type RefObject } from "react";

export function EnvelopeGate({
  playing,
  printed,
  lifting,
  isDissolving,
  videoRef,
  onOpen,
  onPointerDown,
  onCard,
  onDissolve,
  onDone,
}: {
  playing: boolean;
  printed: boolean;
  lifting: boolean;
  isDissolving: boolean;
  videoRef: RefObject<HTMLVideoElement | null>;
  onOpen: () => void;
  onPointerDown: () => void;
  onCard: () => void;
  onDissolve: () => void;
  onDone: () => void;
}) {
  const onCardRef = useRef(onCard);
  const onDissolveRef = useRef(onDissolve);
  const onDoneRef = useRef(onDone);
  onCardRef.current = onCard;
  onDissolveRef.current = onDissolve;
  onDoneRef.current = onDone;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || playing) return;
    const hold = () => {
      if (playing) return;
      video.pause();
      video.playbackRate = 1;
      try {
        if (video.currentTime !== 0) video.currentTime = 0;
      } catch {
        /* Metadata is still loading; the first decoded frame stays at 0. */
      }
    };
    video.addEventListener("loadeddata", hold);
    hold();
    return () => video.removeEventListener("loadeddata", hold);
  }, [playing, videoRef]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = () => {
      const video = videoRef.current;
      if (!video) {
        frame = requestAnimationFrame(tick);
        return;
      }
      if (video.playbackRate !== 1) video.playbackRate = 1;
      if (video.currentTime >= 3.2) onDissolveRef.current();
      if (video.currentTime >= 1.1) {
        onCardRef.current();
        const progress = Math.min(1, Math.max(0, (video.currentTime - 2.4) / 0.55));
        video.style.setProperty("--open", progress.toFixed(4));
        const hidden = progress <= 0;
        video.style.webkitMaskImage = hidden ? "none" : "";
        video.style.maskImage = hidden ? "none" : "";
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, videoRef]);

  return (
    <>
      <div className="relative mx-auto aspect-[3/4] w-full max-w-[540px]">
        <div id="hero-pocket" className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-2xl" />
        <button
          type="button"
          onPointerDown={() => {
            onPointerDown();
            onOpen();
          }}
          onClick={onOpen}
          className={`absolute inset-0 z-10 rounded-2xl shadow-md ${lifting || isDissolving ? "pointer-events-none overflow-visible" : "cursor-pointer overflow-hidden"}`}
          aria-label="Tap Ribbon to Open Invitation"
          style={{ transition: "opacity 1.4s ease-in-out", opacity: isDissolving ? 0 : 1 }}
        >
          <video
            ref={videoRef}
            className={`absolute inset-0 h-full w-full object-cover ${printed ? "envelope-opening" : ""}`}
            src="/envelope-open.mp4"
            poster="/envelope-first-frame.jpg"
            preload="auto"
            muted
            playsInline
            onEnded={() => onDoneRef.current()}
            onTimeUpdate={(event) => {
              if (event.currentTarget.currentTime >= 3.2) onDissolve();
            }}
          />
          <img
            src="/envelope-first-frame.jpg"
            alt=""
            aria-hidden
            className={`pointer-events-none absolute inset-0 z-30 h-full w-full object-cover ${playing ? "opacity-0" : "opacity-100"}`}
            style={{ transition: playing ? "opacity 0.35s ease-out" : "none" }}
          />
        </button>
        <p
          className="pointer-events-none absolute inset-x-0 bottom-[26.5%] z-40 flex items-center justify-center gap-2.5 text-center font-serif text-2xl italic tracking-[0.14em] text-[#7D4250] drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)] sm:text-[28px]"
          style={{ opacity: playing ? 0 : 1, transition: playing ? "opacity 0.4s ease-out" : "none" }}
        >
          <span className="absolute top-1/2 right-1/2 mr-[calc(0.625rem-0.14em)] -translate-y-1/2">KO</span>
          <span className="text-[#B76E79] not-italic tracking-normal">♥</span>
          <span className="absolute top-1/2 left-1/2 ml-2.5 -translate-y-1/2">CHIT</span>
        </p>
        <span className={`tap-prompt pointer-events-none absolute inset-x-0 top-full ${playing ? "is-hidden" : ""}`}>
          Tap Ribbon to Open Invitation
        </span>
      </div>
    </>
  );
}
