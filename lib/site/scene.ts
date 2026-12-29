export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (t: number) => t * t * (3 - 2 * t);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Home hero: scroll progress (0..1) to the carousel's position. */
export function carousel(progress: number, count: number) {
  const g = progress * (count + 0.7);
  const x = clamp(g - 1.15, 0, count - 1);
  const step = Math.floor(x);
  const offset = Math.min(count - 1, step + ease(clamp((x - step - 0.32) / 0.68)));
  return { g, settle: ease(clamp(g / 0.9)), offset, active: Math.round(offset) };
}

/** The scroll progress that puts window `i` in front. */
export const dotProgress = (i: number, count: number) => (i + 1.3) / (count + 0.7);

/** Pose of a window `o` places away from the front one. */
export function windowPose(o: number, width: number, wide: boolean) {
  const distance = Math.abs(o);
  return {
    transform: `translate3d(${o * width * (wide ? 0.6 : 0.8)}px,${-distance * 12}px,${-distance * 360}px) rotateY(${clamp(o, -2.2, 2.2) * -31}deg)`,
    zIndex: 100 - Math.round(distance * 10),
    fog: clamp(distance * 0.3, 0, 0.88),
    opacity: o < 0 ? clamp(1 + o * 1.5) : clamp(2.7 - distance),
  };
}

export function ringStop(progress: number, count: number) {
  return {
    angle: Math.min(360, progress * 360 * ((count + 0.2) / count)),
    index: Math.min(count - 1, Math.floor(progress * (count + 0.2))),
  };
}

/** The hero's opacity at carousel position `g`. At 0 it is hidden, so focus cannot land in it. */
export const heroFade = (g: number) => 1 - clamp(g / 0.45);

type View = Pick<Window, 'scrollY'> & { scrollTo(x: number, y: number): void };

/** Scrolls a card of the work stack to its own place, clear of the cards around it. */
export function scrollToCard(
  card: { getBoundingClientRect(): { top: number } },
  view: View = window
) {
  // A stuck card reports where it is held, so it is measured from the top of the page.
  view.scrollTo(0, 0);
  view.scrollTo(0, card.getBoundingClientRect().top + view.scrollY - 110);
}
