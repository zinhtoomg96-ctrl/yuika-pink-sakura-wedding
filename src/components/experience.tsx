"use client";

import { useEffect, useRef, useState } from "react";
import { EnvelopeGate } from "@/components/envelope-gate";
import { Invitation } from "@/components/invitation";
import { Petals } from "@/components/petals";
import type { Language } from "@/lib/copy";

export function Experience() {
  const [language, setLanguage] = useState<Language>("my");
  const [isOpen, setIsOpen] = useState(false);
  const [settled, setSettled] = useState(false);
  const [showEnvelope, setShowEnvelope] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [printed, setPrinted] = useState(false);
  const [lifting, setLifting] = useState(false);
  const [isDissolving, setIsDissolving] = useState(false);
  const [muted, setMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mutedRef = useRef(false);
  const fadingRef = useRef(false);
  const printedRef = useRef(false);
  const liftingRef = useRef(false);
  const dissolvingRef = useRef(false);
  const dissolveAtRef = useRef(0);
  const finishTimerRef = useRef(0);
  const tappedRef = useRef(false);

  function music() {
    if (!audioRef.current) {
      const audio = document.createElement("audio");
      audio.loop = true;
      audio.preload = "auto";
      for (const [src, type] of [
        ["/music.mp3", "audio/mpeg"],
        ["/music.aac", "audio/aac"],
      ] as const) {
        const source = document.createElement("source");
        source.src = src;
        source.type = type;
        audio.appendChild(source);
      }
      audioRef.current = audio;
    }
    return audioRef.current;
  }

  function startMusic() {
    const audio = music();
    audio.loop = true;
    audio.muted = mutedRef.current;
    const pending = audio.play();
    if (pending) void pending.catch(() => {});
  }

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const reset = () => {
      fadingRef.current = false;
      printedRef.current = false;
      liftingRef.current = false;
      dissolvingRef.current = false;
      dissolveAtRef.current = 0;
      tappedRef.current = false;
      window.clearTimeout(finishTimerRef.current);
      finishTimerRef.current = 0;
      const video = videoRef.current;
      if (video) {
        video.pause();
        video.playbackRate = 1;
        video.currentTime = 0;
      }
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      setPlaying(false);
      setPrinted(false);
      setLifting(false);
      setIsDissolving(false);
      setSettled(false);
      setShowEnvelope(true);
      setIsOpen(false);
      window.scrollTo(0, 0);
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        audioRef.current?.pause();
        reset();
      }
    };

    const onPageHide = () => {
      audioRef.current?.pause();
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) reset();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  function showCard() {
    if (printedRef.current || isOpen) return;
    printedRef.current = true;
    setPrinted(true);
  }

  function beginDissolve() {
    if (dissolvingRef.current || fadingRef.current) return;
    dissolvingRef.current = true;
    dissolveAtRef.current = performance.now();
    showCard();
    setSettled(true);
    setIsDissolving(true);
  }

  function endEnvelope() {
    if (fadingRef.current) return;
    fadingRef.current = true;
    showCard();
    setSettled(true);
    const started = dissolveAtRef.current;
    const wait = started ? Math.max(0, 1400 - (performance.now() - started)) : 0;
    finishTimerRef.current = window.setTimeout(() => {
      finishTimerRef.current = 0;
      setShowEnvelope(false);
      setIsOpen(true);
    }, wait);
  }

  function openCover() {
    startMusic();
    if (isOpen || fadingRef.current) return;
    const video = videoRef.current;
    if (!video) return;
    if (tappedRef.current && !video.paused) return;
    tappedRef.current = true;
    video.muted = true;
    if (video.paused && video.currentTime > 0.05) video.currentTime = 0;
    setPlaying(true);
    const pending = video.play();
    if (pending) {
      void pending.catch(() => {
        if (!video.paused) return;
        tappedRef.current = false;
        setPlaying(false);
      });
    }
  }

  function toggleSound() {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    const audio = audioRef.current ?? music();
    audio.muted = next;
    if (!next) void audio.play().catch(() => {});
  }

  return (
    <main className={`relative bg-[#FAF0F3] ${isOpen ? "min-h-[100dvh]" : "h-[100dvh] overflow-hidden"}`}>
      <Petals />
      <Invitation
        language={language}
        onLanguage={setLanguage}
        revealed={printed || settled}
        settled={settled}
        inEnvelope={showEnvelope}
        lifting={lifting}
        muted={muted}
        onToggleSound={toggleSound}
      />
      {showEnvelope ? (
        <div className="fixed inset-0 z-50 flex w-full flex-col items-center justify-center">
          <div
            className="absolute inset-0 bg-[#FAF0F3]"
            style={{ transition: "opacity 1.4s ease-in-out", opacity: isDissolving ? 0 : 1 }}
          />
          <EnvelopeGate
            playing={playing}
            printed={printed}
            lifting={lifting}
            isDissolving={isDissolving}
            videoRef={videoRef}
            onOpen={openCover}
            onPointerDown={startMusic}
            onCard={showCard}
            onDissolve={beginDissolve}
            onDone={endEnvelope}
          />
        </div>
      ) : null}
    </main>
  );
}
