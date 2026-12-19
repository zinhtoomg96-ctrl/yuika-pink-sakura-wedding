"use client";

import { MapPin } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type FormEvent } from "react";
import { HeroScene } from "@/components/hero-scene";
import { OpeningGate } from "@/components/opening-gate";
import { weddingConfig } from "@/config/weddingConfig";
import { copy, type Language } from "@/lib/copy";

const inkEase = [0.22, 1, 0.36, 1] as const;
const REVEAL_DURATION = 0.7;
const REVEAL_Y = 28;
const STAGGER = 0.1;
const VENUE_STAGGER = 0.14;

const COUNTDOWN_UNITS = [
  { key: "days", left: weddingConfig.countdown.days },
  { key: "hours", left: weddingConfig.countdown.hours },
  { key: "minutes", left: weddingConfig.countdown.minutes },
  { key: "seconds", left: weddingConfig.countdown.seconds },
] as const;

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

function staggerParent(reduce: boolean, stagger = STAGGER) {
  return {
    hidden: {},
    visible: {
      transition: reduce ? { duration: 0 } : { staggerChildren: stagger, delayChildren: 0.06 },
    },
  };
}

function fadeUp(reduce: boolean) {
  return {
    hidden: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: REVEAL_Y },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : REVEAL_DURATION, ease: inkEase },
    },
  };
}

function venueLine(reduce: boolean, order = 0) {
  return {
    hidden: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduce ? 0 : REVEAL_DURATION,
        delay: reduce ? 0 : order * VENUE_STAGGER,
        ease: inkEase,
      },
    },
  };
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

function SectionFeathers() {
  return (
    <>
      <div className="section-feather section-feather-top" aria-hidden />
      <div className="section-feather section-feather-bottom" aria-hidden />
    </>
  );
}

function CornerFlourishes() {
  return (
    <>
      <span className="rsvp-flourish top-3 left-3 border-t border-l" aria-hidden />
      <span className="rsvp-flourish top-3 right-3 border-t border-r" aria-hidden />
      <span className="rsvp-flourish bottom-3 left-3 border-b border-l" aria-hidden />
      <span className="rsvp-flourish right-3 bottom-3 border-r border-b" aria-hidden />
    </>
  );
}

