'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { nav, plural } from '@/lib/site/copy';
import { useFrame } from './frame';
import { memory, useMemory } from './memory';

const stamp = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

export default function Nav() {
  const pathname = usePathname();
  const { notes } = useMemory();
  const [open, setOpen] = useState(false);
  const [wide, setWide] = useState(true);
  const bar = useRef<HTMLElement>(null);
  const links = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const lastY = useRef(0);

  const latest = notes.at(-1);

  // One pill slides between links, following the pointer and returning to the current page.
  const slideTo = (link?: HTMLElement | null) => {
    const pill = indicator.current;
    if (!pill) return;
    pill.style.cssText = link
      ? `opacity:1;width:${link.offsetWidth}px;translate:${link.offsetLeft}px 0`
      : 'opacity:0';
  };
  const current = () => links.current?.querySelector<HTMLElement>('a[aria-current]');

  useEffect(() => {
    bar.current?.classList.remove('hide');
    const settle = () => slideTo(current());
    const request = requestAnimationFrame(settle);
    document.fonts.ready.then(settle);
    window.addEventListener('resize', settle);
    return () => {
      cancelAnimationFrame(request);
      window.removeEventListener('resize', settle);
    };
  }, [pathname]);

  useEffect(() => {
    const query = matchMedia('(min-width:861px)');
    const update = () => setWide(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const dot = chip.current;
    if (!latest || !dot) return;
    dot.classList.remove('ping');
    void dot.offsetWidth;
    dot.classList.add('ping');
  }, [latest]);

  useEffect(() => {
    if (list.current) list.current.scrollTop = 1e6;
  }, [notes, open]);

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => {
      if (!(e.target as Element).closest('#pop, #chip')) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      chip.current?.focus();
    };
    document.addEventListener('click', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('click', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  useFrame(() => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (Math.abs(y - lastY.current) > 4) {
      bar.current?.classList.toggle('hide', y > lastY.current && y > 500 && pathname !== '/');
      lastY.current = y;
    }
    bar.current?.classList.toggle('small', y > 200);
  });

  return (
    <>
      <nav className="nav" id="nav" aria-label="Main" ref={bar}>
        <Link className="brand" href="/" aria-label="Jainam Shah, home">
          <i>JS</i>
          <span>Jainam Shah</span>
        </Link>
        <div
          className="links"
          ref={links}
          onMouseOver={(e) => {
            const link = (e.target as Element).closest('a');
            if (link) slideTo(link);
          }}
          onMouseLeave={() => slideTo(current())}
        >
          <i className="ind" ref={indicator} />
          {nav.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname.startsWith(href) ? 'page' : undefined}
            >
              {label}
            </Link>
          ))}
        </div>
        <button
          type="button"
          className="chip"
          id="chip"
          ref={chip}
          aria-expanded={open}
          aria-controls="pop"
          aria-label="Memory of your visit"
          title="What this site remembers about your visit"
          style={{ '--c': latest?.c ?? '#f0b56e' } as CSSProperties}
          onClick={() => setOpen(!open)}
        >
          <i />
          <span>{latest ? (wide ? latest.text : notes.length) : 'Memory'}</span>
        </button>
        <div className="prog" ref={progress} />
      </nav>
      <div className="pop" id="pop" hidden={!open} role="dialog" aria-label="Memory of your visit">
        <header>
          <b>Memory of your visit</b>
          <span className="mono">{plural(notes.length, 'note')}</span>
        </header>
        <ol className="mono" ref={list}>
          {notes.map((n, i) => [
            n.v !== notes[i - 1]?.v && (
              <li key={`visit-${i}`} className="div">
                Visit {n.v}
              </li>
            ),
            <li key={i}>
              <time>{stamp(n.t)}</time>
              <i style={{ '--c': n.c } as CSSProperties} />
              <span>{n.text}</span>
            </li>,
          ])}
        </ol>
        <p className="mono">
          <span>Kept in this browser only.</span>
          <button type="button" id="forget" onClick={() => memory().forget()}>
            Forget
          </button>
        </p>
      </div>
    </>
  );
}
