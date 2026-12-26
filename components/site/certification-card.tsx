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
import { ProgressiveImage } from '@/components/ui/progressive-image';
import { wave3Certificate } from '@/lib/site-content';
import { cn } from '@/lib/utils';
import certificatePhoto from '@/public/media/freediving/wave-3-certificate-photo.webp';

const maxTiltDegrees = 7;

const certificateRows = [
  { label: 'Name', value: wave3Certificate.name },
  { label: 'ID', value: wave3Certificate.id },
  { label: 'Cert.date', value: wave3Certificate.certifiedOn },
];

const glintPositions = [
  'wave3-glint--badge',
  'wave3-glint--edge',
  'wave3-glint--wordmark',
  'wave3-glint--corner',
];

function observeCertificate(wrapper: HTMLDivElement | null) {
  if (wrapper === null || typeof IntersectionObserver !== 'function') {
    return undefined;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        entry.target.toggleAttribute(
          'data-wave3-offscreen',
          !entry.isIntersecting,
        );
      }
    },
    // Include the aura's 1.5rem outset and the spread of its 40px blur.
    { rootMargin: '150px' },
  );
  observer.observe(wrapper);
  return () => {
    observer.disconnect();
    wrapper.removeAttribute('data-wave3-offscreen');
  };
}

function setTilt(element: HTMLElement, x: number, y: number) {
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
      className="h-auto w-full drop-shadow-lg"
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
          <stop offset="0%" stopColor="#9a3a72" />
          <stop offset="100%" stopColor="#6e2350" />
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

function Glint({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn('wave3-glint', className)}
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M12 0c.5 6.6 5.4 11.5 12 12-6.6.5-11.5 5.4-12 12-.5-6.6-5.4-11.5-12-12C6.6 11.5 11.5 6.6 12 0Z" />
    </svg>
  );
}

export function CertificationCard() {
  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    setTilt(
      element,
      (event.clientX - rect.left) / rect.width,
      (event.clientY - rect.top) / rect.height,
    );
  }

  function handlePointerLeave(event: PointerEvent<HTMLDivElement>) {
    setTilt(event.currentTarget, 0.5, 0.5);
  }

  return (
    <Dialog>
      <div className="relative w-full max-w-xl" ref={observeCertificate}>
        <div
          aria-hidden="true"
          className="wave3-aura pointer-events-none absolute -inset-3 rounded-3xl blur-2xl md:-inset-6"
        />
        <div className="wave3-frame relative">
          <div
            className="wave3-card"
            onPointerLeave={handlePointerLeave}
            onPointerMove={handlePointerMove}
          >
            <div className="wave3-band-top">
              <MolchanovsWordmark
                className="wave3-wordmark"
                fill="url(#wave3-gold)"
              />
              <svg
                aria-hidden="true"
                className="wave3-edu"
                fill="url(#wave3-gold)"
                viewBox="0 0 104 34"
              >
                <text fontSize="14" fontWeight="600" letterSpacing="0.9" y="13">
                  FREEDIVING
                </text>
                <text fontSize="14" fontWeight="600" letterSpacing="0.9" y="31">
                  EDUCATION
                </text>
              </svg>
              <span className="sr-only">Molchanovs Freediving Education</span>
            </div>

            <div className="wave3-badge">
              <Wave3Badge />
            </div>

            <div className="wave3-info">
              <div className="wave3-info-head">
                <span className="wave3-shiny font-semibold">
                  {wave3Certificate.level}
                </span>
                <Glint className="wave3-glint--title" />
                <span>{wave3Certificate.scope}</span>
              </div>
              <span className="wave3-title wave3-shiny font-semibold uppercase">
                Master Freediver
              </span>
              <dl className="wave3-rows">
                {certificateRows.map((row) => (
                  <div className="contents" key={row.label}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <DialogTrigger
              aria-label="Show certificate QR code"
              className="wave3-qr"
              type="button"
            >
              <QrCode aria-hidden="true" className="size-1/2" />
            </DialogTrigger>

            <div className="wave3-photo">
              <ProgressiveImage
                alt="Glenn in a wetsuit in the pool during his Wave 3 course"
                className="object-cover"
                fill
                sizes="(max-width: 639px) 33vw, 12rem"
                src={certificatePhoto}
              />
            </div>

            <div className="wave3-band-bottom" />

            {glintPositions.map((position) => (
              <Glint className={position} key={position} />
            ))}
            <div aria-hidden="true" className="wave3-spot" />
            <div aria-hidden="true" className="wave3-glare" />
          </div>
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
