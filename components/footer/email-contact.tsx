'use client';

import { Check, Copy, Mail } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/link/link';
import { email } from '@/lib/constants';
import { useMounted } from '@/lib/hooks/use-mounted';

export function EmailContact() {
  const address = useRef<HTMLSpanElement>(null);
  const mounted = useMounted();
  const [status, setStatus] = useState<'copied' | 'manual' | null>(null);

  // WebKit can resolve #contact before the streamed page pushes the footer down.
  useEffect(() => {
    if (window.location.hash !== '#contact') {
      return undefined;
    }
    const frame = requestAnimationFrame(() => {
      const heading = document.querySelector('#contact:target');
      if (
        heading !== null &&
        heading.getBoundingClientRect().top >= window.innerHeight
      ) {
        heading.scrollIntoView();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (status === null) {
      return undefined;
    }
    const timer = window.setTimeout(() => setStatus(null), 3000);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus('copied');
    } catch {
      if (address.current !== null) {
        window.getSelection()?.selectAllChildren(address.current);
      }
      setStatus('manual');
    }
  }

  return (
    <>
      <div className="bg-foreground text-background flex rounded-xl">
        <Link
          className="pressable hover:bg-background/15 inline-flex min-h-11 items-center gap-2 rounded-l-xl rounded-r-none px-2 min-[22rem]:px-3 sm:min-h-12 sm:px-4"
          href={`mailto:${email}`}
        >
          <Mail
            aria-hidden="true"
            className="hidden size-4 min-[22rem]:block"
          />
          <span
            className="select-all selection:bg-teal-200 selection:text-black"
            ref={address}
          >
            {email}
          </span>
        </Link>
        <Button
          aria-label="Copy email address"
          className="border-background/20 hover:bg-background/15 rounded-l-none rounded-r-xl border-l sm:size-12"
          disabled={!mounted}
          onClick={copyEmail}
          size="icon"
          title="Copy email address"
        >
          {status === 'copied' ? (
            <Check aria-hidden="true" />
          ) : (
            <Copy aria-hidden="true" />
          )}
        </Button>
      </div>
      <output className="text-muted-foreground absolute inset-x-0 top-full mt-2">
        {status === 'copied' && 'Email address copied'}
        {status === 'manual' && 'Copy the selected address.'}
      </output>
    </>
  );
}
