'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import VideoPlayer from '@/components/VideoPlayer';
import { FaArrowLeft, FaPlay } from 'react-icons/fa';

// Nxsha and VidLink take TMDB ids, not AniList ids (an AniList id on the
// Nxsha embed answers "not found"). So we search TMDB with the anime name and
// play the match. More names give more chances to find the right title.
async function searchTmdb(path, query) {
  // TMDB answers 429 when many searches run at once — wait and try once more
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const res = await fetch(`/api/tmdb/${path}?query=${encodeURIComponent(query)}`);
      if (res.status === 429) {
        await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
        continue;
      }
      if (!res.ok) return [];
      const data = await res.json();
      return data.results || [];
    } catch {
      return [];
    }
  }
  return [];
}

// Returns the best TMDB match for an anime, or null.
async function findOnTmdb(anime) {
  const names = [anime.title, anime.altTitle, ...(anime.synonyms || [])].filter(Boolean);
  const seen = new Set();

  for (const name of names) {
    const query = name.trim();
    if (!query || seen.has(query.toLowerCase())) continue;
    seen.add(query.toLowerCase());

    const tv = await searchTmdb('search/tv', query);
    const movie = await searchTmdb('search/movie', query);

    // An exact title match wins; otherwise TMDB's own order is the best guess
    for (const [type, list] of [['tv', tv], ['movie', movie]]) {
      const exact = list.find(
        (r) => (r.name || r.title || '').toLowerCase() === query.toLowerCase()
      );
      if (exact?.id) return { id: exact.id, type, matchedName: exact.name || exact.title };
    }
    const first = tv[0] || movie[0];
    if (first?.id) {
      return {
        id: first.id,
        type: tv[0] ? 'tv' : 'movie',
        matchedName: first.name || first.title,
      };
    }
  }
  return null;
}

