import { useLayoutEffect, useRef } from 'react';

/* Rows that change places glide to their new place instead of jumping.

   After every render, each child of `ref` that carries `data-flip` (a
   stable key) is measured by its place in the layout (offsetTop, against
   the list's own top), so a list that moves as a whole (a section opening
   above it) does not animate, and a glide under way is not mistaken for a
   move: a render in the middle of one (a sync, a partner's change) leaves
   it alone. A row whose place in the list changed is set back where it is
   seen and eased into the new one (FLIP); if it was already gliding, the
   new glide starts from where that one had got to, never from a jump. The
   row that travels furthest is drawn above the rest: a ticked item is seen
   going down past the others, and nobody mistakes it for deleted. Nothing
   moves for prefers-reduced-motion.                                       */

// Where a row sits in the list's layout; transforms (a glide) don't count.
const placeOf = (el, box) => (el.offsetParent === box ? el.offsetTop : el.offsetTop - box.offsetTop);

// How far a glide under way has the row from its place right now.
function offsetNow(el) {
  if (!el.getAnimations?.().length) return 0;
  const t = getComputedStyle(el).transform;
  if (!t || t === 'none') return 0;
  try { return new DOMMatrixReadOnly(t).m42; } catch { return 0; }
}

export default function useFlip(ref, duration = 520) {
  const last = useRef(new Map());
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) { last.current = new Map(); return; }
    const rows = [...box.children].filter(el => el.dataset.flip);
    const now = new Map(rows.map(el => [el.dataset.flip, placeOf(el, box)]));
    const prev = last.current;
    last.current = now;
    if (!prev.size || !box.animate
      || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const moved = [];
    for (const el of rows) {
      const key = el.dataset.flip;
      if (!prev.has(key)) continue;
      const shift = prev.get(key) - now.get(key);
      if (Math.abs(shift) < 1) continue;
      const dy = shift + offsetNow(el);
      el.getAnimations().forEach(a => a.cancel());
      if (Math.abs(dy) >= 1) moved.push({ el, dy });
    }
    if (!moved.length) return;
    const far = moved.reduce((a, b) => (Math.abs(b.dy) > Math.abs(a.dy) ? b : a));
    const easing = 'cubic-bezier(0.25, 0.8, 0.25, 1)';
    for (const { el, dy } of moved) {
      if (el === far.el) {
        el.style.position = 'relative';
        el.style.zIndex = '2';
        el.animate([
          { transform: `translateY(${dy}px) scale(1)` },
          { transform: `translateY(${dy * 0.85}px) scale(1.03)`, offset: 0.2 },
          { transform: 'none' },
        ], { duration, easing }).finished
          .catch(() => {})
          // Unless a newer glide took over this row.
          .then(() => { if (!el.getAnimations().length) { el.style.position = ''; el.style.zIndex = ''; } });
      } else {
        el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration, easing });
      }
    }
  });
}
