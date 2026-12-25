'use client';

import { useCallback, useRef } from 'react';
import { Snowflake, Sparkles, ThermometerSnowflake } from 'lucide-react';
import type { FlavorConfig, ServeModeStop } from '@/lib/mojoData';

interface ServeModeSliderProps {
  flavor: FlavorConfig;
  serveProgress: number; // Continuous 0..2
  onChangeProgress: (next: number) => void;
}

export default function ServeModeSlider({
  flavor,
  serveProgress,
  onChangeProgress,
}: ServeModeSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const activeIdx = Math.round(
    Math.max(0, Math.min(2, serveProgress))
  ) as 0 | 1 | 2;
  const activeStop: ServeModeStop = flavor.serveModes[activeIdx];

  const updateFromClientX = useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const ratio = Math.max(
        0,
        Math.min(1, (clientX - rect.left) / Math.max(1, rect.width))
      );
      onChangeProgress(ratio * 2);
    },
    [onChangeProgress]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const snapped = Math.round(Math.max(0, Math.min(2, serveProgress)));
    onChangeProgress(snapped);
  };

  const thumbPercent = (serveProgress / 2) * 100;

  return (
    <div className="w-full text-white">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
        Serve Ritual · {flavor.name}
      </p>

      <h2 className="mt-3 text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.04] tracking-[-0.03em] text-white">
        How do you pour your MOJO?
      </h2>

      {/* Frosted pill slider track with concentric ring-thumb */}
      <div className="mt-7">
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="slider"
          aria-label="Serve mode"
          aria-valuemin={0}
          aria-valuemax={2}
          aria-valuenow={activeIdx}
          aria-valuetext={activeStop.label}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight')
              onChangeProgress(Math.min(2, activeIdx + 1));
            if (e.key === 'ArrowLeft')
              onChangeProgress(Math.max(0, activeIdx - 1));
          }}
          className="relative flex h-12 cursor-grab active:cursor-grabbing select-none touch-none items-center rounded-full border border-white/15 bg-white/[0.07] px-5 backdrop-blur-md"
        >
          <div className="relative h-[2px] w-full rounded-full bg-white/25">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-white"
              style={{ width: `${thumbPercent}%` }}
            />
            {[0, 50, 100].map((pct) => (
              <span
                key={pct}
                className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/55"
                style={{ left: `${pct}%` }}
              />
            ))}
            {/* Concentric ring-thumb matching reference */}
            <div
              className="absolute top-1/2 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-white/25 shadow-[0_4px_18px_rgba(0,0,0,0.28)] backdrop-blur-sm transition-transform duration-150"
              style={{ left: `${thumbPercent}%` }}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-white" />
            </div>
          </div>
        </div>

        {/* 3 crisp rounded-full mode pills with active icon */}
        <div className="mt-3.5 flex flex-wrap sm:grid sm:grid-cols-3 gap-2">
          {flavor.serveModes.map((stop, idx) => {
            const isSelected = idx === activeIdx;
            const Icon =
              idx === 0
                ? ThermometerSnowflake
                : idx === 1
                ? Snowflake
                : Sparkles;
            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => onChangeProgress(idx)}
                aria-pressed={isSelected}
                className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs sm:text-[13px] font-medium transition-all duration-300 ${
                  isSelected
                    ? 'bg-white text-[#18181B] font-semibold shadow-[0_10px_28px_rgba(0,0,0,0.18)]'
                    : 'border border-white/15 bg-white/[0.06] text-white/80 backdrop-blur-md hover:bg-white/[0.14] hover:text-white'
                }`}
              >
                {isSelected && <Icon className="h-3.5 w-3.5 shrink-0" />}
                <span className="truncate">{stop.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Soft frosted glass recipe card matching reference */}
      <div className="mt-6 rounded-3xl border border-white/15 bg-white/[0.08] p-6 sm:p-8 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/65">
            {activeStop.tempLabel}
          </span>
          <span className="text-sm font-semibold text-white">
            {activeStop.recipeTitle}
          </span>
        </div>

        <p className="mt-4 text-base sm:text-[1.0625rem] leading-relaxed text-white/95">
          {activeStop.tastingNote}
        </p>

        <div className="mt-6 border-t border-white/15 pt-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">
            Garnish suggestion
          </p>
          <ul className="mt-3 space-y-2.5">
            {activeStop.ingredients.map((item, idx) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm leading-relaxed text-white/90"
              >
                <span className="mt-0.5 text-xs font-semibold text-white/55">
                  0{idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
