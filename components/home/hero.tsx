import photo from '@/assets/images/photo.jpg';
import { ProgressiveImage } from '@/components/ui/progressive-image';
import { name } from '@/lib/constants';

export function Hero() {
  return (
    <section className="grid grid-cols-2 items-center gap-y-5 md:gap-y-2 md:py-4">
      <div className="grid gap-2 md:self-end">
        <p className="text-muted-foreground">Hello, I&apos;m</p>
        <h1 className="font-medium">{name}</h1>
      </div>
      <p className="text-muted-foreground col-span-full max-w-2xl md:col-start-1 md:col-end-2 md:row-start-2 md:self-start">
        Software engineer, tech speaker and workshop instructor who loves
        turning ideas into reality through code. I build innovative products,
        share knowledge at conferences, and help developers create better user
        experiences with modern web technologies.
      </p>
      <figure className="col-start-2 row-start-1 justify-self-end md:row-end-3 md:justify-self-center">
        <ProgressiveImage
          alt="Portrait of Glenn smiling"
          className="size-20 rounded-full object-cover md:size-52 lg:size-60"
          preload
          quality={75}
          sizes="(min-width: 1024px) 255px, (min-width: 768px) 221px, 85px"
          src={photo}
        />
      </figure>
    </section>
  );
}
