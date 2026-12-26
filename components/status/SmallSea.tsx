import css from './status.module.css';

/** The logo as a moon over a quiet sea. A drawing without any script. Decoration only. */
export default function SmallSea({ className = '' }: { labels: { tap: string }; className?: string }) {
  return (
    <div aria-hidden className={`${css.sea} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a small drawing; there is nothing to convert */}
      <img src="/logo/mark-white-gold-plane.svg" alt="" width={200} height={100} />
    </div>
  );
}