export default function AnimeDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [anime, setAnime] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [playTarget, setPlayTarget] = useState(null); // { id, type } on TMDB
  const [resolving, setResolving] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [episode, setEpisode] = useState(1);
  const [subdub, setSubdub] = useState('sub');

  useEffect(() => {
    if (!id) return;
    setNotFound(false);
    fetch(`/api/anime?id=${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('not found');
        return res.json();
      })
      .then((data) => {
        if (!data?.anime) {
          setNotFound(true);
          return;
        }
        setAnime(data.anime);
        document.title = `${data.anime.title} — AYUFLIX`;
      })
      .catch(() => setNotFound(true));
  }, [id]);

  // Anime that TMDB knows open the normal movie/TV page, so they get the same
  // backdrop, cast, episodes, photos, comments and recommendations.
  useEffect(() => {
    if (!anime?.tmdbId) return;
    router.replace(`/${anime.tmdbType === 'movie' ? 'movie' : 'tv'}/${anime.tmdbId}`);
  }, [anime?.tmdbId, anime?.tmdbType, router]);

  useEffect(() => {
    if (!anime?.title) return;
    // The API already resolved a TMDB id on the server — use it directly.
    if (anime.tmdbId) {
      setPlayTarget({
        id: anime.tmdbId,
        type: anime.tmdbType || 'tv',
        matchedName: anime.tmdbName || anime.title,
      });
      setResolving(false);
      return;
    }
    let cancelled = false;
    setResolving(true);
    findOnTmdb(anime)
      .then((target) => {
        if (!cancelled) setPlayTarget(target);
      })
      .finally(() => {
        if (!cancelled) setResolving(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anime?.id, anime?.tmdbId]);

  if (notFound) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-red-500 text-xl font-bold">Anime not found 😕</p>
        <Link href="/genre/anime" className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-colors">
          Browse anime
        </Link>
      </div>
    );
  }

  if (!anime || anime.tmdbId) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-black">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
        {anime?.title && <p className="text-gray-400 text-sm">Opening {anime.title}…</p>}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Player at the top — Nxsha is the first server the player tries */}
      <div id="ayuflix-player" className="w-full px-2 pt-16 sm:px-4 md:px-8 md:pt-20">
        {playing && (anime.tmdbId || anime.malId || playTarget) ? (
          <>
            <VideoPlayer
              mediaId={playTarget?.id || anime.tmdbId || ''}
              type={playTarget?.type || anime.tmdbType || 'tv'}
              episode={episode}
              animeMalId={anime.malId}
              subdub={subdub}
            />

            {/* Episode and audio track picker for the anime player */}
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <label className="text-gray-400 text-xs sm:text-sm">Episode</label>
              <select
                value={episode}
                onChange={(e) => setEpisode(Number(e.target.value))}
                className="bg-gray-900 border border-gray-700 text-white text-sm rounded-lg px-3 py-1.5 outline-none focus:border-red-600"
              >
                {Array.from(
                  { length: Math.max(anime.episodes || 1, episode) },
                  (_, i) => i + 1
                ).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <span className="text-gray-700 text-xs mx-1">|</span>
              {['sub', 'dub'].map((track) => (
                <button
                  key={track}
                  type="button"
                  onClick={() => setSubdub(track)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    subdub === track
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  {track === 'sub' ? 'Sub' : 'Dub'}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="w-full bg-gray-900 rounded-xl border-2 border-gray-700 p-8 text-center">
            {resolving ? (
              <>
                <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-gray-300 text-sm">Finding a server for {anime.title}…</p>
              </>
            ) : (
              <>
                <p className="text-yellow-500 font-semibold mb-1">No streaming copy found</p>
                <p className="text-gray-400 text-sm mb-4">
                  {anime.title} is not on TMDB, so the servers (Nxsha, VidLink) have no video for it.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    onClick={() => {
                      setResolving(true);
                      findOnTmdb(anime)
                        .then(setPlayTarget)
                        .finally(() => setResolving(false));
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm"
                  >
                    Try again
                  </button>
                  <Link
                    href={`/search?q=${encodeURIComponent(anime.title)}`}
                    className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm"
                  >
                    Search on AYUFLIX
                  </Link>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="relative">
        <img
          src={anime.banner || anime.image}
          alt={anime.title}
          className="w-full h-[45vh] object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        <Link href="/genre/anime" className="absolute top-4 left-4 md:left-8 text-white hover:text-red-500 transition-colors z-20">
          <FaArrowLeft size={22} />
        </Link>
      </div>

      <div className="relative z-10 max-w-screen-xl mx-auto px-4 md:px-8 -mt-28">
        <div className="flex flex-col md:flex-row gap-8">
          <img
            src={anime.image}
            alt={anime.title}
            className="w-40 md:w-56 rounded-lg shadow-lg flex-shrink-0"
          />

          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{anime.title}</h1>
            <p className="text-gray-400 text-sm mb-3">
              {anime.score > 0 && <span className="text-green-500 font-bold">⭐ {anime.score.toFixed(1)}</span>}
              {anime.year ? ` • ${anime.year}` : ''}
              {anime.episodes ? ` • ${anime.episodes} eps` : ''}
              {anime.type ? ` • ${anime.type}` : ''}
              {anime.status ? ` • ${anime.status.replace('_', ' ').toLowerCase()}` : ''}
            </p>
            <p className="text-gray-400 text-xs mb-4">{anime.genres?.join(' · ')}</p>
            <p className="text-gray-300 mb-6 leading-relaxed max-w-3xl">{anime.description}</p>

            <button
              onClick={() => {
                setPlaying(true);
                document.getElementById('ayuflix-player')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="flex items-center gap-2 bg-white text-black font-bold px-8 py-3 rounded hover:bg-gray-200 transition-all text-lg"
            >
              <FaPlay size={18} /> Play
            </button>

            <p className="text-gray-600 text-xs mt-4">
              Info from Kitsu (id {anime.id}).
              {anime.tmdbId
                ? ` Video plays on Nxsha by TMDB id ${anime.tmdbId}, with VidLink Anime as backup.`
                : anime.malId
                  ? ` No TMDB match, so video comes from VidLink Anime (MyAnimeList id ${anime.malId}).`
                  : ' This title has no TMDB or MyAnimeList id, so no server has a video for it.'}
              {playTarget?.matchedName && playTarget.matchedName !== anime.title
                ? ` Playing as “${playTarget.matchedName}”.`
                : ''}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
