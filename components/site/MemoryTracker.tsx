'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { stopwatch } from '@/lib/site/memory';
import { memory } from './memory';

interface Props {
  products: Record<string, { name: string; color: string }>;
  categories: Record<string, string>;
}

const pages: Record<string, string> = {
  '/': 'Home',
  '/work': 'Work',
  '/what-i-do': 'About',
  '/insights': 'Notes',
  '/contact': 'Contact',
};

/** Writes the visit's notes as pages open, and times each case read. */
export default function MemoryTracker({ products, categories }: Props) {
  const pathname = usePathname();
  const previous = useRef<string | null>(null);

  useEffect(() => {
    const store = memory();
    const [, section, slug] = pathname.split('/');
    const product = section === 'work' && slug ? products[slug] : undefined;
    const category = section === 'insights' && slug ? categories[slug] : undefined;
    const name = product?.name ?? (category ? 'Notes' : pages[pathname]);

    if (previous.current !== pathname) {
      if (product) store.note(`Opened the ${product.name} case`, product.color);
      else if (category) store.note(`Reading a note on ${category}`);
      else if (previous.current !== null && name) store.note(`Opened ${name}`);
      previous.current = pathname;
    }
    if (name) store.setLast(name);
    store.arrive();

    if (!product) return;
    const watch = stopwatch();
    const leave = () => {
      const seconds = watch.lap();
      store.track(slug, seconds);
      if (seconds > 3) {
        store.note(`Read the ${product.name} case, ${Math.round(seconds)}s`, product.color);
      }
    };
    window.addEventListener('pagehide', leave);
    window.addEventListener('pageshow', watch.restart);
    return () => {
      window.removeEventListener('pagehide', leave);
      window.removeEventListener('pageshow', watch.restart);
      leave();
    };
  }, [pathname, products, categories]);

  return null;
}
