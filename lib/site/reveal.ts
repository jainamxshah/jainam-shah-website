// How text arrives. CSS alone plays the rise for anything drawn on screen, with no script.
// Scripts only take over what is out of sight, so it can rise when it is scrolled to.
//   data-wait  hidden until it comes on screen
//   data-late  held back once, so the load animation no longer applies to it
//   data-in    has arrived

type Target = Pick<Element, 'hasAttribute' | 'setAttribute' | 'removeAttribute'>;

/** Takes what the observer saw of an element. True once it has arrived on screen. */
export function reveal(
  el: Target,
  { isIntersecting, isOutside }: { isIntersecting: boolean; isOutside: boolean }
) {
  if (isIntersecting) {
    el.removeAttribute('data-wait');
    el.setAttribute('data-in', '');
    return true;
  }
  if (isOutside && !el.hasAttribute('data-in')) {
    el.setAttribute('data-late', '');
    el.setAttribute('data-wait', '');
  }
  return false;
}

/** Puts an element in place at once, with no rise from the load animation. */
export function showNow(el: Target) {
  el.setAttribute('data-late', '');
  el.setAttribute('data-in', '');
  el.removeAttribute('data-wait');
}