export function InvitationScroll({
  language,
  phase,
  onUnlock,
  onOpen,
}: {
  language: Language;
  phase: "locked" | "revealing" | "open";
  onUnlock: () => void;
  onOpen: () => void;
}) {
  const text = copy[language];
  const script = face(language);
  const parts = useCountdown(weddingConfig.event.weddingAt);
  const reduce = useReducedMotion() === true;
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [deadlineClosed, setDeadlineClosed] = useState(false);
  const [company, setCompany] = useState("");
  const [hasChildren, setHasChildren] = useState(false);
  const [childDetails, setChildDetails] = useState("");
  const formalLines = text.formal.split("\n");
  const guestTotal = 1 + accompanyingCount(company);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(weddingConfig.rsvp.localStorageKey);
      if (stored === "duplicate") setIsDuplicate(true);
      else if (stored === "success") setIsSubmitted(true);
    } catch {
      // Private browsing can block storage.
    }
    setDeadlineClosed(Date.now() > new Date(weddingConfig.event.rsvpDeadlineAt).getTime());
  }, []);

  function onReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    if (!name) return;
    const payload = {
      name,
      phone: String(data.get("phone") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      attendance: String(data.get("attendance") ?? ""),
      side: String(data.get("side") ?? ""),
      accompanyingGuests: company.trim(),
      totalGuests: guestTotal,
      hasChildren: hasChildren ? "yes" : "no",
      childDetails: hasChildren ? childDetails.trim() : "",
      dietary: String(data.get("diet") ?? "").trim(),
      wishes: String(data.get("wishes") ?? "").trim(),
      at: new Date().toISOString(),
    };
    try {
      const existing = window.localStorage.getItem(weddingConfig.rsvp.localStorageKey);
      if (existing === "success") {
        setIsDuplicate(true);
        return;
      }
      window.localStorage.setItem(weddingConfig.rsvp.localStorageKey, "success");
      const wishesRaw = window.localStorage.getItem(weddingConfig.rsvp.wishesStorageKey);
      const wishes = wishesRaw ? (JSON.parse(wishesRaw) as unknown[]) : [];
      wishes.push(payload);
      window.localStorage.setItem(weddingConfig.rsvp.wishesStorageKey, JSON.stringify(wishes));
    } catch {
      // Ignore storage failures and still thank the guest.
    }
    setIsSubmitted(true);
  }

  return (
    <article className="relative z-10 mx-auto w-full max-w-[480px] overflow-x-clip bg-[#FBF3F4] text-[#5A3140] shadow-[0_0_40px_rgba(140,90,74,0.12)]">
      <section
        className="relative mx-auto h-[100dvh] w-full max-w-[480px] overflow-hidden bg-[#FBF3F4]"
        aria-label={`${weddingConfig.groomName} & ${weddingConfig.brideName}`}
        id="intro"
      >
        <HeroScene language={language} />
        <div className="section-feather section-feather-bottom" aria-hidden />
        <button
          type="button"
          className={`rounded-full border border-[#C4A36A]/70 bg-[#FFF8F4]/90 px-5 py-2 text-[#8C5A4A] shadow-sm backdrop-blur-sm ${script}`}
          style={{
            position: "absolute",
            bottom: weddingConfig.hero.scrollBottom,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 30,
            opacity: phase === "open" ? 1 : 0,
            pointerEvents: phase === "open" ? "auto" : "none",
            transition: "opacity 400ms ease-out",
          }}
          onClick={() => {
            document.getElementById("invitation")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        >
          {text.openInvite}
        </button>
        <OpeningGate phase={phase} onUnlock={onUnlock} onOpen={onOpen} />
      </section>

      <motion.div
        inert={phase !== "open"}
        initial={reduce ? false : { opacity: 0 }}
        animate={phase === "open" ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.8, delay: reduce ? 0 : 0.12 }}
      >
        <section id="invitation" className="relative mx-auto min-h-[100dvh] w-full overflow-hidden bg-[#FBF3F4]">
          <motion.div
            className="relative min-h-[100dvh] w-full"
            initial={reduce ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={reduce ? { duration: 0 } : { duration: 0.8, ease: "easeOut" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={weddingConfig.assets.invitation}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            <SectionFeathers />
            <motion.div
              key={`invitation-${language}`}
              className="relative z-10 mx-auto flex min-h-[100dvh] w-full flex-col items-center justify-center px-[14%] py-[16%] text-center"
              initial={reduce ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.18 }}
              variants={staggerParent(reduce)}
            >
              <motion.h2 variants={fadeUp(reduce)} className={`mb-4 text-[1.2rem] leading-relaxed text-[#8C5A4A] ${script}`}>
                {text.formalTitle}
              </motion.h2>
              {formalLines.map((line, index) => (
                <motion.p
                  key={`${language}-formal-${index}`}
                  variants={fadeUp(reduce)}
                  className={`text-[0.92rem] leading-loose text-[#5A3140] ${script} ${line.trim() === "" ? "h-3" : ""}`}
                >
                  {line.trim() === "" ? "\u00a0" : line}
                </motion.p>
              ))}
              <motion.p variants={fadeUp(reduce)} className="font-script mt-5 text-3xl text-[#8C5A4A]">
                {weddingConfig.groomName} & {weddingConfig.brideName}
              </motion.p>
            </motion.div>
          </motion.div>
        </section>

        <section id="venue" className="relative mx-auto min-h-[100dvh] w-full overflow-hidden bg-[#FBF3F4]">
          <SectionFeathers />
          <div className="relative z-10 flex min-h-[100dvh] flex-col">
            <motion.div
              className="relative h-[42dvh] w-full overflow-hidden"
              initial={reduce ? false : { opacity: 0, y: 28, scale: 1.06 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.28 }}
              transition={reduce ? { duration: 0 } : { duration: 0.85, ease: "easeOut" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={weddingConfig.assets.venue} alt="" className="h-full w-full object-cover object-center" />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#FBF3F4] to-transparent" />
            </motion.div>

            <motion.div
              key={`venue-${language}`}
              className="flex flex-1 flex-col px-6 pb-10 pt-4"
              initial={reduce ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.16 }}
            >
              <motion.div variants={venueLine(reduce, 0)} className="mb-3 text-center">
                <h2 className={`text-xl text-[#8C5A4A] ${script}`}>{text.venueTitle}</h2>
              </motion.div>
              <motion.div variants={venueLine(reduce, 1)} className="text-center">
                <p className={`text-[0.95rem] leading-loose ${script}`}>{text.dateLine}</p>
              </motion.div>
              <ol className="relative mx-auto mt-6 w-full max-w-sm">
                {text.beats.map((beat, beatIndex) => (
                  <motion.li
                    key={`${beat.time}-${beat.title}`}
                    variants={venueLine(reduce, 2 + beatIndex)}
                    className={`relative flex items-start gap-3 ${beatIndex === 0 ? "pb-6" : ""}`}
                  >
                    {beatIndex < text.beats.length - 1 ? (
                      <span
                        aria-hidden
                        className="absolute top-[0.7rem] bottom-[-0.7rem] left-[4.25px] w-[1.5px] bg-[#B8894A]/60"
                      />
                    ) : null}
                    <span className="relative z-10 mt-[0.45rem] h-2.5 w-2.5 shrink-0 rounded-full bg-[#B8894A] ring-4 ring-[#B8894A]/20" />
                    <span className={`text-[0.98rem] leading-loose text-[#5A3140] ${script}`}>
                      {beat.time} {beat.title}
                    </span>
                  </motion.li>
                ))}
              </ol>
              <motion.div variants={venueLine(reduce, 4)} className="mt-8 text-center">
                <p className={`text-xs leading-relaxed tracking-[0.12em] text-[#C4A36A] ${script}`}>{text.addressLabel}</p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 5)} className="mt-1.5 text-center">
                <p className={`font-medium text-[0.95rem] leading-loose text-[#5A3140] ${script}`}>{text.venueName}</p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 6)} className="text-center">
                <p className={`text-sm leading-relaxed text-[#8C5A4A] ${script}`}>{text.addressJa}</p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 7)} className="text-center">
                <p className={`text-sm leading-relaxed text-[#8C5A4A] ${script}`}>{text.addressEn}</p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 8)} className="mt-4 text-center">
                <a
                  href={weddingConfig.venue.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center justify-center gap-2 rounded-full border border-[#C4A36A] bg-white/80 px-4 py-2 text-sm text-[#8C5A4A] ${script}`}
                >
                  <MapPin className="h-4 w-4" aria-hidden />
                  {text.maps}
                </a>
              </motion.div>
            </motion.div>
          </div>
        </section>

        <section id="gallery" className="relative mx-auto min-h-[100dvh] w-full overflow-hidden bg-[#FBF3F4] px-5 py-16">
          <SectionFeathers />
          <motion.div
            className="relative z-10"
            initial={reduce ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            variants={staggerParent(reduce, 0.12)}
          >
            <motion.h2 variants={fadeUp(reduce)} className={`mb-6 text-center text-xl text-[#8C5A4A] ${script}`}>
              {text.galleryTitle}
            </motion.h2>
            <div className="grid grid-cols-2 gap-3">
              {weddingConfig.assets.gallery.map((src, index) => (
                <motion.figure
                  key={src}
                  variants={fadeUp(reduce)}
                  className={`overflow-hidden rounded-2xl border border-[#C4A36A]/45 bg-[#FFF8F4] shadow-[0_10px_24px_rgba(140,90,74,0.08)] ${
                    index === 0 ? "col-span-2" : ""
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`${weddingConfig.groomName} & ${weddingConfig.brideName}`}
                    className={`w-full object-cover ${index === 0 ? "aspect-[5/4]" : "aspect-square"}`}
                  />
                </motion.figure>
              ))}
            </div>
          </motion.div>
        </section>

        <section id="countdown" className="relative mx-auto w-full overflow-hidden bg-[#FBF3F4] py-6" aria-label={text.countdownTitle}>
          <motion.div
            className="relative mx-auto w-full"
            initial={reduce ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={reduce ? { duration: 0 } : { duration: 0.8, ease: "easeOut" }}
          >
            <div className="relative w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={weddingConfig.assets.countdown} alt="" className="block h-auto w-full" />
              {COUNTDOWN_UNITS.map((unit, index) => (
                <div
                  key={unit.key}
                  style={{
                    position: "absolute",
                    top: weddingConfig.countdown.top,
                    left: unit.left,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <motion.p
                    className="countdown-figure font-serif font-semibold"
                    style={{ fontSize: "clamp(22px, 6.4vw, 30px)", fontWeight: 700 }}
                    initial={reduce ? false : { opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.45 }}
                    transition={
                      reduce
                        ? { duration: 0 }
                        : { duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: index * 0.1 }
                    }
                  >
                    {parts ? String(parts[index]).padStart(2, "0") : "00"}
                  </motion.p>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        <section
          id="rsvp"
          className="relative mx-auto w-full overflow-x-hidden bg-[#FBF3F4] px-3 py-8"
          style={{
            backgroundImage: "url(/invitation.jpeg)",
            backgroundRepeat: "repeat-y",
            backgroundSize: "100% auto",
            backgroundPosition: "top center",
          }}
        >
          <div className="relative mx-auto w-full overflow-hidden rounded-[1.6rem] border border-[#C4A36A]/40 bg-[#FFF9F6]/82 px-5 py-10 shadow-[0_16px_40px_rgba(140,90,74,0.08)] backdrop-blur-[1px]">
            <CornerFlourishes />
            <motion.div
              className="relative z-10 mx-auto flex w-full flex-col"
              initial={reduce ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.08 }}
              variants={staggerParent(reduce)}
            >
              <motion.p
                variants={fadeUp(reduce)}
                className={`mx-auto mb-3 max-w-full rounded-full border border-[#C4A36A]/50 bg-[#FFF8F4]/90 px-3 py-1.5 text-center text-[0.68rem] leading-relaxed text-[#8C5A4A] ${script}`}
              >
                {text.rsvpDeadline}
              </motion.p>
              <motion.h2 variants={fadeUp(reduce)} className={`mb-3 text-center text-lg leading-relaxed text-[#8C5A4A] ${script}`}>
                {text.rsvpTitle}
              </motion.h2>

              {isSubmitted || isDuplicate || deadlineClosed ? (
                <motion.p
                  initial={reduce ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduce ? 0 : REVEAL_DURATION, ease: inkEase }}
                  className={`rounded-xl border border-[#C4A36A]/50 bg-[#FFF8F4]/90 p-5 text-center leading-relaxed ${script}`}
                >
                  {deadlineClosed && !isSubmitted && !isDuplicate ? text.closed : isDuplicate ? text.duplicate : text.thanks}
                </motion.p>
              ) : (
                <motion.form variants={staggerParent(reduce)} className="space-y-2.5" onSubmit={onReply}>
                  <motion.label variants={fadeUp(reduce)} className={`block text-xs ${script}`}>
                    {text.fullName}
                    <input className="sakura-field mt-1 !py-2" name="name" required autoComplete="name" />
                  </motion.label>
                  <motion.label variants={fadeUp(reduce)} className={`block text-xs ${script}`}>
                    {text.phone}
                    <input className="sakura-field mt-1 !py-2" name="phone" required placeholder={text.phoneHint} autoComplete="tel" />
                  </motion.label>
                  <motion.label variants={fadeUp(reduce)} className={`block text-xs ${script}`}>
                    {text.email}
                    <input
                      className="sakura-field mt-1 !py-2"
                      type="email"
                      name="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder={text.emailHint}
                    />
                  </motion.label>
                  <motion.div variants={fadeUp(reduce)} className="grid grid-cols-2 gap-2">
                    <label className={`sakura-choice items-start text-[0.68rem] leading-snug ${script}`}>
                      <input type="radio" name="side" value="groom" required />
                      {text.groomSide}
                    </label>
                    <label className={`sakura-choice items-start text-[0.68rem] leading-snug ${script}`}>
                      <input type="radio" name="side" value="bride" />
                      {text.brideSide}
                    </label>
                  </motion.div>
                  <motion.div variants={fadeUp(reduce)} className="grid gap-2">
                    <label className={`sakura-choice text-[0.72rem] ${script}`}>
                      <input type="radio" name="attendance" value="accept" required />
                      {text.attend}
                    </label>
                    <label className={`sakura-choice text-[0.72rem] ${script}`}>
                      <input type="radio" name="attendance" value="decline" />
                      {text.decline}
                    </label>
                  </motion.div>
                  <motion.label variants={fadeUp(reduce)} className={`block text-xs ${script}`}>
                    {text.accompanying}
                    <textarea
                      className="sakura-field mt-1 min-h-[3.4rem] resize-y !py-2"
                      name="accompanying"
                      placeholder={text.accompanyingHint}
                      value={company}
                      onChange={(event) => setCompany(event.target.value)}
                    />
                  </motion.label>
                  <motion.fieldset variants={fadeUp(reduce)} className="grid grid-cols-2 gap-2">
                    <legend className={`col-span-2 mb-1 text-xs ${script}`}>{text.children}</legend>
                    <label className={`sakura-choice text-[0.72rem] ${script}`}>
                      <input
                        type="radio"
                        name="hasChildren"
                        value="no"
                        checked={!hasChildren}
                        onChange={() => {
                          setHasChildren(false);
                          setChildDetails("");
                        }}
                      />
                      {text.childrenNo}
                    </label>
                    <label className={`sakura-choice text-[0.72rem] ${script}`}>
                      <input
                        type="radio"
                        name="hasChildren"
                        value="yes"
                        checked={hasChildren}
                        onChange={() => setHasChildren(true)}
                      />
                      {text.childrenYes}
                    </label>
                  </motion.fieldset>
                  <AnimatePresence initial={false}>
                    {hasChildren ? (
                      <motion.div
                        key="child-details"
                        className="overflow-hidden"
                        initial={reduce ? false : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        transition={{ duration: reduce ? 0 : 0.35, ease: inkEase }}
                      >
                        <label className={`block text-xs ${script}`}>
                          {text.childDetails}
                          <input
                            className="sakura-field mt-1 !py-2"
                            name="childDetails"
                            required
                            placeholder={text.childDetailsHint}
                            value={childDetails}
                            autoComplete="off"
                            onChange={(event) => setChildDetails(event.target.value)}
                          />
                        </label>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                  <motion.label variants={fadeUp(reduce)} className={`block text-xs ${script}`}>
                    {text.guestCount}
                    <input className="sakura-field mt-1 tabular-nums !py-2" name="guests" readOnly value={guestTotal} aria-live="polite" />
                  </motion.label>
                  <motion.label variants={fadeUp(reduce)} className={`block text-xs ${script}`}>
                    {text.diet}
                    <input className="sakura-field mt-1 !py-2" name="diet" placeholder={text.dietHint} />
                  </motion.label>
                  <motion.label variants={fadeUp(reduce)} className={`block text-xs ${script}`}>
                    {text.wishes}
                    <textarea className="sakura-field mt-1 min-h-[4.4rem] resize-y !py-2" name="wishes" />
                  </motion.label>
                  <motion.button variants={fadeUp(reduce)} type="submit" className={`gold-button w-full text-sm ${script}`}>
                    {text.send}
                  </motion.button>
                </motion.form>
              )}
              <motion.p
                variants={fadeUp(reduce)}
                className={`mt-5 whitespace-pre-line text-center text-[0.72rem] leading-relaxed text-[#8C5A4A] ${script}`}
              >
                {text.arrivalNote}
              </motion.p>
            </motion.div>
          </div>
        </section>
      </motion.div>
    </article>
  );
}
