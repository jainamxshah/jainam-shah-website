'use client';

import { useEffect, useRef } from 'react';
import { reveal } from '@/lib/site/reveal';
import { clamp, ease } from '@/lib/site/scene';
import { reducedMotion, useFrame } from './frame';

// Counts "500+" up from zero, keeping the suffix.
function count(el: HTMLElement) {
  const match = (el.dataset.to ??= el.textContent ?? '').match(/^(\d+)(.*)$/);
  if (!match || !+match[1]) return;
  const to = +match[1];
  const start = performance.now();
  const step = (now: number) => {
    const t = clamp((now - start) / 1500);
    el.textContent = Math.round(to * (1 - Math.pow(1 - t, 4))) + match[2];
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const all = (selector: string) => document.querySelectorAll<HTMLElement>(`.site ${selector}`);

/**
 * Motion that server-rendered markup asks for with a class or data attribute:
 * reveals, counters, lit words, parallax, marquee, dark slabs, pointer effects.
 */
export default function Effects() {
  const scroll = useRef({ y: 0, velocity: 0 });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, boundingClientRect: rect, target }) => {
          const isOutside = rect.top >= window.innerHeight || rect.bottom <= 0;
          if (!reveal(target, { isIntersecting, isOutside })) return;
          observer.unobserve(target);
          // Ends the load animation for good, so that filtering a list does not replay it.
          if (!target.hasAttribute('data-late')) {
            // A heading's own animations run on its words; endless ones never finish.
            const animations = target
              .getAnimations({ subtree: target.hasAttribute('data-split') })
              .filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity);
            Promise.all(animations.map((animation) => animation.finished)).then(
              () => target.setAttribute('data-late', ''),
              () => {}
            );
          }
          if (!reducedMotion()) target.querySelectorAll<HTMLElement>('[data-count]').forEach(count);
        }),
      { rootMargin: '0px 0px -3% 0px' }
    );
    const watch = () =>
      all(':is([data-r], [data-split]):not([data-in])').forEach((el) => observer.observe(el));
    watch();
    // Pages arrive after this mounts, so new markup is picked up as it appears.
    const added = new MutationObserver(watch);
    added.observe(document.querySelector('.site')!, { childList: true, subtree: true });

    const pointer = (e: PointerEvent) => {
      const target = e.target as Element;
      const magnet = target.closest<HTMLElement>('[data-mag]');
      all('[data-mag]').forEach((button) => {
        if (button === magnet) return;
        button.style.setProperty('--bx', '0px');
        button.style.setProperty('--by', '0px');
      });
      const spot = target.closest<HTMLElement>('.tcard');
      const tilt = target.closest<HTMLElement>('[data-tilt]');
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        magnet.style.setProperty('--bx', `${(e.clientX - r.left - r.width / 2) * 0.25}px`);
        magnet.style.setProperty('--by', `${(e.clientY - r.top - r.height / 2) * 0.35}px`);
      }
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty('--sx', `${e.clientX - r.left}px`);
        spot.style.setProperty('--sy', `${e.clientY - r.top}px`);
      }
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        tilt.style.setProperty('--tx', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
        tilt.style.setProperty('--ty', `${(0.5 - (e.clientY - r.top) / r.height) * 6}deg`);
      }
    };
    window.addEventListener('pointermove', pointer);

    // The running timer on the drawn time-tracking screen.
    let seconds = 5047;
    const timer = setInterval(() => {
      seconds++;
      const text = [seconds / 3600, (seconds / 60) % 60, seconds % 60]
        .map((n) => String(Math.floor(n)).padStart(2, '0'))
        .join(':');
      all('.tick').forEach((el) => (el.textContent = text));
    }, 1000);

    return () => {
      observer.disconnect();
      added.disconnect();
      window.removeEventListener('pointermove', pointer);
      clearInterval(timer);
    };
  }, []);

  useFrame(() => {
    const height = window.innerHeight;
    const y = window.scrollY;
    const state = scroll.current;
    const still = reducedMotion();
    state.velocity += (y - state.y - state.velocity) * 0.15;
    state.y = y;

    all('.say').forEach((el) => {
      const r = el.getBoundingClientRect();
      const p = clamp((height * 0.84 - r.top) / (r.height + height * 0.28));
      const words = el.children;
      for (let i = 0; i < words.length; i++) words[i].classList.toggle('on', i / words.length < p);
    });
    all('.mq-t').forEach((row) => {
      const half = row.scrollWidth / 2;
      const speed = still ? 0 : 0.35 + Math.abs(state.velocity) * 0.05;
      const x = +(row.dataset.x ?? 0) + +(row.dataset.dir ?? 1) * speed;
      row.dataset.x = String(x);
      row.style.transform = `translateX(${-(((x % half) + half) % half)}px)`;
    });

    if (!still) {
      all('[data-par]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom > -200 && r.top < height + 200) {
          el.style.translate = `0 ${(r.top + r.height / 2 - height / 2) * -Number(el.dataset.par)}px`;
        }
      });
      all('.slab').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < height && r.bottom > 0) {
          el.style.transform = `scale(${0.96 + 0.04 * ease(clamp((height - r.top) / (height * 0.55)))})`;
        }
      });
    }

    const footer = document.getElementById('footer');
    const letters = document.getElementById('mark')?.children;
    if (!footer || !letters) return;
    const r = footer.getBoundingClientRect();
    const p = clamp((height - r.top) / Math.max(1, r.height));
    for (let i = 0; i < letters.length; i++) {
      const rise = still ? 1 : ease(clamp(p * 1.7 - i * 0.06));
      (letters[i] as HTMLElement).style.transform = `translateY(${(1 - rise) * 105}%)`;
    }
  });

  return null;
}
