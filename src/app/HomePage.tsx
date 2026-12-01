"use client";

import Link from 'next/link';
import { useEffect, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import 'swiper/css';
import { Reveal } from "@/components/site/Reveal";
import type { RevealPreset } from "@/components/site/Reveal";
import { PaymentSection } from "@/components/site/PaymentSection";
import { Typewriter } from "@/components/site/Typewriter";
import type { TypeSegment } from "@/components/site/Typewriter";
import { ActionLink, ContentStatus, Eyebrow, Section, SectionHead, StatBlock, BallIcon } from "@/components/site/Primitives";
import { useEvents, useProgrammes, useTeamMembers } from "@/hooks/use-site-content";
import type { Programme, SiteEvent, TeamMember } from "@/lib/api";
import {
  club,
  heroStats,
  img,
  journey,
  missionPillars,
  partnership,
  visionPillars,
} from "@/lib/site-data";

export default Home;

// Hero copy typed out after the 5-second film-only opening (the heading fades in between them).
const heroKicker: TypeSegment[] = [{ text: club.kicker }];
const heroBody: TypeSegment[] = [
  { text: club.malayalam, className: "text-2xl font-bold text-accent md:text-3xl" },
  { text: " a world class grassroots academy in Keralam, built to place Indian players on the global stage." },
];

// "01 Dec – 17 Dec 2026", or "01 Dec 2026" for a one-day event. Once the event has started, "NOW ON"
// replaces the start date ("NOW ON – 17 Dec 2026"). The API has already dropped events that have ended.
function eventDates(event: SiteEvent) {
  const date = (iso: string, withYear: boolean) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      ...(withYear ? { year: "numeric" } : {}),
    });
  const today = new Date().toLocaleDateString("en-CA");
  const end = date(event.endDate, true);
  const oneDay = event.endDate === event.startDate;
  if (event.startDate <= today) return oneDay ? "NOW ON" : `NOW ON – ${end}`;
  return oneDay ? end : `${date(event.startDate, false)} – ${end}`;
}

