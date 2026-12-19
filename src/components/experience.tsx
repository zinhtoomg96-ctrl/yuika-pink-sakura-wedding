"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { InvitationScroll } from "@/components/invitation-scroll";
import { LanguageSwitch } from "@/components/language-switch";
import { weddingConfig } from "@/config/weddingConfig";
import { copy, type Language } from "@/lib/copy";

type Phase = "locked" | "revealing" | "open";
const MUSIC_TARGET_VOLUME = weddingConfig.opening.musicVolume;

export function Experience() {
  const [phase, setPhase] = useState<Phase>("locked");
  const [language, setLanguage] = useState<Language>("my");
  const [muted, setMuted] = useState(false);
  const timerRef = useRef<number | null>(null);
  const phaseRef = useRef<Phase>("locked");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mutedRef = useRef(false);
  const text = copy[language];

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const silence = () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      mutedRef.current = false;
      setMuted(false);
      setPhase("locked");
      window.scrollTo(0, 0);
    };
    const onVisibility = () => {
      const audio = audioRef.current;
      if (document.hidden) {
        audio?.pause();
        return;
      }
      if (audio && !mutedRef.current && phaseRef.current !== "locked" && audio.paused) {
        void audio.play().catch(() => {});
      }
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", silence);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", silence);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = phase === "open" ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [phase]);

  useEffect(() => {
    document.documentElement.lang = language === "my" ? "my" : language === "ja" ? "ja" : "en";
  }, [language]);

  const unlock = useCallback(() => {
    if (phaseRef.current !== "locked") return;
    const audio = audioRef.current;
    if (audio) {
      audio.loop = true;
      audio.muted = mutedRef.current;
      audio.volume = MUSIC_TARGET_VOLUME;
      void audio.play().catch(() => {});
    }
    setPhase("revealing");
    timerRef.current = window.setTimeout(() => setPhase("open"), weddingConfig.opening.failsafeMs);
  }, []);

  const reveal = useCallback(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setPhase("open");
  }, []);

  function toggleMute() {
    const audio = audioRef.current;
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    if (!audio) return;
    audio.muted = next;
    if (!next && phaseRef.current !== "locked") {
      audio.volume = MUSIC_TARGET_VOLUME;
      void audio.play().catch(() => {});
    }
  }

  return (
    <div className="min-h-[100dvh] w-full bg-[#FBF3F4]">
      <audio
        ref={audioRef}
        src={weddingConfig.assets.music}
        loop
        preload="auto"
        playsInline
        className="hidden"
      />
      <InvitationScroll language={language} phase={phase} onUnlock={unlock} onOpen={reveal} />
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[80]">
        <div className="mx-auto flex w-full max-w-[480px] items-center justify-between gap-3 px-4 pt-[max(0.85rem,env(safe-area-inset-top))]">
          <div
            className="transition-opacity duration-700"
            style={{
              opacity: phase === "open" ? 1 : 0,
              pointerEvents: phase === "open" ? "auto" : "none",
            }}
            aria-hidden={phase !== "open"}
          >
            <LanguageSwitch language={language} onChange={setLanguage} />
          </div>
          {phase !== "locked" ? (
            <button
              type="button"
              className="mute-button pointer-events-auto ml-auto"
              onClick={toggleMute}
              aria-pressed={muted}
              aria-label={muted ? text.unmute : text.mute}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
