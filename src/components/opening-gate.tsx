"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { weddingConfig } from "@/config/weddingConfig";

type Phase = "locked" | "revealing" | "open";

const SPARKLES = [
  { left: "28%", top: "42%", dx: "-18px", delay: "0ms" },
  { left: "34%", top: "41%", dx: "-8px", delay: "40ms" },
  { left: "40%", top: "43%", dx: "10px", delay: "80ms" },
  { left: "46%", top: "23%", dx: "-12px", delay: "20ms" },
  { left: "50%", top: "24%", dx: "6px", delay: "60ms" },
  { left: "54%", top: "22%", dx: "14px", delay: "90ms" },
  { left: "60%", top: "42%", dx: "-10px", delay: "30ms" },
  { left: "66%", top: "41%", dx: "8px", delay: "70ms" },
  { left: "72%", top: "43%", dx: "16px", delay: "110ms" },
  { left: "38%", top: "39%", dx: "-14px", delay: "50ms" },
  { left: "62%", top: "39%", dx: "12px", delay: "95ms" },
  { left: "50%", top: "40%", dx: "4px", delay: "15ms" },
] as const;

function silenceVideo(video: HTMLVideoElement | null) {
  if (!video) return;
  video.muted = true;
  video.defaultMuted = true;
  video.loop = false;
  video.playsInline = true;
  video.setAttribute("playsinline", "true");
  video.setAttribute("webkit-playsinline", "true");
  video.setAttribute("disablepictureinpicture", "true");
  video.removeAttribute("loop");
  video.controls = false;
  video.preload = "auto";
}

