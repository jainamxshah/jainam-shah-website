'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { memory } from '@/components/site/memory';
import { reducedMotion, scrollBehavior, useFrame } from '@/components/site/frame';
import ProductFrame from '@/components/site/ProductFrame';
import SplitHeading from '@/components/site/SplitHeading';
import { vars } from '@/components/site/vars';
import { topRead } from '@/lib/site/memory';
import { carousel, clamp, dotProgress, heroFade, lerp, windowPose } from '@/lib/site/scene';
import { accent, type Product } from '@/lib/site/showcase';

const floating = [
  { at: { left: '3%', top: '36%' }, depth: 1 },
  { at: { right: '2%', top: '30%' }, depth: 1.6 },
  { at: { left: '9%', top: '76%' }, depth: 2.2 },
  { at: { right: '8%', top: '80%' }, depth: 1.3 },
];

/** The headline and the pinned carousel of product windows behind it. */
export default function HeroScene({ products }: { products: Product[] }) {
  const [remembered, setRemembered] = useState<string[]>([]);
  const scene = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const arc = useRef<HTMLDivElement>(null);
  const captions = useRef<HTMLDivElement>(null);
  const ticks = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const front = useRef({ index: -1, since: 0 });

  // How long the window in front stayed there, saved when another takes its place.
  const leaveFront = () => {
    const { index, since } = front.current;
    if (index < 0) return 0;
    const seconds = (performance.now() - since) / 1000;
    memory().track(products[index].slug, seconds);
    front.current = { index: -1, since: 0 };
    return seconds;
  };

  const setFront = (index: number) => {
    const previous = products[front.current.index];
    if (index === front.current.index) return;
    const seconds = leaveFront();
    if (previous) {
      const color = accent(previous.hue);
      if (seconds >= 1.5) memory().note(`Read ${previous.name}, ${Math.round(seconds)}s`, color);
      else memory().noteOnce(previous.slug, `Skipped ${previous.name}`, color);
    }
    front.current = { index, since: performance.now() };
  };

  useEffect(() => {
    const store = memory();
    const last = store.lastVisit();
    const topSlug = topRead(store.get(), Object.fromEntries(products.map((p) => [p.slug, p])));
    const top = products.find((p) => p.slug === topSlug);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setRemembered([
      `Visit ${store.get().visits}`,
      last ? `Last time: ${last}` : store.get().visits > 1 ? 'Welcome back' : 'First time here',
      top ? `Longest on ${top.name}` : 'Nothing read yet',
      `Arrived ${now}`,
    ]);
  }, [products]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.tx = e.clientX / window.innerWidth - 0.5;
      pointer.current.ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pagehide', leaveFront);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pagehide', leaveFront);
      leaveFront();
    };
    // leaveFront reads only refs and the fixed product list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame(() => {
    const section = scene.current;
    if (!section || !hero.current || !arc.current) return;
    const rect = section.getBoundingClientRect();
    const height = window.innerHeight;
    const width = window.innerWidth;
    const wide = width > 860;
    const still = reducedMotion();
    const mouse = pointer.current;
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;
    const { g, settle, offset, active } = carousel(
      clamp(-rect.top / (rect.height - height)),
      products.length
    );

    const head = hero.current.style;
    const fade = heroFade(g);
    head.opacity = String(fade);
    head.visibility = fade ? '' : 'hidden';
    head.transform = `translateY(${-g * 110}px)`;
    head.pointerEvents = g > 0.25 ? 'none' : '';
    head.setProperty('--mx', String(mouse.x));
    head.setProperty('--my', String(mouse.y));
    if (glow.current) glow.current.style.opacity = String(1 - settle * 0.75);
    if (hint.current) hint.current.style.opacity = String(1 - clamp(g / 0.2));

    const windows = arc.current.children as HTMLCollectionOf<HTMLElement>;
    const windowWidth = windows[0].offsetWidth;
    const float = still ? 0 : Math.sin(performance.now() / 1600) * 7 * (1 - settle);
    const x = wide ? settle * Math.min(width * 0.17, 250) : 0;
    const y = lerp(height * (wide ? 0.53 : 0.4), wide ? height * 0.02 : height * 0.16, settle);
    arc.current.style.transform = `translate3d(${x}px,${y + float}px,0) scale(${lerp(0.93, 1, settle)}) rotateX(${still ? 0 : -mouse.y * 5}deg) rotateY(${still ? 0 : mouse.x * 7}deg)`;
    for (let i = 0; i < windows.length; i++) {
      const pose = windowPose(i - offset, windowWidth, wide);
      const el = windows[i];
      el.style.transform = pose.transform;
      el.style.zIndex = String(pose.zIndex);
      el.style.opacity = String(pose.opacity);
      el.style.setProperty('--fog', String(pose.fog));
      el.classList.toggle('live', Math.abs(i - offset) < 0.12 && g > 0.7);
    }

    Array.from(captions.current?.children ?? []).forEach((cap, i) =>
      cap.classList.toggle('on', i === active && settle > 0.9)
    );
    if (ticks.current) {
      ticks.current.style.opacity = String(settle);
      ticks.current.style.visibility = settle < 0.05 ? 'hidden' : '';
      ticks.current.querySelectorAll('i').forEach((tick, i) => {
        tick.classList.toggle('on', i === active);
        tick.style.setProperty('--h', String(products[active].hue));
      });
    }
    setFront(g > 1 && rect.bottom > height * 0.6 ? active : -1);
    // The windows stay invisible until they have their first position.
    stage.current?.classList.add('ready');
  });

  const showWindow = (i: number) => {
    const section = scene.current!;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: top + dotProgress(i, products.length) * (section.offsetHeight - window.innerHeight),
      behavior: scrollBehavior(),
    });
  };

  return (
    <section className="scene" ref={scene}>
      <div className="stage" ref={stage}>
        <div className="floor" />
        <div className="glow" ref={glow} />
        <div className="hero wrap" ref={hero}>
          <span className="eyebrow" data-r="">
            <i />
            AI product engineer, 5 products since 2023
          </span>
          <SplitHeading
            as="h1"
            className="h1"
            accent="remember"
            text="I build AI products that remember their users."
          />
          <p className="lead" data-r="" style={vars({ '--d': '.35s' })}>
            An assistant with memory, a growth engine for search, tools for contracts and tax, and a
            time tracker. I design them, build them and get them found.
          </p>
          <div className="cta" data-r="" style={vars({ '--d': '.45s' })}>
            <Link className="btn" data-mag="" href="/work">
              See the work
            </Link>
            <Link className="btn ghost" data-mag="" href="/contact">
              Start a project
            </Link>
          </div>
          {remembered.map((text, i) => (
            <span
              key={i}
              className="fm"
              data-r=""
              style={{
                ...floating[i].at,
                ...vars({ '--z': floating[i].depth, '--d': `${0.9 + i * 0.12}s` }),
              }}
            >
              <span className="mono" style={{ animationDelay: `${i * -1.7}s` }}>
                <i />
                {text}
              </span>
            </span>
          ))}
        </div>
        <div className="arc" ref={arc}>
          {products.map((p, i) => (
            <div key={p.slug} className="win" data-slug={p.slug} style={vars({ '--n': i })}>
              <ProductFrame product={p} />
            </div>
          ))}
        </div>
        <div className="caps" ref={captions}>
          {products.map((p) => (
            <div key={p.slug} className="cap" style={vars({ '--h': p.hue })}>
              <span className="eyebrow" style={vars({ '--j': 0 })}>
                <i />
                {p.kind}
              </span>
              <h2 style={vars({ '--j': 1 })}>{p.name}</h2>
              <p style={vars({ '--j': 2 })}>{p.line}</p>
              <span className="mono" style={vars({ '--j': 3 })}>
                {p.stat}
              </span>
              <Link className="btn" style={vars({ '--j': 4 })} href={`/work/${p.slug}`}>
                Read the case
              </Link>
            </div>
          ))}
        </div>
        <div className="ticks" ref={ticks}>
          {products.map((p, i) => (
            <button key={p.slug} type="button" aria-label={`Show ${p.name}`} onClick={() => showWindow(i)}>
              <i />
            </button>
          ))}
        </div>
        <div className="hint mono" ref={hint}>
          Scroll
        </div>
      </div>
    </section>
  );
}
