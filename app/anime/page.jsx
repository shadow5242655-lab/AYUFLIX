'use client';

import { useCallback } from 'react';
import AnimeRow from '@/components/AnimeRow';
import { getAnimeRow } from '@/lib/anime';
import { FaFireAlt, FaStar, FaRocket, FaDragon, FaBolt, FaLaughSquint, FaHeart, FaMagic, FaAtom, FaLeaf, FaGhost } from 'react-icons/fa';

export default function AnimeHomePage() {
  const trending = useCallback(() => getAnimeRow({ sort: 'new_season' }), []);
  const popular = useCallback(() => getAnimeRow({ sort: 'popularity' }), []);
  const topRated = useCallback(() => getAnimeRow({ sort: 'score' }), []);
  const airing = useCallback(() => getAnimeRow({ sort: 'airing' }), []);

  const action = useCallback(() => getAnimeRow({ genre: 'action' }), []);
  const adventure = useCallback(() => getAnimeRow({ genre: 'adventure' }), []);
  const comedy = useCallback(() => getAnimeRow({ genre: 'comedy' }), []);
  const drama = useCallback(() => getAnimeRow({ genre: 'drama' }), []);
  const fantasy = useCallback(() => getAnimeRow({ genre: 'fantasy' }), []);
  const romance = useCallback(() => getAnimeRow({ genre: 'romance' }), []);
  const scifi = useCallback(() => getAnimeRow({ genre: 'sci-fi' }), []);
  const slice = useCallback(() => getAnimeRow({ genre: 'slice-of-life' }), []);
  const supernatural = useCallback(() => getAnimeRow({ genre: 'supernatural' }), []);

  return (
    <div className="min-h-screen bg-black">
      {/* Simple header, like the top of the home page */}
      <div className="px-4 md:px-8 pt-6 pb-4">
        <h1 className="text-3xl md:text-4xl font-black text-white flex items-center gap-3">
          <FaDragon className="text-red-600" size={28} />
          Anime
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          Popular, top rated and new anime. Tap a title to play it.
        </p>
      </div>

      <div className="relative z-10">
        <AnimeRow title="🔥 Trending Anime" fetchFn={trending} icon={<FaFireAlt className="text-red-600" size={18} />} />
        <AnimeRow title="Most Popular Anime" fetchFn={popular} icon={<FaDragon className="text-red-600" size={18} />} />
        <AnimeRow title="Top Rated Anime" fetchFn={topRated} icon={<FaStar className="text-red-600" size={18} />} />
        <AnimeRow title="Airing Now" fetchFn={airing} icon={<FaRocket className="text-red-600" size={18} />} />

        <AnimeRow title="Action Anime" fetchFn={action} icon={<FaBolt className="text-red-600" size={18} />} />
        <AnimeRow title="Adventure Anime" fetchFn={adventure} icon={<FaRocket className="text-red-600" size={18} />} />
        <AnimeRow title="Comedy Anime" fetchFn={comedy} icon={<FaLaughSquint className="text-red-600" size={18} />} />
        <AnimeRow title="Drama Anime" fetchFn={drama} icon={<FaHeart className="text-red-600" size={18} />} />
        <AnimeRow title="Fantasy Anime" fetchFn={fantasy} icon={<FaMagic className="text-red-600" size={18} />} />
        <AnimeRow title="Romance Anime" fetchFn={romance} icon={<FaHeart className="text-red-600" size={18} />} />
        <AnimeRow title="Sci-Fi Anime" fetchFn={scifi} icon={<FaAtom className="text-red-600" size={18} />} />
        <AnimeRow title="Slice of Life Anime" fetchFn={slice} icon={<FaLeaf className="text-red-600" size={18} />} />
        <AnimeRow title="Supernatural Anime" fetchFn={supernatural} icon={<FaGhost className="text-red-600" size={18} />} />
      </div>
    </div>
  );
}
