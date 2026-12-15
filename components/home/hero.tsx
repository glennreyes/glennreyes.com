import photo from '@/assets/images/photo.jpg';
import { ProgressiveImage } from '@/components/ui/progressive-image';
import { name } from '@/lib/constants';

export function Hero() {
  return (
    <section className="grid items-stretch md:grid-cols-2">
      <div className="grid content-center gap-6 py-7 md:py-10 lg:py-12">
        <div className="grid gap-2">
          <p className="text-muted-foreground">Hello, I&apos;m</p>
          <h1 className="font-medium">{name}</h1>
          <p className="text-muted-foreground max-w-2xl">
            Software engineer, tech speaker and workshop instructor who loves
            turning ideas into reality through code. I build innovative
            products, share knowledge at conferences, and help developers create
            better user experiences with modern web technologies.
          </p>
        </div>
      </div>
      <figure className="grid place-items-center pb-7 md:p-10 lg:p-12">
        <ProgressiveImage
          alt="Portrait of Glenn smiling"
          className="size-56 rounded-full object-cover lg:size-64"
          preload
          quality={75}
          sizes="(min-width: 1024px) 256px, 224px"
          src={photo}
        />
      </figure>
    </section>
  );
}
