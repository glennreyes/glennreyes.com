import { useEffect } from 'react';

// Only match a title to its detail page, never all the items common to two lists.
function visibleItems(from: string, to: string) {
  const items = new Map<string, { element: HTMLElement; rect: DOMRect }>();
  for (const element of document.querySelectorAll<HTMLElement>(
    'main [data-shared]',
  )) {
    const key = element.dataset.shared;
    if (
      key === undefined ||
      (key !== from && key !== to && !(element instanceof HTMLImageElement))
    ) {
      continue;
    }
    const rect = element.getBoundingClientRect();
    if (rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight) {
      items.set(key, { element, rect });
    }
  }
  return items;
}

function returnItem(element: HTMLElement, start: DOMRect, end: DOMRect) {
  const photo = element instanceof HTMLImageElement;
  // The photos already fill an independent frame. Escape its clipping bounds
  // during the move without changing the layout or inserting a second image.
  const frame = photo
    ? {
        position: 'fixed',
        top: end.top + 'px',
        left: end.left + 'px',
        width: end.width + 'px',
        height: end.height + 'px',
        borderRadius: 'var(--radius-lg)',
      }
    : { position: 'relative' };
  const dx = start.left - end.left;
  const dy = start.top - end.top;
  const base = { ...frame, zIndex: '20', transformOrigin: 'top left' };
  const scale = photo
    ? `${start.width / end.width} ${start.height / end.height}`
    : '1';
  element.animate(
    [
      { ...base, translate: `${dx}px ${dy}px`, scale },
      { ...base, translate: '0 0', scale: '1' },
    ],
    {
      id: 'history-item',
      duration: photo ? 300 : 230,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    },
  );
}

// React restores history synchronously without a view transition. Measure
// before popstate and once after native scroll restoration, without intercepting it.
function restore(event: NavigateEvent) {
  if (
    event.navigationType !== 'traverse' ||
    !event.destination.sameDocument ||
    event.hasUAVisualTransition ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const from = window.location.pathname;
  const to = new URL(event.destination.url).pathname;
  if (from === to) {
    return;
  }

  const backwards =
    event.destination.index < (window.navigation.currentEntry?.index ?? 0);
  const root = document.documentElement;
  root.toggleAttribute('data-restoring', true);
  const before = visibleItems(from, to);

  requestAnimationFrame(() => {
    // Chromium can defer scroll restoration until the first layout read.
    // Keep smooth scrolling off through that frame.
    requestAnimationFrame(() => root.removeAttribute('data-restoring'));
    if (
      event.signal.aborted ||
      window.location.pathname !== to ||
      document.activeViewTransition
    ) {
      return;
    }
    for (const [key, { element, rect }] of visibleItems(from, to)) {
      const previous = before.get(key);
      if (previous !== undefined && previous.element !== element) {
        returnItem(element, previous.rect, rect);
        return;
      }
    }
    document.querySelector('main')?.animate(
      [
        { opacity: 0, translate: backwards ? '0 -4px' : '0 4px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 180, easing: 'ease-out' },
    );
  });
}

export function useHistoryTransition() {
  useEffect(() => {
    window.navigation?.addEventListener('navigate', restore);
    return () => window.navigation?.removeEventListener('navigate', restore);
  }, []);
}