export function OpeningGate({
  phase,
  onUnlock,
  onOpen,
}: {
  phase: Phase;
  onUnlock: () => void;
  onOpen: () => void;
}) {
  const FADE_MS = weddingConfig.opening.crossfadeMs;
  const LEAD_S = FADE_MS / 1000;
  const NAME_MS = weddingConfig.opening.nameDissolveMs;
  const reduce = useReducedMotion() === true;
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasStartedPlayRef = useRef(false);
  const hasStartedFadeRef = useRef(false);
  const openedRef = useRef(false);
  const videoHasStartedRef = useRef(false);
  const fadeTimerRef = useRef<number | null>(null);
  const namesTimerRef = useRef<number | null>(null);

  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isOpeningDone, setIsOpeningDone] = useState(false);
  const [coverVisible, setCoverVisible] = useState(true);
  const [overlayOpacity, setOverlayOpacity] = useState(1);
  const [namesFading, setNamesFading] = useState(false);
  const [namesGone, setNamesGone] = useState(false);
  const [sparkleBurst, setSparkleBurst] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    silenceVideo(video);
    return () => {
      if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
      if (namesTimerRef.current !== null) window.clearTimeout(namesTimerRef.current);
    };
  }, []);

  function finishOpening() {
    if (openedRef.current) return;
    openedRef.current = true;
    setIsOpeningDone(true);
    onOpen();
  }

  function beginHeroDissolve() {
    if (hasStartedFadeRef.current || isOpeningDone) return;
    hasStartedFadeRef.current = true;
    setIsFadingOut(true);
    onOpen();

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setOverlayOpacity(0);
      });
    });

    if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
    fadeTimerRef.current = window.setTimeout(() => {
      fadeTimerRef.current = null;
      const video = videoRef.current;
      if (video) {
        try {
          video.pause();
        } catch {
          // Ignore.
        }
      }
      finishOpening();
    }, FADE_MS + 50);
  }

  function revealVideoIfReady() {
    const video = videoRef.current;
    if (!video || !videoHasStartedRef.current) return;
    if (video.currentTime > 0.05) {
      setCoverVisible(false);
    }
  }

  function onPlaying() {
    videoHasStartedRef.current = true;
    revealVideoIfReady();
  }

  function onTimeUpdate() {
    revealVideoIfReady();
    if (hasStartedFadeRef.current || !hasStartedPlayRef.current) return;
    const video = videoRef.current;
    if (!video || !(video.duration > 0)) return;
    if (video.currentTime >= video.duration - LEAD_S) {
      beginHeroDissolve();
    }
  }

  function onEnded() {
    if (!hasStartedFadeRef.current) beginHeroDissolve();
  }

  function tap() {
    if (hasStartedPlayRef.current) return;
    if (phase !== "locked") return;
    hasStartedPlayRef.current = true;
    onUnlock();
    setNamesFading(true);
    setSparkleBurst(!reduce);
    if (namesTimerRef.current !== null) window.clearTimeout(namesTimerRef.current);
    namesTimerRef.current = window.setTimeout(() => {
      namesTimerRef.current = null;
      setNamesGone(true);
      setSparkleBurst(false);
    }, reduce ? 0 : NAME_MS);

    if (reduce) {
      onOpen();
      finishOpening();
      return;
    }

    const video = videoRef.current;
    if (!video) {
      beginHeroDissolve();
      return;
    }
    silenceVideo(video);
    try {
      video.currentTime = 0;
    } catch {
      // Ignore seek before metadata.
    }
    void video.play().catch(() => {
      beginHeroDissolve();
    });
  }

  if (phase === "open" && isOpeningDone) return null;
  if (isOpeningDone && phase !== "locked") return null;

  const locked = phase === "locked" && !hasStartedPlayRef.current;
  const nameStyle = (left: string): CSSProperties => ({
    position: "absolute",
    top: weddingConfig.opening.nameTop,
    left,
    transform: namesFading
      ? "translate(-50%, calc(-50% - 16px))"
      : "translate(-50%, -50%)",
    opacity: namesFading ? 0 : 1,
    filter: namesFading ? "blur(6px)" : "blur(0px)",
    transition: `opacity ${NAME_MS}ms ease-out, transform ${NAME_MS}ms ease-out, filter ${NAME_MS}ms ease-out`,
    zIndex: 64,
    fontSize: "clamp(28px, 8.2vw, 40px)",
    whiteSpace: "nowrap",
  });

  return (
    <div
      className="pointer-events-none absolute inset-0 z-50 mx-auto flex h-[100dvh] w-full max-w-[480px] items-center justify-center overflow-hidden bg-[#F9ECEE]"
      style={{
        opacity: overlayOpacity,
        transition: isFadingOut ? `opacity ${FADE_MS}ms ease-out` : "none",
      }}
    >
      {locked ? (
        <button
          type="button"
          className="pointer-events-auto absolute inset-0 z-[70] cursor-pointer bg-transparent"
          aria-label={weddingConfig.opening.tapLabel}
          onClick={tap}
        />
      ) : null}

      <div className="relative aspect-[9/16] h-full max-h-[100dvh] w-auto max-w-full">
        {!isOpeningDone ? (
          <video
            ref={videoRef}
            src={weddingConfig.assets.openingVideo}
            poster="/opening.jpeg"
            muted
            playsInline
            preload="auto"
            controls={false}
            loop={false}
            disablePictureInPicture
            className="envelope-video pointer-events-none absolute inset-0 z-[5] h-full w-full object-contain object-center opacity-100"
            onPlaying={onPlaying}
            onTimeUpdate={onTimeUpdate}
            onEnded={onEnded}
            aria-hidden
          />
        ) : null}

        {coverVisible && !isOpeningDone ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={weddingConfig.assets.opening}
            alt=""
            className="pointer-events-none absolute inset-0 z-[60] h-full w-full object-contain opacity-100"
          />
        ) : null}

        {!namesGone && !isOpeningDone ? (
          <>
            <span className="opening-name pointer-events-none m-0 leading-none" style={nameStyle(weddingConfig.opening.nameLeft)}>
              {weddingConfig.groomName}
            </span>
            <span className="opening-name pointer-events-none m-0 leading-none" style={nameStyle(weddingConfig.opening.nameRight)}>
              {weddingConfig.brideName}
            </span>
            <span
              className="opening-name pointer-events-none m-0 leading-none"
              style={{
                ...nameStyle("50%"),
                top: "23.2%",
                fontSize: "clamp(22px, 6.4vw, 30px)",
              }}
            >
              The Wedding of
            </span>
          </>
        ) : null}

        {sparkleBurst && !isOpeningDone ? (
          <div className="pointer-events-none absolute inset-0 z-[66]" aria-hidden>
            {SPARKLES.map((sparkle, index) => (
              <span
                key={index}
                className="gold-sparkle"
                style={
                  {
                    left: sparkle.left,
                    top: sparkle.top,
                    animationDelay: sparkle.delay,
                    "--dx": sparkle.dx,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
