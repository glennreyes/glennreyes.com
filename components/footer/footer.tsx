import portrait from '@/assets/images/photo.jpg';
import { ThemeToggle } from '@/components/navigation/theme-toggle';
import { Container } from '@/components/ui/layout/container';
import { Link } from '@/components/ui/link/link';
import { SiteImage } from '@/components/ui/site-image';
import { x } from '@/lib/constants';

import { EmailContact } from './email-contact';

function getCopyrightYear() {
  return process.env.NEXT_PUBLIC_BUILD_YEAR ?? '2026';
}

export function Footer() {
  return (
    <footer>
      <Container className="grid gap-8 py-10 md:gap-10 md:py-12">
        <section
          aria-labelledby="contact"
          className="grid justify-items-center gap-5 pb-6 text-center md:pb-10"
        >
          <SiteImage
            alt=""
            className="size-16 rounded-full object-cover grayscale"
            sizes="68px"
            src={portrait}
          />
          <div className="grid max-w-md gap-2 text-balance">
            <h2 className="scroll-mt-48 font-medium" id="contact">
              Get in touch
            </h2>
            <p className="text-muted-foreground">
              Tell me about your project, invite me to speak, or ask about a
              workshop for your team.
            </p>
          </div>
          <div className="relative -mx-3 flex flex-wrap justify-center gap-2 **:focus-visible:outline-2 **:focus-visible:outline-offset-2 **:focus-visible:outline-teal-600 **:focus-visible:outline-solid">
            <EmailContact />
            <Link
              aria-label="Glenn Reyes on X"
              className="pressable hover:bg-accent inline-flex size-11 items-center justify-center rounded-xl border sm:size-12"
              href={`https://x.com/${x}`}
            >
              <svg
                aria-hidden="true"
                className="size-4"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.835L0 1.154h7.594l5.243 6.932 6.064-6.933Zm-1.29 19.492h2.039L6.488 3.24H4.3Z" />
              </svg>
            </Link>
          </div>
        </section>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t pt-6">
          <p className="text-muted-foreground">
            © {getCopyrightYear()} Glenn Reyes
          </p>
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            <Link className="inline-flex min-h-11 items-center" href="/privacy">
              Privacy
            </Link>
            <Link className="inline-flex min-h-11 items-center" href="/legal">
              Legal
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </Container>
    </footer>
  );
}
