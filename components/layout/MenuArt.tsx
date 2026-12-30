import { LogoMark } from '@/components/brand/LogoMark';
import type { MenuKey } from './pages';

/**
 * The small things of the menu on a phone, one for each page. They are the things the pages themselves show, drawn small and simple so they stay clear at 40 px:
 * the winged globe, the boarding pass, the passport, the stone arch, the two coins and, for Careers, a briefcase. Drawings only: nothing here moves or loads.
 */
export function MenuArt({ page }: { page: MenuKey }) {
  if (page === 'home') return <LogoMark variant="small" size={30} className="text-green" />;
  return (
    <svg aria-hidden viewBox="0 0 40 40" width="40" height="40">
      {page === 'ticketing' ? (
        // the paper pass of the Air tickets page: a dark head, two codes, the part to tear off
        <g transform="rotate(-7 20 20)">
          <rect x="3.5" y="10.5" width="33" height="21" rx="3.2" fill="#043440" opacity=".1" transform="translate(0 1.6)" />
          <rect x="3.5" y="9.5" width="33" height="21" rx="3.2" fill="#fff" stroke="#9fd0d8" />
          <path d="M3.5 12.7a3.2 3.2 0 0 1 3.2-3.2h26.6a3.2 3.2 0 0 1 3.2 3.2v2.6h-33z" fill="#00788a" />
          <path d="M27.5 16v14" stroke="#9fd0d8" strokeDasharray="1.6 1.6" />
          <path d="M7.5 20.2h5.6M16.4 20.2h5.6" stroke="#043440" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M7.5 25.4h14.5" stroke="#9fd0d8" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M30.3 20h3.6M30.3 23h3.6M30.3 26h3.6" stroke="#2f5a64" strokeWidth="1.1" strokeLinecap="round" />
        </g>
      ) : page === 'visas' ? (
        // the Ethiopian passport of the Visas page: the dark cover, its gold flower and gold lines
        <g transform="rotate(6 20 20)">
          <rect x="9.5" y="5.5" width="22" height="30" rx="2.6" fill="#043440" opacity=".14" transform="translate(.8 1.6)" />
          <rect x="9.5" y="4.5" width="22" height="30" rx="2.6" fill="#0f1430" />
          <path d="M11.2 5.2v28.6" stroke="#2a3158" strokeWidth=".9" />
          <g fill="none" stroke="#d4af37">
            <circle cx="20.8" cy="17" r="5.1" strokeWidth="1.1" />
            <path d="M20.8 11.9v10.2M15.7 17h10.2M17.2 13.4l7.2 7.2M24.4 13.4l-7.2 7.2" strokeWidth=".7" />
            <path d="M15.6 27h10.4M17.4 30h6.8" strokeWidth="1.3" strokeLinecap="round" />
          </g>
          <circle cx="20.8" cy="17" r="1.5" fill="#d4af37" />
        </g>
      ) : page === 'pilgrimage' ? (
        // the pale stone arch of the Umrah page, with the morning light in it
        <g>
          <defs>
            <linearGradient id="menu-stone" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f6f1e7" />
              <stop offset="1" stopColor="#d8cdba" />
            </linearGradient>
            <linearGradient id="menu-light" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fffdf6" />
              <stop offset="1" stopColor="#d6eef2" />
            </linearGradient>
          </defs>
          <path d="M5 35.5V8.6a2 2 0 0 1 2-2h26a2 2 0 0 1 2 2v26.9z" fill="url(#menu-stone)" stroke="#c9bda8" strokeWidth=".8" />
          <path d="M12 35.5V21.4c0-5.3 3.4-9.6 8-10.9 4.6 1.3 8 5.6 8 10.9v14.1z" fill="url(#menu-light)" />
          <path d="M12 35.5V21.4c0-5.3 3.4-9.6 8-10.9 4.6 1.3 8 5.6 8 10.9v14.1" fill="none" stroke="#b8ab94" strokeWidth="1.1" />
          <path d="M14.4 35.5V21.6c0-3.9 2.3-7.1 5.6-8.4" fill="none" stroke="#fff" strokeWidth=".9" opacity=".9" />
          <path d="M3.5 35.5h33" stroke="#b8ab94" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      ) : page === 'careers' ? (
        // a briefcase for Careers: dark handle, teal leather, a white seam and lock
        <g transform="rotate(-5 20 20)">
          <defs>
            <linearGradient id="menu-case" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#2f9fb0" />
              <stop offset="1" stopColor="#005a68" />
            </linearGradient>
          </defs>
          <rect x="4" y="12.5" width="32" height="22" rx="3.4" fill="#043440" opacity=".14" transform="translate(.4 1.7)" />
          <path d="M14.4 12.5V9.4a2.6 2.6 0 0 1 2.6-2.6h6a2.6 2.6 0 0 1 2.6 2.6v3.1" fill="none" stroke="#043440" strokeWidth="2.4" />
          <rect x="4" y="12.2" width="32" height="22" rx="3.4" fill="url(#menu-case)" />
          <path d="M4 15.6a3.4 3.4 0 0 1 3.4-3.4h25.2a3.4 3.4 0 0 1 3.4 3.4v5.2C31.3 23.6 25.8 25 20 25S8.7 23.6 4 20.8z" fill="#043440" opacity=".3" />
          <path d="M4.6 20.9C9.2 23.5 14.4 24.8 20 24.8s10.8-1.3 15.4-3.9" fill="none" stroke="#fff" strokeWidth="1" opacity=".85" />
          <rect x="17" y="21.8" width="6" height="6" rx="1.5" fill="#fff" stroke="#043440" strokeWidth=".7" />
          <path d="M20 24v1.7" stroke="#00788a" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      ) : (
        // the two coins of the Tools page: the silver one behind, the teal one in front
        <g>
          <defs>
            <linearGradient id="menu-silver" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f4f6f7" />
              <stop offset="1" stopColor="#8a9399" />
            </linearGradient>
            <linearGradient id="menu-teal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#6cc7d3" />
              <stop offset="1" stopColor="#005a68" />
            </linearGradient>
          </defs>
          <ellipse cx="20" cy="35" rx="13" ry="1.8" fill="#043440" opacity=".1" />
          <circle cx="25.6" cy="16.4" r="10" fill="#6d767c" transform="translate(1.3 .7)" />
          <circle cx="25.6" cy="16.4" r="10" fill="url(#menu-silver)" />
          <circle cx="25.6" cy="16.4" r="6.9" fill="none" stroke="#fff" strokeWidth=".9" opacity=".75" />
          <circle cx="14.8" cy="23" r="10.6" fill="#003d48" transform="translate(1.4 .8)" />
          <circle cx="14.8" cy="23" r="10.6" fill="url(#menu-teal)" />
          <circle cx="14.8" cy="23" r="7.4" fill="none" stroke="#bfe6ec" strokeWidth=".9" opacity=".8" />
        </g>
      )}
    </svg>
  );
}

