'use client';

import type { PointerEvent } from 'react';

const maxTiltDegrees = 10;

function resetTilt(element: HTMLElement) {
  element.style.setProperty('--cert-x', '50%');
  element.style.setProperty('--cert-y', '35%');
  element.style.setProperty('--cert-rx', '0deg');
  element.style.setProperty('--cert-ry', '0deg');
}

export function CertificationCard() {
  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    element.style.setProperty('--cert-x', `${(x * 100).toFixed(1)}%`);
    element.style.setProperty('--cert-y', `${(y * 100).toFixed(1)}%`);
    element.style.setProperty(
      '--cert-rx',
      `${((0.5 - y) * maxTiltDegrees).toFixed(2)}deg`,
    );
    element.style.setProperty(
      '--cert-ry',
      `${((x - 0.5) * maxTiltDegrees * 1.4).toFixed(2)}deg`,
    );
  }

  function handlePointerLeave(event: PointerEvent<HTMLDivElement>) {
    resetTilt(event.currentTarget);
  }

  return (
    <div
      className="cert-card aspect-card relative isolate w-full max-w-md overflow-hidden rounded-2xl text-white select-none"
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
    >
      <div
        aria-hidden="true"
        className="cert-card__holo pointer-events-none absolute inset-0"
      />
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 w-full text-white/15"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 400 120"
      >
        <path
          d="M0 70 C 60 40, 120 100, 200 70 S 340 40, 400 70"
          stroke="currentColor"
        />
        <path
          d="M0 88 C 60 58, 120 118, 200 88 S 340 58, 400 88"
          stroke="currentColor"
        />
        <path
          d="M0 106 C 60 76, 120 136, 200 106 S 340 76, 400 106"
          stroke="currentColor"
        />
      </svg>
      <div
        aria-hidden="true"
        className="cert-card__glare pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="cert-card__sheen pointer-events-none absolute inset-0"
      />

      <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <span className="tracking-widest text-white/85 uppercase">
            Molchanovs
          </span>
          <span className="relative grid size-11 shrink-0 place-items-center">
            <span
              aria-hidden="true"
              className="cert-card__seal absolute inset-0 rounded-full"
            />
            <span className="relative grid size-9 place-items-center rounded-full bg-cyan-950 font-medium tabular-nums">
              3
            </span>
          </span>
        </div>
        <div className="grid gap-0.5">
          <span className="text-white/75">Wave 3 · Master Freediving</span>
          <span className="font-medium">Glenn Reyes</span>
        </div>
        <div className="flex items-end justify-between gap-4 text-white/75 tabular-nums">
          <span>Certified freediver</span>
          <span>Level 3 of 4</span>
        </div>
      </div>
    </div>
  );
}