function Home({
  programmes: initialProgrammes,
  events: initialEvents,
  team: initialTeam,
}: {
  programmes?: Programme[] | undefined;
  events?: SiteEvent[] | undefined;
  team?: TeamMember[] | undefined;
}) {
  const programmes = useProgrammes(initialProgrammes);
  // The API returns only events that have not ended, soonest first.
  const eventsQuery = useEvents(initialEvents);
  const events = eventsQuery.data ?? [];
  // Event photo opened full size.
  const [eventPhoto, setEventPhoto] = useState<SiteEvent | null>(null);
  const team = useTeamMembers(initialTeam);
  // The hero film tries to start with sound. Browsers usually block that until the visitor interacts, so it
  // falls back to muted and unmutes on the first click, tap or key press; the button toggles it after that.
  const heroVideo = useRef<HTMLVideoElement>(null);
  const soundControls = useRef<HTMLDivElement>(null);
  const [muted, setMuted] = useState(true);
  // "Tap for sound" shows beside the speaker button until the sound has been on once.
  const [heardSound, setHeardSound] = useState(false);
  useEffect(() => {
    if (!muted) setHeardSound(true);
  }, [muted]);
  // 1 = kicker types, 2 = heading fades in, 3 = description types, 4 = buttons.
  const [typingStep, setTypingStep] = useState(1);
  useEffect(() => {
    if (typingStep !== 2) return;
    const timer = window.setTimeout(() => setTypingStep((step) => Math.max(step, 3)), 900);
    return () => window.clearTimeout(timer);
  }, [typingStep]);
  const toggleSound = () => {
    const video = heroVideo.current;
    if (!video) return;
    video.muted = !video.muted;
    if (!video.muted) void video.play().catch(() => {});
    setMuted(video.muted);
  };
  useEffect(() => {
    const video = heroVideo.current;
    if (!video) return;

    // Only completed clicks, taps and key presses count as permission for sound; a press that has only
    // started (pointerdown/touchstart) does not, and unmuting on it gets refused or pauses the video.
    const events = ["click", "touchend", "keydown"] as const;
    const removeUnlock = () => events.forEach((e) => window.removeEventListener(e, unlock));
    function unlock(e: Event) {
      // A first press on the sound controls is handled by their own click.
      if (soundControls.current?.contains(e.target as Node)) return;
      removeUnlock();
      if (!video) return;
      video.muted = false;
      setMuted(false);
      void video.play().catch(() => {
        video.muted = true;
        setMuted(true);
      });
    }

    const play = () =>
      video.play().then(
        () => setMuted(video.muted),
        () => {
          if (video.muted) return;
          video.muted = true;
          setMuted(true);
          events.forEach((e) => window.addEventListener(e, unlock, { passive: true }));
          void video.play().catch(() => {});
        },
      );

    video.muted = false;
    // Play only while the banner is on screen; pause once the visitor scrolls past.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) void play();
        else video.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      removeUnlock();
    };
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[100svh] items-end overflow-hidden">
        <video
          ref={heroVideo}
          src="/hero.mp4"
          poster="/hero-poster.jpg"
          loop
          playsInline
          preload="metadata"
          aria-label="Malabar Challengers FC academy film"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/40" />
        <div
          className="pointer-events-none absolute -top-1/3 left-1/4 h-[120vh] w-[38vw] animate-[sweep_11s_ease-in-out_infinite] opacity-40 blur-3xl"
          style={{ background: "linear-gradient(to bottom, var(--accent), transparent 70%)" }}
        />

        <div
          className="relative z-10 mx-auto w-full max-w-[1240px] px-6 pb-12 pt-28 md:px-10 md:pb-24 md:pt-36"
        >
          <Reveal>
            <div className="flex items-center gap-3">
              <BallIcon className="h-4 w-4 animate-[roll_4s_linear_infinite] text-accent" />
              <p className="eyebrow">
                <Typewriter segments={heroKicker} start={typingStep >= 1} speed={30} onDone={() => setTypingStep((s) => Math.max(s, 2))} />
              </p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <h1
              className={`display-xl mt-6 max-w-4xl text-on-dark transition-all duration-1000 ${
                typingStep >= 2 ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
              }`}
            >
              From the Football Fields of Malabar to wearing the{" "}
              <span className="bg-gradient-to-r from-[#FF9933] via-white to-[#138808] bg-clip-text text-transparent">
                Indian
              </span>{" "}
              Colours
            </h1>
          </Reveal>
          <Reveal delay={220}>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/70">
              <Typewriter segments={heroBody} start={typingStep >= 3} speed={22} onDone={() => setTypingStep((s) => Math.max(s, 4))} />
            </p>
          </Reveal>
          <Reveal delay={320}>
            <div
              className={`mt-8 flex flex-wrap items-center gap-3 transition-all duration-700 md:mt-10 ${
                typingStep >= 4 ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
              }`}
            >
              <ActionLink href="/programs">Join the academy</ActionLink>
              <ActionLink href="/gallery" variant="glass">
                Watch the academy
              </ActionLink>
            </div>
          </Reveal>

        </div>

        <div className="absolute bottom-6 right-6 z-10 flex items-center gap-6 text-white/50 md:bottom-8 md:right-8">
          <div ref={soundControls} className="flex items-center gap-3">
            {muted && !heardSound ? (
              <button
                type="button"
                onClick={toggleSound}
                className="relative flex animate-[nudge_1.6s_ease-in-out_infinite] items-center gap-2 rounded-full border-2 border-accent bg-transparent py-2 pl-4 pr-3 text-xs font-bold uppercase tracking-[0.12em] text-accent transition hover:bg-accent/15"
              >
                Tap for sound
                {/* Bouncing equaliser bars. */}
                <span className="flex h-3.5 items-end gap-[3px]" aria-hidden="true">
                  {[0, 0.25, 0.5].map((delay) => (
                    <span
                      key={delay}
                      className="h-full w-[3px] origin-bottom rounded-full bg-accent"
                      style={{ animation: `eq 0.9s ease-in-out ${delay}s infinite` }}
                    />
                  ))}
                </span>
                {/* Outlined pointer towards the speaker button. */}
                <span className="absolute -right-[7px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border-r-2 border-t-2 border-accent" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={toggleSound}
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
              aria-pressed={!muted}
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-colors hover:border-accent hover:text-accent"
            >
              {muted && !heardSound ? (
                <span className="absolute inset-0 animate-ping rounded-full border-2 border-accent" aria-hidden="true" />
              ) : null}
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                {muted ? <path d="M23 9l-6 6M17 9l6 6" /> : <path d="M15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14" />}
              </svg>
            </button>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <span className="text-[0.65rem] uppercase tracking-[0.3em]">Scroll</span>
            <span className="block h-12 w-px overflow-hidden bg-white/20">
              <span className="block h-4 w-px animate-[float_2.6s_ease-in-out_infinite] bg-accent" />
            </span>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <Reveal>
        <div className="overflow-hidden border-y border-border bg-surface py-5">
        <div className="flex w-max animate-[marquee_34s_linear_infinite] gap-12 pr-12">
          {[0, 1].map((pass) => (
            <div key={pass} className="flex shrink-0 items-center gap-12">
              {["Grassroots to professional", "Argentinos Juniors partner", "", "Keralam's football revival", "Not-for-profit, always"].map(
                (word) => (
                  <span
                    key={word}
                    className="flex items-center gap-4 whitespace-nowrap text-sm uppercase tracking-[0.22em] text-muted-foreground"
                  >
                    <BallIcon className="h-3.5 w-3.5 text-accent" />
                    {word}
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
        </div>
      </Reveal>

      {/* About preview */}
      <Section className="pitch-grid">
        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <SectionHead
              eyebrow="About the club"
              title={<>A not for profit built to change Indian football</>}
              body={`${club.foundation} is a Section 8 Company, not for profit, founded by retired civil servants and their associates, focused solely on promoting football in Keralam and across India. MSRF owns and operates ${club.short}.`}
            />
            <div className="mt-8 flex flex-wrap gap-3 md:mt-10">
              <ActionLink href="/about" variant="ghost">
                Our story
              </ActionLink>
            </div>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {missionPillars.slice(0, 4).map((pillar, index) => {
              const presets: ("up" | "scale" | "left" | "blur")[] = ["up", "scale", "left", "blur"];
              return (
                <Reveal key={pillar.title} delay={index * 90} preset={presets[index % presets.length] as RevealPreset}>
                  <article className="glass lift h-full rounded-3xl p-7">
                    <p className="font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.2em] text-accent">
                      0{index + 1}
                    </p>
                    <h3 className="mt-4 text-lg">{pillar.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{pillar.body}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </Section>

      {/* Vision */}
      <Section className="bg-surface">
        <Reveal>
          <SectionHead
            eyebrow="Our vision"
            title="Four commitments that shape every session"
            align="center"
          />
        </Reveal>
        <div className="mt-10 grid gap-6 md:mt-16 md:grid-cols-2 lg:grid-cols-4">
          {visionPillars.map((pillar, index) => {
            const presets: ("down" | "right" | "up" | "blur")[] = ["down", "right", "up", "blur"];
            return (
              <Reveal key={pillar.title} delay={index * 90} preset={presets[index % presets.length] as RevealPreset}>
                <article className="lift group h-full overflow-hidden rounded-3xl border border-border bg-card">
                  <div className="relative aspect-4/3 overflow-hidden">
                    <img
                      src={pillar.image}
                      alt={pillar.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <h3 className="absolute bottom-4 left-5 text-xl uppercase text-on-dark">{pillar.title}</h3>
                  </div>
                  <p className="p-6 text-sm leading-relaxed text-muted-foreground">{pillar.body}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </Section>

      {/* Programmes preview */}
      <Section>
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Reveal>
            <SectionHead
              eyebrow="Training programmes"
              title="Pathways from first touch to becoming a professional"
            />
          </Reveal>
          <Reveal delay={120}>
            <ActionLink href="/programs" variant="ghost">
              All programmes
            </ActionLink>
          </Reveal>
        </div>
        {programmes.isPending ? (
          <ContentStatus className="mt-14">Loading programmes…</ContentStatus>
        ) : programmes.isError ? (
          <ContentStatus tone="error" className="mt-14" onRetry={() => programmes.refetch()}>
            We couldn&apos;t load the programmes right now.
          </ContentStatus>
        ) : null}
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {programmes.data?.slice(0, 3).map((program, index) => (
            <Reveal key={program.id} delay={index * 100}>
              <article className="glass lift flex h-full flex-col rounded-3xl p-8">
                <Eyebrow>Programme</Eyebrow>
                <h3 className="mt-4 text-2xl">{program.title}</h3>
                <p className="mt-4 text-sm text-muted-foreground">{program.description}</p>
                <Link
                  href={`/contact?programme=${program.id}`}
                  className="mt-auto pt-8 inline-flex items-center gap-2 text-sm font-semibold text-accent"
                >
                  Enquiry <span aria-hidden>→</span>
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Technical Partner */}
      <section className="relative bg-surface px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto w-full max-w-[1240px]">
          <div className="group relative overflow-hidden rounded-[3rem] bg-card border border-border shadow-2xl">
            {/* Background Image with Overlay */}
            <img
              src="/ar-maradona.jpeg"
              alt="Diego Maradona in the Argentinos Juniors kit on the pitch"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-top opacity-60 transition-transform duration-1000 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/60 to-black/30" />

            <div className="relative grid items-center gap-8 p-8 md:gap-12 md:p-12 lg:grid-cols-[1.5fr_1fr] lg:p-20">
              {/* Text Content */}
              <Reveal>
                <div className="inline-flex items-center gap-3 rounded-full bg-white/10 px-5 py-2.5 backdrop-blur-sm border border-white/10 mb-8">
                  <BallIcon className="h-4 w-4 text-accent" />
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-white">
                    {partnership.nickname}
                  </span>
                </div>
                
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-black tracking-tight text-white uppercase sm:text-3xl md:text-5xl">
                  Technical Partner
                </h2>
                
                <p className="mt-8 max-w-xl text-lg leading-relaxed text-white/70">
                  {partnership.body}
                </p>
                
                <div className="mt-8 flex flex-col items-start md:mt-12">
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">
                    Buenos Aires · {partnership.country}
                  </p>
                  <a
                    href="https://argentinosjuniors.com.ar/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 text-xs tracking-wide text-accent hover:underline underline-offset-4 transition-opacity duration-300 hover:opacity-80"
                  >
                    argentinosjuniors.com.ar ↗
                  </a>
                </div>
              </Reveal>

              {/* Logo Area */}
              <Reveal delay={150}>
                <div className="flex flex-col items-center lg:items-end justify-center">
                  <div className="relative flex h-72 w-72 sm:h-80 sm:w-80 items-center justify-center rounded-full bg-white/5 backdrop-blur-md border border-white/10 shadow-2xl transition-all duration-700 group-hover:bg-white/10">
                    <img
                      src={img.argentinosCrest}
                      alt="Technical Partner crest"
                      loading="lazy"
                      className="h-48 sm:h-64 w-auto object-contain drop-shadow-2xl transition-transform duration-700 group-hover:scale-110"
                    />
                  </div>
                  <div className="mt-8">
                    <ActionLink href="/partner" variant="accent">
                      Inside the partnership
                    </ActionLink>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Journey */}
      <Section className="bg-surface">
        <Reveal>
          <SectionHead
            eyebrow="The dream, transformed into reality"
            title="Three steps from a village pitch to the India jersey"
            align="center"
          />
        </Reveal>
        <div className="mt-10 grid gap-8 md:mt-16 md:grid-cols-3">
          {journey.map((item, index) => (
            <Reveal key={item.step} delay={index * 120}>
              <article className="group text-center">
                <div className="relative mx-auto aspect-square w-full max-w-[280px] overflow-hidden rounded-full border border-border">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    // The photos are pre-cut circles on white; a slight zoom keeps the white corners out of view.
                    className="h-full w-full scale-[1.08] object-cover transition-transform duration-[1200ms] group-hover:scale-[1.16]"
                  />
                </div>
                <p className="mt-8 font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.2em] text-accent">
                  {item.step}
                </p>
                <h3 className="mt-3 text-xl">{item.title}</h3>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Events */}
      <Section>
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Reveal>
            <SectionHead eyebrow="Upcoming" title="Camps, trials and Argentina visits" />
          </Reveal>
        </div>
        {eventsQuery.isPending ? (
          <ContentStatus className="mt-14">Loading upcoming events…</ContentStatus>
        ) : eventsQuery.isError ? (
          <ContentStatus tone="error" className="mt-14" onRetry={() => eventsQuery.refetch()}>
            We couldn&apos;t load the upcoming events right now.
          </ContentStatus>
        ) : events.length === 0 ? (
          <Reveal>
            <div className="glass relative mt-14 overflow-hidden rounded-[2rem] px-8 py-12 text-center md:px-14 md:py-16">
              <div
                className="pointer-events-none absolute -top-1/2 left-1/2 h-[40vh] w-[40vw] -translate-x-1/2 opacity-20 blur-3xl"
                style={{ background: "radial-gradient(circle, var(--accent), transparent 65%)" }}
              />
              <div className="relative mx-auto flex max-w-xl flex-col items-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                    <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
                    <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
                  </svg>
                </span>
                <h3 className="mt-6 text-2xl md:text-3xl">No upcoming events as of now</h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  New camps, trials and Argentina visits will be announced here soon. Get in touch to hear about the
                  next one first.
                </p>
                <div className="mt-8">
                  <ActionLink href="/contact" variant="ghost">
                    Contact us
                  </ActionLink>
                </div>
              </div>
            </div>
          </Reveal>
        ) : null}
        <div className={`mt-14 divide-y divide-border border-y border-border ${events.length === 0 ? "hidden" : ""}`}>
          {events.map((event, index) => (
            <Reveal key={event.id} delay={index * 90}>
              {/* Same columns on every row: image (or placeholder) · date, title and description · Register. */}
              <div className="grid grid-cols-[4.5rem_1fr] items-center gap-x-5 gap-y-4 py-7 sm:grid-cols-[7rem_1fr_auto] sm:gap-x-8">
                {event.photoUrl ? (
                  <button
                    type="button"
                    onClick={() => setEventPhoto(event)}
                    aria-label={`View photo: ${event.title}`}
                    className="group/photo relative aspect-square w-full overflow-hidden rounded-2xl border border-border"
                  >
                    <img
                      src={event.photoUrl}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover/photo:scale-105"
                    />
                  </button>
                ) : (
                  <span
                    aria-hidden
                    className="flex aspect-square w-full items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 text-accent"
                  >
                    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
                      <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
                    </svg>
                  </span>
                )}
                <div className="min-w-0">
                  <p className="font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.2em] text-accent">
                    {eventDates(event)}
                  </p>
                  <h3 className="mt-2 text-xl">{event.title}</h3>
                  {event.description ? (
                    <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-muted-foreground">{event.description}</p>
                  ) : null}
                </div>
                <Link
                  href={`/contact?programme=${event.id}`}
                  className="col-start-2 text-sm font-semibold text-muted-foreground transition-all hover:translate-x-1 hover:text-accent sm:col-start-auto"
                >
                  Register →
                </Link>
              </div>
            </Reveal>
          ))}
        </div>

        <DialogPrimitive.Root open={Boolean(eventPhoto)} onOpenChange={(open) => !open && setEventPhoto(null)}>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/90 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
            <DialogPrimitive.Content
              className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 outline-none sm:p-10"
              onClick={(e) => {
                if (e.target === e.currentTarget) setEventPhoto(null);
              }}
            >
              {eventPhoto?.photoUrl ? (
                <>
                  <DialogPrimitive.Title className="sr-only">{eventPhoto.title}</DialogPrimitive.Title>
                  <DialogPrimitive.Description className="sr-only">Event photo</DialogPrimitive.Description>
                  <DialogPrimitive.Close
                    className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/80"
                    aria-label="Close preview"
                  >
                    <X className="h-5 w-5" />
                  </DialogPrimitive.Close>
                  <img
                    src={eventPhoto.photoUrl}
                    alt={eventPhoto.title}
                    className="max-h-[78vh] max-w-full rounded-2xl object-contain shadow-2xl"
                  />
                  <div className="mt-4 max-w-2xl text-center">
                    <p className="text-[0.65rem] uppercase tracking-[0.22em] text-accent">{eventDates(eventPhoto)}</p>
                    <p className="mt-1 text-sm font-medium text-on-dark">{eventPhoto.title}</p>
                  </div>
                </>
              ) : null}
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
      </Section>

      {/* Leadership preview */}
      <Section className="bg-surface">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Reveal>
            <SectionHead
              eyebrow="Governance"
              title="Led by people who have run states"
              body="Retired civil servants, diplomats and the professionals — governing the academy with the standards they brought to public service."
            />
          </Reveal>
          <Reveal delay={120}>
            <ActionLink href="/about" variant="ghost">
              Meet the board
            </ActionLink>
          </Reveal>
        </div>
        {team.isPending ? (
          <ContentStatus className="mt-14">Loading the board…</ContentStatus>
        ) : team.isError ? (
          <ContentStatus tone="error" className="mt-14" onRetry={() => team.refetch()}>
            We couldn&apos;t load the board right now.
          </ContentStatus>
        ) : null}
        {team.data?.length ? (
        <Reveal delay={240}>
          <div className="mt-14">
          <Swiper
            modules={[Autoplay]}
            spaceBetween={24}
            slidesPerView={1}
            breakpoints={{
              640: { slidesPerView: 2 },
              1024: { slidesPerView: 4 },
            }}
            autoplay={{ delay: 3000, disableOnInteraction: false }}
            // Swiper's loop mode needs more slides than are visible at once.
            loop={team.data.length > 4}
          >
            {team.data.map((member) => (
              // h-auto lets Swiper's flex row stretch every slide to the tallest card.
              <SwiperSlide key={member.id} className="h-auto!">
                <article className="lift group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card">
                  <div className="aspect-[3/4] shrink-0 overflow-hidden flex items-center justify-center bg-muted">
                    {member.photoUrl ? (
                      <img src={member.photoUrl} alt={member.name} loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-8xl font-bold text-muted-foreground/30 uppercase">
                        {member.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 p-6">
                    <p className="eyebrow">{member.designation}</p>
                    <h3 className="mt-3 text-base">{member.name}</h3>
                  </div>
                </article>
              </SwiperSlide>
            ))}
          </Swiper>
          </div>
        </Reveal>
        ) : null}
      </Section>

      {/* Payment confirmation */}
      <PaymentSection />

      {/* CTA */}
      <Section>
        <Reveal>
          <div className="glass relative overflow-hidden rounded-[2.5rem] px-8 py-12 text-center md:px-16 md:py-20">
            <div
              className="pointer-events-none absolute -top-1/2 left-1/2 h-[60vh] w-[60vw] -translate-x-1/2 animate-[sweep_12s_ease-in-out_infinite] opacity-30 blur-3xl"
              style={{ background: "radial-gradient(circle, var(--accent), transparent 65%)" }}
            />
            <div className="relative">
              <Eyebrow>Admissions open</Eyebrow>
              <h2 className="display-lg mx-auto mt-6 max-w-3xl">Bring your child to the trials</h2>
              <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
                Speak to our academy team about age groups, batches and the professional pathway.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3 md:mt-10">
                <ActionLink href="/contact">Book a trial</ActionLink>
                <a
                  href={`tel:${club.phoneHref}`}
                  className="inline-flex items-center justify-center rounded-full border border-border px-7 py-3.5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
                >
                  {club.phone}
                </a>
              </div>

            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}
