'use client';

import type { ReactNode } from 'react';

import { Preferences } from '@ui-sdk/react/preferences';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

import { useHistoryTransition } from '@/components/navigation/use-history-transition';
import { colorScheme } from '@/lib/theme';

const Analytics = dynamic(
  () => import('@vercel/analytics/react').then((mod) => mod.Analytics),
  { ssr: false },
);

const SpeedInsights = dynamic(
  () => import('@vercel/speed-insights/next').then((mod) => mod.SpeedInsights),
  { ssr: false },
);

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  useHistoryTransition();
  return <Preferences preferences={[colorScheme]}>{children}</Preferences>;
}

export function SiteTelemetry() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(() => {
        setReady(true);
      });

      return () => {
        window.cancelIdleCallback(id);
      };
    }

    const timeout = window.setTimeout(() => {
      setReady(true);
    }, 1500);

    return () => {
      window.clearTimeout(timeout);
    };
  }, []);

  if (!ready) {
    return null;
  }

  return (
    <>
      <SpeedInsights />
      <Analytics />
    </>
  );
}
