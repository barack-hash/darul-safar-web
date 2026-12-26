// Four quiet line drawings for the Umrah guide. They are never mirrored: Tawaf goes counter-clockwise in every language.

const frame = { viewBox: '0 0 96 96', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

/** The two white cloths */
export function IhramDrawing({ className }: { className?: string }) {
  return (
    <svg {...frame} className={className}>
      <path d="M20 22h44v34H20z" />
      <path d="M32 22v34M42 22v34M52 22v34" strokeOpacity=".45" />
      <path d="M30 56v18h46V36H64" />
      <path d="M42 62v12M53 62v12M64 62v12" strokeOpacity=".45" />
    </svg>
  );
}

// Seven rounds, counter-clockwise, from the outside to the middle.
const ROUNDS = Array.from({ length: 7 * 24 + 1 }, (_, i) => {
  const angle = (-i / 24) * 2 * Math.PI;
  const radius = 40 - (i / (7 * 24)) * 30;
  return `${i ? 'L' : 'M'}${(48 + radius * Math.cos(angle)).toFixed(1)} ${(48 + radius * Math.sin(angle)).toFixed(1)}`;
}).join('');

/** Seven rounds around one middle point */
export function TawafDrawing({ className }: { className?: string }) {
  return (
    <svg {...frame} className={className}>
      <path d={ROUNDS} strokeWidth="1.6" />
      <path d="M81 44l5.5-8 6.5 7" />
      <circle cx="48" cy="48" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Seven walks between two hills, ending at the second hill */
export function SaiDrawing({ className }: { className?: string }) {
  return (
    <svg {...frame} className={className}>
      <path d="M4 30c5-13 15-13 20 0M72 30c5-13 15-13 20 0" />
      <path d="M14 38h64a4 4 0 0 1 0 7H18a4 4 0 0 0 0 7h60a4 4 0 0 1 0 7H18a4 4 0 0 0 0 7h60a4 4 0 0 1 0 7H18a4 4 0 0 0 0 7h62" strokeWidth="1.6" />
      <circle cx="14" cy="38" r="3" fill="currentColor" stroke="none" />
      <circle cx="81" cy="80" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Scissors */
export function HalqDrawing({ className }: { className?: string }) {
  return (
    <svg {...frame} className={className}>
      <circle cx="26" cy="28" r="10" />
      <circle cx="26" cy="68" r="10" />
      <path d="M34 34l46 36M34 62l46-36" />
      <circle cx="52" cy="48" r="1.5" fill="currentColor" />
    </svg>
  );
}
