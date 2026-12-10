import Image from 'next/image';

import photo from '@/assets/images/photo.jpg';
import { SectionLink } from '@/components/site/section-link';

export function Hero() {
  return (
    <section className="bg-muted/40 grid items-stretch overflow-hidden rounded-xl md:grid-cols-2">
      <div className="grid content-center gap-6 p-7 md:p-10 lg:p-12">
        <div className="grid gap-2">
          <h1 className="font-medium">Hello, I&apos;m Glenn.</h1>
          <p className="text-muted-foreground">I make software.</p>
        </div>
        <div className="flex flex-wrap gap-x-6">
          <SectionLink href="#projects">Selected projects</SectionLink>
          <SectionLink href="/tech/ai">AI & interfaces</SectionLink>
        </div>
      </div>
      <figure className="grid place-items-center p-7 pt-0 md:p-10 lg:p-12">
        <Image
          alt="Portrait of Glenn smiling"
          className="size-56 rounded-full object-cover lg:size-64"
          placeholder="blur"
          preload
          quality={90}
          sizes="(min-width: 1024px) 256px, 224px"
          src={photo}
        />
      </figure>
    </section>
  );
}
