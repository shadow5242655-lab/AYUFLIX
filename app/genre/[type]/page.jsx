'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getByGenre, GENRES } from '@/lib/tmdb';
import { fetchAnime, ANIME_GENRES, ANIME_SORTS } from '@/lib/anime';
import MovieCard from '@/components/MovieCard';
import AnimeCard from '@/components/AnimeCard';
import { FaArrowLeft } from 'react-icons/fa';

const SORTS = [
  { id: 'popularity.desc', label: 'Most Popular' },
  { id: 'vote_average.desc', label: 'Top Rated' },
  { id: 'primary_release_date.desc', label: 'Newest' },
  { id: 'revenue.desc', label: 'Box Office' },
];

const TABS = [
  { href: '/genre/movie', label: 'Movies', type: 'movie' },
  { href: '/genre/tv', label: 'TV Shows', type: 'tv' },
  { href: '/anime', label: 'Anime', type: 'anime' },
];

const TYPE_GENRES = {
  movie: GENRES,
  tv: {
    10759: 'Action & Adventure',
    16: 'Animation',
    35: 'Comedy',
    80: 'Crime',
    99: 'Documentary',
    18: 'Drama',
    10751: 'Family',
    10762: 'Kids',
    9648: 'Mystery',
    10763: 'News',
    10764: 'Reality',
    10765: 'Sci-Fi & Fantasy',
    10766: 'Soap',
    10767: 'Talk',
    10768: 'War & Politics',
    37: 'Western',
  },
};

export default function GenrePage() {
  const { type } = useParams(); // 'movie' | 'tv' | 'anime'
  const isAnime = type === 'anime';
  const genres = TYPE_GENRES[type] || TYPE_GENRES.movie;

  const [genreId, setGenreId] = useState(null);
  const [sortBy, setSortBy] = useState(isAnime ? 'popularity' : 'popularity.desc');
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);

  // Reset genre + sort when the tab changes
  useEffect(() => {
    if (type === 'anime') {
      setGenreId(null);
      setSortBy('popularity');
    } else {
      setGenreId(Number(Object.keys(TYPE_GENRES[type] || TYPE_GENRES.movie)[0]));
      setSortBy('popularity.desc');
    }
  }, [type]);

  const load = useCallback(
    async (pageToLoad, reset = false) => {
      setLoading(true);
      try {
        if (isAnime) {
          const data = await fetchAnime({ genre: genreId, sort: sortBy, page: pageToLoad });
          const list = data?.results || [];
          setItems((prev) => (reset ? list : [...prev, ...list]));
          setTotalPages(data?.hasNext ? pageToLoad + 1 : pageToLoad);
        } else {
          if (!genreId) {
            setLoading(false);
            return;
          }
          const data = await getByGenre(type, genreId, pageToLoad, sortBy);
          const list = Array.isArray(data) ? data : data?.results || [];
          setItems((prev) => (reset ? list : [...prev, ...list]));
          setTotalPages(data?.total_pages || 1);
        }
        setPage(pageToLoad);
      } catch {
        // keep old items
      }
      setLoading(false);
    },
    [isAnime, type, genreId, sortBy]
  );

  useEffect(() => {
    if (isAnime || genreId) load(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [genreId, sortBy, type]);

  const genreName = isAnime ? 'Anime' : genres[genreId] || 'Genre';
  const sortOptions = isAnime ? ANIME_SORTS : SORTS;
  const chips = isAnime
    ? ANIME_GENRES
    : Object.entries(genres).map(([id, name]) => ({ id: Number(id), label: name }));

  return (
    <div className="min-h-screen bg-black px-4 md:px-8 py-6">
      <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-red-500 text-sm mb-4 transition-colors">
        <FaArrowLeft size={13} /> Home
      </Link>

      {/* Type tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {TABS.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all border ${
              tab.type === type
                ? 'bg-white text-black border-white'
                : 'bg-gray-900 text-gray-400 border-gray-800 hover:text-white hover:border-red-600/60'
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h1 className="text-2xl md:text-3xl font-bold text-white">
          {genreName}{' '}
          <span className="text-gray-500 text-lg">
            {isAnime ? 'Japanese Animation' : type === 'tv' ? 'TV Shows' : 'Movies'}
          </span>
        </h1>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-gray-900 border border-gray-700 text-white text-sm px-3 py-2 rounded-lg focus:outline-none focus:border-red-600"
        >
          {sortOptions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Genre chips */}
      <div className="flex flex-wrap gap-2 mb-6">
        {isAnime && (
          <button
            onClick={() => setGenreId(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
              genreId === null
                ? 'bg-red-600 text-white border-red-600'
                : 'bg-gray-900 text-gray-400 border-gray-800 hover:border-red-600/60 hover:text-white'
            }`}
          >
            All
          </button>
        )}
        {chips.map((chip) => (
          <button
            key={chip.id}
            onClick={() => setGenreId(chip.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
              genreId === chip.id
                ? 'bg-red-600 text-white border-red-600'
                : 'bg-gray-900 text-gray-400 border-gray-800 hover:border-red-600/60 hover:text-white'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-3">
        {items.map((m) =>
          isAnime ? (
            <AnimeCard key={`anime-${m.id}`} anime={m} />
          ) : (
            <MovieCard key={`${type}-${m.id}`} movie={{ ...m, media_type: type }} />
          )
        )}
      </div>

      {loading && <p className="text-gray-500 text-sm text-center py-6">Loading…</p>}
      {!loading && items.length === 0 && (
        <p className="text-gray-500 text-sm text-center py-10">
          {isAnime ? 'No anime found. Try again in a moment.' : 'Nothing found in this genre.'}
        </p>
      )}

      {page < totalPages && items.length > 0 && (
        <div className="flex justify-center mt-8 mb-4">
          <button
            onClick={() => load(page + 1, false)}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-semibold px-8 py-2.5 rounded-lg text-sm transition-all"
          >
            Load More
          </button>
        </div>
      )}
    </div>
  );
}
