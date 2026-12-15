import { ArrowUpRight } from 'lucide-react';

import { ThemeToggle } from '@/components/navigation/theme-toggle';
import { Container } from '@/components/ui/layout/container';
import { Link } from '@/components/ui/link/link';
import { email, x } from '@/lib/constants';

function getCopyrightYear() {
  return process.env.NEXT_PUBLIC_BUILD_YEAR ?? '2026';
}

export function Footer() {
  return (
    <footer>
      <Container className="grid gap-8 py-10 md:gap-10 md:py-12">
        <section
          aria-labelledby="contact"
          className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end"
        >
          <div className="grid max-w-xl gap-3">
            <h2 className="font-medium" id="contact">
              Let’s build something together.
            </h2>
            <p className="text-muted-foreground">
              Have a project, an idea worth exploring, or a stage to share? I’d
              love to hear about it.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              className="hover:bg-accent focus-visible:bg-accent inline-flex min-h-11 w-fit items-center gap-2 rounded-xl border px-5 py-3 transition-colors"
              href={'mailto:' + email}
            >
              {email}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              aria-label="Glenn Reyes on X"
              className="hover:bg-accent focus-visible:bg-foreground focus-visible:text-background inline-flex min-h-11 w-12 shrink-0 items-center justify-center rounded-xl border transition-colors"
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
