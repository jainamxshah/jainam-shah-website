'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { showNow } from '@/lib/site/reveal';
import { scrollToCard } from '@/lib/site/scene';
import { reducedMotion } from './frame';

const FALLBACK_MS = 1500;

const caseSlug = (path: string) => /^\/work\/([^/]+)$/.exec(path)?.[1];
const find = (selector: string) => document.querySelector<HTMLElement>(`.site ${selector}`);
const cardOf = (slug: string) =>
  find(`:is(.wcard2:not([hidden]), .pcard)[href="/work/${slug}"]`);

// The window that should grow into the case page: the one inside the clicked card,
// or on home the one in front of the carousel.
function windowFor(link: HTMLAnchorElement, slug: string) {
  const own = link.querySelector<HTMLElement>('.frame');
  if (own) return own;
  if (!find(`.cap.on a[href="/work/${slug}"]`)) return null;
  const front = find(`.win[data-slug="${slug}"] .frame`);
  const rect = front?.getBoundingClientRect();
  return rect && rect.bottom > 0 && rect.top < window.innerHeight ? front : null;
}

/**
 * Opens internal links with a view transition: the next page is revealed in a circle
 * from the click, and a product window grows into its case page and back.
 * Without view transitions, or with reduced motion, links behave as usual.
 */
export default function Transitions() {
  const router = useRouter();
  const pathname = usePathname();
  const arrive = useRef<(() => void) | null>(null);
  const shown = useRef(pathname);

  useLayoutEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    const heading = find('h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    arrive.current?.();
  }, [pathname]);

  useEffect(() => {
    const open = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest?.('a');
      if (!link?.href || link.target || link.hasAttribute('download')) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      if (/^\/(admin|api)(\/|$)/.test(url.pathname)) return;
      if (!document.startViewTransition || reducedMotion()) return;
      // next/link leaves a click alone once it is prevented.
      e.preventDefault();

      const root = document.documentElement;
      root.style.setProperty('--vx', `${e.clientX || window.innerWidth / 2}px`);
      root.style.setProperty('--vy', `${e.clientY || window.innerHeight / 2}px`);

      const was = caseSlug(location.pathname);
      const to = caseSlug(url.pathname);
      const back = was && url.pathname === '/work' ? was : null;
      const from = back ? find('.cshot .frame') : to ? windowFor(link, to) : null;
      if (from) from.style.viewTransitionName = 'shot';
      root.classList.toggle('morph', !!from);

      let dest: HTMLElement | null | undefined;
      const transition = document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            const done = () => {
              clearTimeout(timeout);
              arrive.current = null;
              const card = back ? cardOf(back) : null;
              if (card) {
                showNow(card);
                scrollToCard(card);
              } else {
                window.scrollTo(0, 0);
              }
              if (from) {
                from.style.viewTransitionName = '';
                dest = back ? card?.querySelector<HTMLElement>('.frame') : find('.cshot .frame');
                if (dest) dest.style.viewTransitionName = 'shot';
              }
              resolve();
            };
            arrive.current?.();
            const timeout = setTimeout(done, FALLBACK_MS);
            arrive.current = done;
            router.push(url.pathname + url.search + url.hash, { scroll: !back });
          })
      );
      // A skipped transition (another click, a hidden tab) still switches the page.
      transition.ready.catch(() => {});
      transition.finished.finally(() => {
        if (dest) dest.style.viewTransitionName = '';
      });
    };

    window.addEventListener('click', open, true);
    return () => window.removeEventListener('click', open, true);
  }, [router]);

  return null;
}
