import { Check } from 'lucide-react';

/* Small building blocks of the Payments-2026 design language. */

// Pastel background + text colour per tone. Pastels come from index.css
// (--butter, --mint, --sky, --lavender, --peach) and switch with the theme.
const TONES = {
  neutral:  ['var(--surface-2)', 'var(--text)'],
  butter:   ['var(--butter)', 'var(--text)'],
  mint:     ['var(--mint)', 'var(--c-green)'],
  sky:      ['var(--sky)', 'var(--text)'],
  lavender: ['var(--lavender)', 'var(--text)'],
  peach:    ['var(--peach)', 'var(--text)'],
  red:      ['var(--c-red-8)', 'var(--c-red)'],
  warn:     ['var(--peach)', 'var(--c-orange-ink)'],
  muted:    ['var(--surface-2)', 'var(--text-muted)'],
};

/* A pill-shaped tag: a status or a fact about a card ("חובה", "הוזמן").
   `size="sm"` for dense rows. */
export function Pill({ tone = 'neutral', icon, size, title, children, style }) {
  const [bg, fg] = TONES[tone] || TONES.neutral;
  const sm = size === 'sm';
  return (
    <span title={title} style={{
      display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0,
      padding: sm ? '3px 8px' : '5px 10px', borderRadius: 999,
      background: bg, color: fg,
      fontSize: sm ? 11.5 : 12.5, fontWeight: 700, lineHeight: 1.15, whiteSpace: 'nowrap',
      ...style,
    }}>
      {icon}
      {children}
    </span>
  );
}

/* A category's icon on a disc tinted with the category's colour. */
export function CategoryDisc({ color, size = 42, radius, children, muted }) {
  return (
    <span className={`cat-disc${muted ? ' muted' : ''}`} style={{
      width: size, height: size, borderRadius: radius ?? Math.round(size / 3),
      background: muted ? 'var(--surface-2)' : `${color}1F`,
      color: muted ? 'var(--text-muted)' : color,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    }}>
      {children}
    </span>
  );
}

/* "Done" — one circle for every list: a place visited, a checklist item,
   a reminder. Empty ring; ticked, a check on a quiet disc that recedes
   with its card (no strike-through anywhere). Without `onToggle` it only
   shows the state.
   An item some of its people packed, not all (8.106.0): `part` (0–1)
   draws that much of the ring, and `mine` a check for the part of whoever
   taps it; aria-pressed is then "mixed". */
function PartRing({ part }) {
  const C = 2 * Math.PI * 14;
  return (
    <svg className="check-part" viewBox="0 0 30 30" aria-hidden="true">
      <circle cx={15} cy={15} r={14} fill="none" strokeWidth={2.5} strokeLinecap="round"
        strokeDasharray={`${(C * part).toFixed(2)} ${C.toFixed(2)}`} transform="rotate(-90 15 15)" />
    </svg>
  );
}

export function CheckCircle({ checked, onToggle, label, part = 0, mine = false }) {
  const partial = !checked && part > 0;
  const cls = `check-circle${checked ? ' on' : ''}${partial ? ' part' : ''}${partial && mine ? ' mine' : ''}`;
  const inner = (
    <>
      {partial && <PartRing part={part} />}
      {(checked || (partial && mine)) && <Check size={partial ? 15 : 18} strokeWidth={3} />}
    </>
  );
  if (!onToggle) {
    return <span className={cls} aria-hidden="true">{inner}</span>;
  }
  return (
    <button
      type="button"
      className={cls}
      aria-pressed={partial ? 'mixed' : !!checked}
      aria-label={label}
      title={label}
      onClick={(e) => { e.stopPropagation(); onToggle(); }}
    >
      {inner}
    </button>
  );
}
