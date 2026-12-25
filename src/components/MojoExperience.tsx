'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowDown } from 'lucide-react';
import Navbar from '@/components/Navbar';
import ServeModeSlider from '@/components/ServeModeSlider';
import ServeAtmosphere from '@/components/ServeAtmosphere';
import PackModal from '@/components/PackModal';
import {
  canScrollState,
  FLAVOR_LIST,
  INITIAL_CAN_POSE,
  MOJO_FLAVORS,
  PAIRING_ITEMS,
  type FlavorId,
} from '@/lib/mojoData';

const CanCanvas = dynamic(() => import('@/components/canvas/CanCanvas'), {
  ssr: false,
});

const DEFAULT_PACK_COUNTS: Record<FlavorId, number> = {
  'mint-lime': 3,
  'pineapple-twist': 3,
  'aloe-lychee': 3,
  'mango-peach': 3,
};

// Mathematically continuous, non-overlapping 3D Can choreography across all sections
const POSE_HERO = { ...INITIAL_CAN_POSE };

// Story chapter: smooth sweep to left + graceful full 360° turn
const POSE_STORY_START = {
  posX: -1.35,
  posY: 0,
  posZ: 0,
  mobilePosY: 0.92,
  mobileScale: 0.5,
  desktopScale: 0.88,
  rotX: 0.06,
  rotY: 0.3,
  rotZ: 0.08,
  camZ: 6.85,
  servePresence: 0,
};

const POSE_STORY_END = {
  posX: -1.35,
  posY: 0,
  posZ: 0,
  mobilePosY: 0.92,
  mobileScale: 0.5,
  desktopScale: 0.88,
  rotX: 0.08,
  rotY: Math.PI * 2 + 0.12,
  rotZ: -0.05,
  camZ: 6.85,
  servePresence: 0,
};

// Serve chapter: right half of viewport, facing FRONT-ON toward viewer (rotY = 2*PI - 0.16)
const POSE_SERVE = {
  posX: 1.32,
  posY: -0.04,
  posZ: 0,
  mobilePosY: 1.14,
  mobileScale: 0.4,
  desktopScale: 0.88,
  rotX: 0.05,
  rotY: Math.PI * 2 - 0.16,
  rotZ: -0.04,
  camZ: 6.85,
  servePresence: 1,
};

// Finale chapter: hero can gently glides upward out of view
const POSE_FINALE_EXIT = {
  posX: 0,
  posY: 4.8,
  posZ: -0.5,
  mobilePosY: 5.2,
  mobileScale: 0.4,
  desktopScale: 0.75,
  rotX: -0.15,
  rotY: Math.PI * 2,
  rotZ: 0,
  camZ: 7.2,
  servePresence: 0,
};

type SectionTheme = 'hero' | 'story' | 'serve' | 'pack';

