'use client';

import { useEffect, useState } from 'react';

interface ServeAtmosphereProps {
  isServeActive: boolean;
  serveStopIdx: 0 | 1 | 2;
}

/**
 * Hybrid photographic "sandwich" atmosphere for the Serve section:
 * - Behind <CanCanvas> (z-[6]..z-[8]): oversized subtle "mojo" watermark, rising screen-blend cold vapor mist, and crushed-ice-back.png
 * - In front of <CanCanvas> (z-[14]..z-[15]): crushed-ice-front.png (nestling the bottom 15–20% of the 3D can inside the ice bed) + foreground cold mist wisp
 * Strictly hidden (opacity 0 + slide down) whenever outside #serve (Hero / Story / Pack).
 */
export default function ServeAtmosphere({
  isServeActive,
  serveStopIdx,
}: ServeAtmosphereProps) {
  const [mouseOffset, setMouseOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  const showIce = isServeActive && serveStopIdx === 1;
  const showMist = isServeActive && (serveStopIdx === 0 || serveStopIdx === 1);

  // Subtle mouse parallax while Serve section is visible
  useEffect(() => {
    if (!isServeActive) return;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2; // -1..1
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      setMouseOffset({ x: nx, y: ny });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [isServeActive]);

  const backShiftX = mouseOffset.x * -10;
  const backShiftY = mouseOffset.y * -4;
  const frontShiftX = mouseOffset.x * -18;
  const frontShiftY = mouseOffset.y * -7;

  return (
    <>
      {/* ====================================================================
          BEHIND 3D CAN LAYER 1 (z-[6]): Oversized semi-transparent "mojo" type
      ==================================================================== */}
      <div
        className={`pointer-events-none fixed inset-0 z-[6] overflow-hidden select-none transition-opacity duration-700 ${
          isServeActive ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      >
        <span className="hidden md:block absolute right-[-2vw] top-[15vh] font-sans text-[23vw] font-extrabold leading-none tracking-[-0.06em] lowercase text-white/[0.08]">
          mojo
        </span>
      </div>

      {/* ====================================================================
          BEHIND 3D CAN LAYER 2 (z-[7]): Rising Screen-Blend Cold Vapor Mist
          Active in Ice Cold (4°C) and Over Crushed Ice; dissolves in Spritz & outside Serve
      ==================================================================== */}
      <div
        className={`pointer-events-none fixed inset-0 z-[7] overflow-hidden transition-opacity duration-700 ${
          showMist ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ mixBlendMode: 'screen' }}
        aria-hidden="true"
      >
        {/* Back mist cloud A */}
        <div
          className="animate-mist-rise-a absolute -bottom-[8vh] right-[2vw] h-[54vh] w-[96vw] md:w-[58vw] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse 65% 58% at 52% 62%, rgba(226, 245, 255, 0.34) 0%, rgba(200, 234, 248, 0.16) 44%, rgba(200, 234, 248, 0) 76%)',
          }}
        />
        {/* Back mist cloud B */}
        <div
          className="animate-mist-rise-b absolute bottom-[4vh] right-[12vw] h-[48vh] w-[82vw] md:w-[46vw] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse 60% 54% at 48% 58%, rgba(235, 248, 255, 0.28) 0%, rgba(206, 236, 246, 0.12) 48%, rgba(206, 236, 246, 0) 78%)',
          }}
        />
      </div>

      {/* ====================================================================
          BEHIND 3D CAN LAYER 3 (z-[8]): Photorealistic Crushed Ice Back Mound
      ==================================================================== */}
      <div
        className="pointer-events-none fixed inset-0 z-[8] overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute bottom-[55vh] inset-x-0 mx-auto w-[340px] md:bottom-0 md:left-auto md:right-0 md:mx-0 md:w-[64vw] md:max-w-[980px] transition-all duration-700 ease-out will-change-transform"
          style={{
            opacity: showIce ? 0.96 : 0,
            transform: showIce
              ? `translate3d(${backShiftX.toFixed(1)}px, ${backShiftY.toFixed(
                  1
                )}px, 0) scale(1.02)`
              : 'translate3d(0px, 38%, 0) scale(0.96)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/serve/crushed-ice-back.png"
            alt=""
            className="w-full h-auto block select-none [mask-image:linear-gradient(to_bottom,black_70%,transparent_100%)] md:[mask-image:none]"
          />
        </div>
      </div>

      {/* ====================================================================
          IN FRONT OF 3D CAN LAYER 1 (z-[14]): Photorealistic Crushed Ice Front Bed
          Covers lower ~15-20% of the 3D can so it sits nestled INSIDE the ice mound
      ==================================================================== */}
      <div
        className="pointer-events-none fixed inset-0 z-[14] overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute bottom-[54vh] inset-x-0 mx-auto w-[330px] md:bottom-[-10px] md:left-auto md:right-[-1vw] md:mx-0 md:w-[66vw] md:max-w-[1020px] transition-all duration-700 ease-out will-change-transform"
          style={{
            opacity: showIce ? 1 : 0,
            transform: showIce
              ? `translate3d(${frontShiftX.toFixed(1)}px, ${frontShiftY.toFixed(
                  1
                )}px, 0) scale(1.02)`
              : 'translate3d(0px, 44%, 0) scale(0.95)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/serve/crushed-ice-front.png"
            alt=""
            className="w-full h-auto block select-none [mask-image:linear-gradient(to_bottom,black_62%,transparent_100%)] md:[mask-image:none]"
          />
        </div>
      </div>

      {/* ====================================================================
          IN FRONT OF 3D CAN LAYER 2 (z-[15]): Delicate Foreground Cold Mist Wisp
      ==================================================================== */}
      <div
        className={`pointer-events-none fixed inset-0 z-[15] overflow-hidden transition-opacity duration-700 ${
          showMist ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ mixBlendMode: 'screen' }}
        aria-hidden="true"
      >
        <div
          className="animate-mist-rise-front hidden md:block absolute -bottom-[6vh] right-[4vw] h-[36vh] w-[54vw] rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(ellipse 68% 55% at 54% 68%, rgba(232, 248, 255, 0.28) 0%, rgba(210, 238, 250, 0.12) 48%, rgba(210, 238, 250, 0) 78%)',
          }}
        />
      </div>
    </>
  );
}
