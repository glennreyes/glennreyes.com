'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

import { useTheme } from '@/lib/hooks/use-theme';
import { parseResolvedTheme } from '@/lib/theme';

const GiscusBase = dynamic(() => import('@giscus/react'), { ssr: false });

export function Giscus() {
  const { resolvedTheme } = useTheme();
  const theme = parseResolvedTheme(resolvedTheme);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = containerRef.current;

    if (!element || typeof IntersectionObserver !== 'function') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px' },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="min-h-40">
      {visible ? (
        <GiscusBase
          category="Announcements"
          categoryId="DIC_kwDOAvPCOs4CVX9I"
          inputPosition="bottom"
          lang="en"
          loading="lazy"
          mapping="pathname"
          reactionsEnabled="0"
          repo="glennreyes/glennreyes.com"
          repoId="MDEwOlJlcG9zaXRvcnk0OTUyOTQwMg=="
          theme={theme === 'dark' ? 'dark_protanopia' : theme}
        />
      ) : null}
    </div>
  );
}
