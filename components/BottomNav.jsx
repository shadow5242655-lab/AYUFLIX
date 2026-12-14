'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaHome, FaFilm, FaTv, FaDragon, FaSearch } from 'react-icons/fa';

const ITEMS = [
  { href: '/', label: 'Home', icon: FaHome, match: (p) => p === '/' },
  { href: '/browse/movie', label: 'Movies', icon: FaFilm, match: (p) => p.startsWith('/browse/movie') || p.startsWith('/movie') },
  { href: '/browse/tv', label: 'TV Shows', icon: FaTv, match: (p) => p.startsWith('/browse/tv') || p.startsWith('/tv') },
  { href: '/anime', label: 'Anime', icon: FaDragon, match: (p) => p.startsWith('/anime') },
  { href: '/search', label: 'Search', icon: FaSearch, match: (p) => p.startsWith('/search') },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[55] px-3 pb-3 md:hidden pointer-events-none">
      <nav
        className="pointer-events-auto mx-auto max-w-md h-16 flex items-center justify-between gap-1 px-2 rounded-full bg-[#333333]/95 backdrop-blur-md border border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.6)]"
        aria-label="Main"
      >
        {ITEMS.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center justify-center gap-2 rounded-full transition-all duration-300 flex-shrink-0 ${
                active
                  ? 'bg-[#4b4b4b] text-white px-4 py-3'
                  : 'text-gray-400 hover:text-white px-3 py-3'
              }`}
            >
              <Icon size={active ? 18 : 20} />
              {active && <span className="text-base font-semibold whitespace-nowrap">{label}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