export default function MojoExperience() {
  const [activeFlavorId, setActiveFlavorId] = useState<FlavorId>('mint-lime');
  const [serveProgress, setServeProgress] = useState<number>(0);
  const [activeSection, setActiveSection] = useState<SectionTheme>('hero');
  const [isPackModalOpen, setIsPackModalOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const prevServeStopRef = useRef<number>(0);

  const flavor = MOJO_FLAVORS[activeFlavorId];
  const serveStopIdx = Math.round(
    Math.max(0, Math.min(2, serveProgress))
  ) as 0 | 1 | 2;
  const activeServeStop = flavor.serveModes[serveStopIdx];

  const pageBgColor =
    activeSection === 'hero'
      ? flavor.studioBg
      : activeSection === 'story'
      ? '#F7F4EE'
      : activeSection === 'serve'
      ? activeServeStop.bg
      : '#F7F4EE';

  const isNavbarDarkText =
    activeSection === 'story' ||
    activeSection === 'pack' ||
    (activeSection === 'hero' && activeFlavorId === 'mango-peach');

  // Hide the fixed single hero can once we are cleanly inside the Pack / 3D Pyramid finale
  const showFloatingCan = activeSection !== 'pack';

  // Continuously map Serve Mode slider into gentle front-facing 3D can motion
  useEffect(() => {
    const stops = flavor.serveModes;
    const clamped = Math.max(0, Math.min(2, serveProgress));
    const idxA = Math.min(1, Math.floor(clamped));
    const idxB = idxA + 1;
    const t = clamped - idxA;

    const a = stops[idxA];
    const b = stops[idxB];
    const lerp = (v0: number, v1: number, alpha: number) =>
      v0 + (v1 - v0) * alpha;

    const inServe = activeSection === 'serve';
    canScrollState.serveModeValue = clamped;
    canScrollState.serveTiltZ = inServe ? lerp(a.canTiltZ, b.canTiltZ, t) : 0;
    canScrollState.serveTiltX = inServe ? lerp(a.canTiltX, b.canTiltX, t) : 0;
    canScrollState.serveRotYOffset = inServe
      ? lerp(a.canRotYOffset, b.canRotYOffset, t)
      : 0;
    canScrollState.serveZoomOffset = inServe
      ? lerp(a.canZoomOffset, b.canZoomOffset, t)
      : 0;
    canScrollState.servePosYOffset = inServe
      ? lerp(a.canPosYOffset, b.canPosYOffset, t)
      : 0;

    // Trigger tactile torsional micro-rotation impulse whenever active Serve stop changes
    if (serveStopIdx !== prevServeStopRef.current) {
      const dir = serveStopIdx > prevServeStopRef.current ? 1 : -1;
      prevServeStopRef.current = serveStopIdx;
      if (inServe) {
        canScrollState.serveSwitchImpulse = dir * 1.35;
      }
    }
  }, [serveProgress, serveStopIdx, flavor, activeSection]);

  // Lenis Smooth Inertia Scroll + GSAP ScrollTrigger Master Choreography
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    Object.assign(canScrollState, INITIAL_CAN_POSE);

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const sectionIds: Array<{ id: string; key: SectionTheme }> = [
        { id: '#hero', key: 'hero' },
        { id: '#story', key: 'story' },
        { id: '#serve', key: 'serve' },
        { id: '#pack', key: 'pack' },
      ];

      // Deterministic active-section resolver so instant jumps ("Back to top") never miss a theme transition
      const syncActiveSection = () => {
        const probeY = window.innerHeight * 0.45;
        let resolved: SectionTheme = 'hero';
        for (const { id, key } of sectionIds) {
          const el = document.querySelector(id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= probeY) {
            resolved = key;
          }
        }
        setActiveSection(resolved);
      };

      ScrollTrigger.create({
        trigger: rootRef.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: syncActiveSection,
      });
      syncActiveSection();

      // Segment 1: Hero -> Story entry (can glides smoothly to left)
      gsap.fromTo(canScrollState, POSE_HERO, {
        ...POSE_STORY_START,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          trigger: '#story',
          start: 'top bottom',
          end: 'top 20%',
          scrub: 0.9,
        },
      });

      // Segment 1b: Graceful full 360-degree showcase spin across Story
      gsap.fromTo(canScrollState, POSE_STORY_START, {
        ...POSE_STORY_END,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          trigger: '#story',
          start: 'top 20%',
          end: 'bottom bottom',
          scrub: 0.9,
        },
      });

      // Segment 2: Story -> Serve (can glides to right half facing FRONT-ON toward viewer)
      gsap.fromTo(canScrollState, POSE_STORY_END, {
        ...POSE_SERVE,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          trigger: '#serve',
          start: 'top bottom',
          end: 'top 20%',
          scrub: 0.9,
        },
      });

      // Segment 3: Serve -> Pack / 3D Pyramid Finale (hero can glides smoothly out of view)
      gsap.fromTo(canScrollState, POSE_SERVE, {
        ...POSE_FINALE_EXIT,
        ease: 'power2.in',
        immediateRender: false,
        scrollTrigger: {
          trigger: '#pack',
          start: 'top bottom',
          end: 'top 35%',
          scrub: 0.85,
        },
      });
    }, rootRef);

    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!lenisRef.current) return;
    if (isPackModalOpen) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [isPackModalOpen]);

  const handleSelectFlavor = useCallback((id: FlavorId) => {
    setActiveFlavorId(id);
    canScrollState.activeFlavor = id;
    canScrollState.flavorSpinImpulse = 0.22;
  }, []);

  const handleNavigate = useCallback((selector: string) => {
    const target = document.querySelector(selector);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target as HTMLElement, { offset: 0 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const isHeroLightInk = activeFlavorId !== 'mango-peach';

  return (
    <div ref={rootRef} className="relative min-h-screen">
      {/* FIXED FULL-BLEED STUDIO BACKDROP (z-0) */}
      <div
        className="fixed inset-0 z-0 transition-colors duration-700 ease-out"
        style={{ backgroundColor: pageBgColor }}
        aria-hidden="true"
      />

      {/* DEEP STUDIO RADIAL GRADIENT BACKDROP FOR SERVE SECTION (Flavor-Adaptive, z-0) */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-700 ease-out"
        style={{
          opacity: activeSection === 'serve' ? 1 : 0,
          backgroundImage: activeServeStop.bgGradient,
        }}
        aria-hidden="true"
      />

      {/* SUBTLE GOLDEN-HOUR WARM GLOW OVERLAY FOR ZERO-PROOF SPRITZ MODE (z-0) */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-700 ease-out"
        style={{
          opacity:
            activeSection === 'serve'
              ? Math.max(0, Math.min(1, serveProgress - 1)) * 0.85
              : 0,
          background:
            'radial-gradient(circle at 74% 48%, rgba(255, 186, 118, 0.34) 0%, rgba(255, 160, 96, 0.12) 38%, rgba(255, 160, 96, 0) 68%)',
        }}
        aria-hidden="true"
      />

      {/* HYBRID PHOTOGRAPHIC SERVE SANDWICH: Behind-Can Mist/Ice (z-6..8) + Front-of-Can Ice/Mist (z-14..15) */}
      <ServeAtmosphere
        isServeActive={activeSection === 'serve'}
        serveStopIdx={serveStopIdx}
      />

      {/* FIXED FULL-SCREEN 3D MATTE ALUMINUM CAN CANVAS (z-10) */}
      <CanCanvas visible={showFloatingCan} />

      {/* MINIMAL TRANSPARENT FLOATING NAVBAR (z-40) */}
      <Navbar
        isDarkText={isNavbarDarkText}
        onNavigate={handleNavigate}
        onOpenPackModal={() => setIsPackModalOpen(true)}
      />

      {/* MAIN EDITORIAL SECTIONS — NO z-index ON <main>/<section> SO z-[5] SITS BEHIND CAN & z-20 IN FRONT */}
      <main className="relative">
        {/* ================================================================
            CHAPTER 1: HERO (Clean European Studio Showcase, Zero Clipping)
        ================================================================ */}
        <section
          id="hero"
          className="relative flex min-h-screen flex-col justify-between px-6 pt-24 pb-8 md:px-12 md:pt-28 md:pb-10"
          style={{ color: flavor.heroText }}
        >
          {/* BEHIND-CAN LAYER (z-[5]): Subtle refined oversized "mojo" display wordmark */}
          <div
            className="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center overflow-hidden select-none"
            aria-hidden="true"
          >
            <span
              className="font-sans text-[34vw] sm:text-[28vw] font-extrabold leading-none tracking-[-0.06em] lowercase opacity-[0.14] transition-colors duration-500"
              style={{ color: flavor.heroText }}
            >
              mojo
            </span>
          </div>

          {/* Quiet Top Editorial Subtitle (z-20) */}
          <div className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between">
            <p
              className="text-xs sm:text-sm font-medium tracking-wide"
              style={{ color: flavor.heroSubtle }}
            >
              Lemonade with natural juices · Crafted in Ukraine
            </p>
            <p
              className="hidden sm:block text-xs sm:text-sm font-medium"
              style={{ color: flavor.heroSubtle }}
            >
              330 ml · No artificial colours or flavours
            </p>
          </div>

          {/* Open Center Stage Pocket (~70% viewport height for unclipped 3D matte MOJO can) */}
          <div className="min-h-[54vh] md:min-h-[58vh]" aria-hidden="true" />

          {/* Bottom Hero Row: Active Flavor Summary + 4 Clean Flavor Selector Pills ONLY Here (z-20) */}
          <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.03em]">
                {flavor.name}
              </h1>
              <p
                className="mt-1 max-w-md text-sm sm:text-base leading-relaxed"
                style={{ color: flavor.heroSubtle }}
              >
                {flavor.tagline}
              </p>

              {/* Flavor Selector Pills (ONLY at bottom of Hero) */}
              <div
                className="mt-5 flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Choose MOJO flavor"
              >
                {FLAVOR_LIST.map((f) => {
                  const isActive = f.id === activeFlavorId;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => handleSelectFlavor(f.id)}
                      aria-pressed={isActive}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-medium backdrop-blur-md transition-all duration-300 ${
                        isActive
                          ? isHeroLightInk
                            ? 'bg-white text-[#18181B] shadow-[0_8px_24px_rgba(0,0,0,0.14)]'
                            : 'bg-[#18181B] text-white shadow-[0_8px_24px_rgba(0,0,0,0.14)]'
                          : isHeroLightInk
                          ? 'bg-white/15 text-white hover:bg-white/25'
                          : 'bg-black/[0.08] text-[#182414] hover:bg-black/[0.15]'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15"
                        style={{
                          background: `linear-gradient(135deg, ${f.canBase} 45%, ${f.canBlob} 100%)`,
                        }}
                      />
                      <span>{f.shortName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleNavigate('#story')}
              className={`self-start md:self-end inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs sm:text-sm font-medium backdrop-blur-md transition-opacity hover:opacity-100 opacity-85 ${
                isHeroLightInk
                  ? 'border-white/25 bg-white/10 text-white'
                  : 'border-[#182414]/20 bg-black/[0.05] text-[#182414]'
              }`}
            >
              <span>Explore story</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 2: STORY & NATURAL INGREDIENTS (Warm Alabaster #F7F4EE)
        ================================================================ */}
        <section
          id="story"
          className="relative flex min-h-[135vh] items-start md:items-center px-6 pt-[46vh] pb-24 md:px-12 md:py-36 text-[#18181B]"
        >
          <div className="relative z-20 mx-auto w-full max-w-7xl">
            <div className="md:ml-auto md:w-[50%] lg:w-[46%] rounded-3xl bg-[#F7F4EE]/92 p-6 sm:p-8 md:bg-transparent md:p-0 backdrop-blur-sm md:backdrop-blur-none">
              <p className="text-sm font-medium text-[#18181B]/55">
                Our Story · {flavor.name}
              </p>

              <h2 className="mt-4 text-4xl sm:text-5xl lg:text-[3.4rem] font-bold leading-[1.06] tracking-[-0.03em] text-[#18181B]">
                {flavor.storyTitle}
              </h2>

              <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#18181B]/70">
                {flavor.storyBody}
              </p>

              {/* Clean borderless editorial metrics separated by delicate 1px hairlines */}
              <div className="mt-10 grid grid-cols-3 gap-6 border-t border-black/[0.1] pt-8">
                <div>
                  <div className="text-3xl sm:text-4xl font-bold tracking-[-0.03em]">
                    {flavor.juicePct}
                  </div>
                  <div className="mt-1 text-xs sm:text-sm text-[#18181B]/60">
                    Real fruit juice
                  </div>
                </div>
                <div>
                  <div className="text-3xl sm:text-4xl font-bold tracking-[-0.03em]">
                    0%
                  </div>
                  <div className="mt-1 text-xs sm:text-sm text-[#18181B]/60">
                    Artificial dyes
                  </div>
                </div>
                <div>
                  <div className="text-3xl sm:text-4xl font-bold tracking-[-0.03em]">
                    {flavor.kcal}
                  </div>
                  <div className="mt-1 text-xs sm:text-sm text-[#18181B]/60">
                    kcal per 100 ml
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-black/[0.08] pt-5 text-sm leading-relaxed text-[#18181B]/55">
                {flavor.ingredientsList}
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 3: SERVE SECTION ("How do you pour your MOJO?")
            Generous top padding (pt-32 pb-28) + Front-facing 3D Can on Right
        ================================================================ */}
        <section
          id="serve"
          className="relative flex min-h-screen items-start md:items-center px-6 pt-[44vh] pb-24 md:px-12 md:pt-32 md:pb-28"
        >
          <div className="relative z-20 mx-auto w-full max-w-7xl">
            <div className="md:w-[50%] lg:w-[47%] rounded-3xl bg-black/20 p-6 backdrop-blur-md md:rounded-none md:bg-transparent md:p-0 md:backdrop-blur-none">
              <ServeModeSlider
                flavor={flavor}
                serveProgress={serveProgress}
                onChangeProgress={setServeProgress}
              />
            </div>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 4: MOMENTS & 3D WEBGL PYRAMID FINALE (#pack)
        ================================================================ */}
        <section
          id="pack"
          className="relative px-6 pt-28 pb-20 md:px-12 md:pt-36 md:pb-24 text-[#18181B]"
        >
          <div className="relative z-20 mx-auto w-full max-w-7xl">
            {/* Editorial Pairings Grid */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[#18181B]/55">
                  Best Paired With
                </p>
                <h2 className="mt-2 text-3xl sm:text-5xl font-bold tracking-[-0.03em]">
                  Made for bright moments.
                </h2>
              </div>
              <p className="max-w-sm text-sm sm:text-base leading-relaxed text-[#18181B]/65">
                Four fruit-forward lemonades designed to chill quickly and pair
                effortlessly from lunch to midnight.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {PAIRING_ITEMS.map((item) => {
                const matched = MOJO_FLAVORS[item.flavorId];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectFlavor(item.flavorId)}
                    className="group flex flex-col justify-between rounded-3xl p-6 sm:p-7 text-left transition-transform duration-300 hover:-translate-y-1"
                    style={{
                      backgroundColor: item.surface,
                      color: item.ink,
                    }}
                  >
                    <div>
                      <span
                        className="inline-block h-3 w-3 rounded-full"
                        style={{ backgroundColor: item.accent }}
                      />
                      <h3 className="mt-5 text-xl font-bold tracking-[-0.02em]">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed opacity-75">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-7 pt-4 border-t border-black/[0.08] text-xs font-semibold opacity-70 group-hover:opacity-100">
                      Pair with {matched.name} →
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quiet Studio 12-Pack CTA Strip */}
            <div className="mt-16 flex flex-col sm:flex-row sm:items-center justify-between gap-6 rounded-3xl bg-[#EFECE4] px-7 py-8 sm:px-10 sm:py-9">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#18181B]/50">
                  Variety Box · 12 × 330 ml
                </p>
                <h3 className="mt-2 text-2xl sm:text-3xl font-bold tracking-[-0.03em]">
                  Ready to chill a 12-Pack?
                </h3>
                <p className="mt-1 text-sm sm:text-base text-[#18181B]/65">
                  Mix any combination of Mint / Lime, Pineapple Twist, Aloe Vera
                  Lychee, and Mango Peach.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsPackModalOpen(true)}
                className="shrink-0 self-start sm:self-center rounded-full bg-[#18181B] px-6 py-3.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#18181B]/85"
              >
                Build your 12-Pack
              </button>
            </div>

            {/* Quiet Refined European Studio Footer */}
            <footer className="mt-20 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-black/[0.08] pt-8 text-sm text-[#18181B]/55">
              <div className="flex items-center gap-3">
                <span className="font-bold text-[#18181B] tracking-[-0.04em]">
                  mojo
                </span>
                <span>·</span>
                <span>Lemonade with natural juices · Crafted in Ukraine</span>
              </div>
              <button
                type="button"
                onClick={() => handleNavigate('#hero')}
                className="font-medium text-[#18181B]/75 transition-colors hover:text-[#18181B]"
              >
                Back to top ↑
              </button>
            </footer>
          </div>
        </section>
      </main>

      {/* CLEAN EUROPEAN 12-PACK MODAL */}
      <PackModal
        isOpen={isPackModalOpen}
        onClose={() => setIsPackModalOpen(false)}
        initialCounts={DEFAULT_PACK_COUNTS}
      />
    </div>
  );
}
