import type { ComponentPropsWithoutRef } from 'react';

import localFont from 'next/font/local';

const Geist = localFont({
  display: 'swap',
  preload: true,
  src: [
    {
      path: '../../../node_modules/@fontsource/geist/files/geist-latin-400-normal.woff2',
      style: 'normal',
      weight: '400',
    },
    {
      path: '../../../node_modules/@fontsource/geist/files/geist-latin-500-normal.woff2',
      style: 'normal',
      weight: '500',
    },
  ],
  variable: '--font-geist',
});

const GeistMono = localFont({
  display: 'swap',
  preload: false,
  src: '../../../node_modules/@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff2',
  style: 'normal',
  variable: '--font-geist-mono',
  weight: '400',
});

type HtmlProps = Omit<ComponentPropsWithoutRef<'html'>, 'className' | 'lang'>;

export function Html(props: HtmlProps) {
  return (
    <html
      className={`${Geist.variable} ${GeistMono.variable}`}
      data-scroll-behavior="smooth"
      lang="en"
      {...props}
    />
  );
}