/** The white plane of the logo with its dark feathers, seen from above, nose up (the drawing of public/scene/logo-day.svg). */
export function WhitePlane({ className = '' }: { className?: string }) {
  const half = (
    <>
      <path d="M10.2 33C27 44 50 61 70 86C50 72 28 57 10.2 47.5Z" />
      <path d="M10.2 50.5C27 59 44 69 58 83C42 75 26 68 10.2 62.5Z" />
      <path d="M10.2 65.5C20 68.5 31 73 40 80.5C29 77.5 19 75.5 10.2 74.5Z" />
      <path d="M8.6 98C17 102 26 109 32 118.5C24 114.5 16 112 6.4 110.5Z" />
      <rect x="21.6" y="35.5" width="6" height="15" rx="3" />
      <rect x="39" y="48.5" width="5.4" height="14" rx="2.7" />
    </>
  );
  return (
    <svg aria-hidden viewBox="-72 -3 144 131" className={className}>
      <g fill="#043440">
        {half}
        <g transform="scale(-1 1)">{half}</g>
      </g>
      <path d="M0 0C5.2 3.2 7.6 10 7.6 21L7.6 84C7 100 3.8 114 0 125C-3.8 114-7 100-7.6 84L-7.6 21C-7.6 10-5.2 3.2 0 0Z" fill="#fff" stroke="#00788a" strokeWidth="1.8" />
      <path d="M-4.4 11.8Q0 7.6 4.4 11.8L3.6 14.6Q0 12-3.6 14.6Z" fill="#043440" />
    </svg>
  );
}
