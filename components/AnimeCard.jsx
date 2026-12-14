'use client';

import Link from 'next/link';
import { FaPlay } from 'react-icons/fa';

export default function AnimeCard({ anime }) {
  return (
    <Link
      href={`/anime/${anime.id}`}
      className="group relative w-full cursor-pointer z-0"
      title={`Play ${anime.title}`}
    >
      <div className="relative overflow-hidden rounded-md transition-all duration-300 group-hover:scale-105 group-hover:z-30 group-hover:ring-4 group-hover:ring-red-600">
        <img
          src={anime.image}
          alt={anime.title}
          loading="lazy"
          className="w-full h-64 object-cover"
        />

        {anime.score > 0 && (
          <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded">
            ⭐ {anime.score.toFixed(1)}
          </div>
        )}
        <div className="absolute top-2 right-2 bg-black/70 text-red-400 text-[10px] font-bold px-1.5 py-0.5 rounded border border-red-600/60">
          ANIME
        </div>

        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
          <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center">
            <FaPlay size={16} className="text-white ml-0.5" />
          </div>
        </div>
      </div>

      <h3 className="text-white text-sm mt-2 truncate group-hover:text-red-400 transition-colors">
        {anime.title}
      </h3>
      <p className="text-gray-500 text-[11px]">
        {[anime.year, anime.episodes ? `${anime.episodes} eps` : null].filter(Boolean).join(' · ')}
      </p>
    </Link>
  );
}
