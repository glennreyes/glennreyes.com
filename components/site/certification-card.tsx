'use client';

import { ArrowUpRight, QrCode } from 'lucide-react';
import Image from 'next/image';
import type { PointerEvent } from 'react';

import {
  markPath,
  MolchanovsWordmark,
} from '@/components/site/molchanovs-logo';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Link } from '@/components/ui/link/link';
import { wave3Certificate } from '@/lib/site-content';

const maxTiltDegrees = 8;

const certificateRows = [
  { label: 'Name', value: wave3Certificate.name },
  { label: 'ID', value: wave3Certificate.id },
  { label: 'Cert.date', value: wave3Certificate.certifiedOn },
  { label: 'Instructor', value: wave3Certificate.instructor },
];

function setFoil(element: HTMLElement, x: number, y: number) {
  element.style.setProperty('--wave3-x', `${(x * 100).toFixed(1)}%`);
  element.style.setProperty('--wave3-y', `${(y * 100).toFixed(1)}%`);
  element.style.setProperty(
    '--wave3-rx',
    `${((0.5 - y) * maxTiltDegrees).toFixed(2)}deg`,
  );
  element.style.setProperty(
    '--wave3-ry',
    `${((x - 0.5) * maxTiltDegrees * 1.4).toFixed(2)}deg`,
  );
}

function Wave3Badge() {
  return (
    <svg
      aria-hidden="true"
      className="h-full w-full drop-shadow-lg"
      viewBox="-6 -6 112 127.5"
    >
      <defs>
        <linearGradient id="wave3-gold" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#fff1c1" />
          <stop offset="30%" stopColor="#e8c25a" />
          <stop offset="50%" stopColor="#fff6d6" />
          <stop offset="72%" stopColor="#c9962f" />
          <stop offset="100%" stopColor="#f5d77a" />
        </linearGradient>
        <linearGradient id="wave3-plum" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#b2478a" />
          <stop offset="100%" stopColor="#6d2350" />
        </linearGradient>
      </defs>
      <polygon
        fill="url(#wave3-plum)"
        points="50,0 100,28.87 100,86.6 50,115.47 0,86.6 0,28.87"
        stroke="url(#wave3-gold)"
        strokeLinejoin="round"
        strokeWidth="6"
      />
      <polygon
        fill="none"
        opacity="0.6"
        points="50,10.4 91,34 91,81.4 50,105.07 9,81.4 9,34"
        stroke="url(#wave3-gold)"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <path
        clipRule="evenodd"
        d={markPath}
        fill="url(#wave3-gold)"
        fillRule="evenodd"
        transform="translate(26.3 18.45) scale(0.936)"
      />
      <text
        fill="url(#wave3-gold)"
        fontSize="28"
        fontWeight="700"
        textAnchor="middle"
        x="50"
        y="88"
      >
        W3
      </text>
    </svg>
  );
}

function Sparkle({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="#f5d77a"
      viewBox="0 0 24 24"
    >
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" />
    </svg>
  );
}

export function CertificationCard() {
  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    setFoil(
      element,
      (event.clientX - rect.left) / rect.width,
      (event.clientY - rect.top) / rect.height,
    );
  }

  function handlePointerLeave(event: PointerEvent<HTMLDivElement>) {
    setFoil(event.currentTarget, 0.5, 0.3);
  }

  return (
    <Dialog>
      <div className="relative w-full max-w-xl min-w-0">
        <div
          aria-hidden="true"
          className="wave3-aura pointer-events-none absolute -inset-6 rounded-3xl blur-2xl"
        />
        <div aria-hidden="true" className="pointer-events-none">
          <Sparkle className="wave3-sparkle absolute -top-3 right-10 z-10 size-5" />
          <Sparkle className="wave3-sparkle absolute top-1/3 -right-3 z-10 size-3" />
          <Sparkle className="wave3-sparkle absolute -bottom-3 left-1/3 z-10 size-4" />
          <Sparkle className="wave3-sparkle absolute top-1/2 -left-3 z-10 size-3" />
        </div>

        <div
          className="wave3-card relative isolate overflow-hidden rounded-2xl text-white"
          onPointerLeave={handlePointerLeave}
          onPointerMove={handlePointerMove}
        >
          <div className="wave3-band flex flex-wrap items-center justify-end gap-x-3 gap-y-1 py-4 pr-4 pl-28 sm:pr-5 sm:pl-40">
            <MolchanovsWordmark
              className="h-6 w-auto max-w-full drop-shadow-md sm:h-9"
              fill="url(#wave3-gold)"
            />
            <span className="wave3-gold-text hidden leading-tight font-medium tracking-wide uppercase sm:grid">
              <span>Freediving</span>
              <span>Education</span>
            </span>
          </div>

          <div className="absolute top-3 left-4 z-10 h-24 w-20 sm:left-6 sm:h-32 sm:w-28">
            <Wave3Badge />
          </div>

          <div className="grid grid-cols-3">
            <div className="col-span-2 grid min-w-0 content-end gap-4 px-4 pt-14 pb-5 sm:px-6 sm:pt-20">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="wave3-gold-text font-medium">
                  {wave3Certificate.level}
                </span>
                <span className="text-white/85">{wave3Certificate.scope}</span>
              </div>
              <dl className="grid gap-2">
                {certificateRows.map((row) => (
                  <div className="grid sm:flex sm:gap-4" key={row.label}>
                    <dt className="font-medium text-white/85 sm:w-24 sm:shrink-0">
                      {row.label}
                    </dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
              <DialogTrigger
                aria-label="Show certificate QR code"
                className="grid size-11 place-items-center justify-self-end rounded-full bg-white/10 text-amber-100 ring-1 ring-amber-200/50 transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-200"
                type="button"
              >
                <QrCode aria-hidden="true" className="size-5" />
              </DialogTrigger>
            </div>
            <div className="wave3-photo relative col-span-1 min-h-48">
              <Image
                alt="Glenn in a wetsuit in the pool on the day of his Wave 3 course"
                className="object-cover"
                fill
                sizes="12rem"
                src="/media/freediving/wave-3-certificate-photo.webp"
              />
            </div>
          </div>

          <div className="wave3-band wave3-band--bottom h-4" />

          <div
            aria-hidden="true"
            className="wave3-foil pointer-events-none absolute inset-0 z-20"
          />
          <div
            aria-hidden="true"
            className="wave3-glare pointer-events-none absolute inset-0 z-20"
          />
          <div
            aria-hidden="true"
            className="wave3-sheen pointer-events-none absolute inset-0 z-20"
          />
        </div>
      </div>

      <DialogContent>
        <DialogTitle className="font-medium">Wave 3 certificate</DialogTitle>
        <DialogDescription className="text-muted-foreground">
          Scan to check my certificate on Molchanovs.
        </DialogDescription>
        <Image
          alt={`QR code linking to ${wave3Certificate.name}’s Molchanovs Wave 3 certificate`}
          className="mx-auto size-64 rounded-lg bg-white p-2"
          height={256}
          src="/media/freediving/wave-3-certificate-qr.svg"
          unoptimized
          width={256}
        />
        <Link
          className="hover:bg-accent focus-visible:bg-accent inline-flex min-h-11 w-fit items-center justify-self-center rounded-lg px-3 py-2 transition-colors"
          href={wave3Certificate.verifyUrl}
        >
          <span>Open certificate</span>
          <ArrowUpRight aria-hidden="true" className="ml-2 size-4" />
        </Link>
      </DialogContent>
    </Dialog>
  );
}
