import { NextResponse } from 'next/server';
import { findAnimeOnTmdb } from '@/lib/tmdbServer';

// Kitsu API — free, no key, no sign-up. AniList blocks Cloudflare Workers,
// and Jikan was unreachable from here, so Kitsu is the anime source.
const KITSU_BASE = 'https://kitsu.io/api/edge';
const PAGE_SIZE = 20; // Kitsu allows at most 20 per page

function mapAnime(item) {
  const a = item.attributes || {};
  const year = a.startDate ? Number(String(a.startDate).slice(0, 4)) : null;
  return {
    id: item.id,
    title: a.canonicalTitle || a.titles?.en || a.titles?.en_jp || 'Untitled',
    image: a.posterImage?.large || a.posterImage?.original || '',
    score: a.averageRating ? Number((Number(a.averageRating) / 10).toFixed(1)) : 0,
    episodes: a.episodeCount || 0,
    year: year || null,
    type: a.subtype || 'TV',
  };
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const genre = searchParams.get('genre');
  const sort = searchParams.get('sort') || 'popularity';
  const page = Number(searchParams.get('page')) || 1;

  const headers = { Accept: 'application/vnd.api+json' };

  try {
    // Single anime details
    if (id) {
      // Anime players (VidLink anime and others) need a MyAnimeList or AniList
      // id, so we read the id mappings too. Kitsu stores them as "mappings".
      const [res, mapRes] = await Promise.all([
        fetch(`${KITSU_BASE}/anime/${id}?include=categories`, {
          headers,
          next: { revalidate: 3600 },
        }),
        fetch(`${KITSU_BASE}/anime/${id}/mappings`, {
          headers,
          next: { revalidate: 86400 },
        }).catch(() => null),
      ]);
      const data = await res.json();
      const mappings = mapRes && mapRes.ok ? (await mapRes.json().catch(() => null)) : null;
      const findMapping = (site) => {
        const hit = (mappings?.data || []).find(
          (m) => (m.attributes?.externalSite || '').startsWith(site)
        );
        return hit?.attributes?.externalId || null;
      };
      if (!res.ok || !data?.data) {
        return NextResponse.json({ error: 'Anime not found' }, { status: 404 });
      }
      const a = data.data.attributes || {};
      const genres = (data.included || [])
        .filter((x) => x.type === 'categories')
        .map((x) => x.attributes?.title)
        .filter(Boolean);

      const anime = {
        id: data.data.id,
        title: a.canonicalTitle || a.titles?.en || 'Untitled',
        altTitle: a.titles?.en_jp || a.titles?.ja_jp || '',
        synonyms: [
          a.titles?.en,
          a.titles?.en_jp,
          a.titles?.ja_jp,
          a.abbreviatedTitles?.join?.(' '),
        ].filter(Boolean),
        image: a.posterImage?.large || a.posterImage?.original || '',
        banner: a.coverImage?.large || a.posterImage?.large || '',
        description: a.synopsis || a.description || '',
        score: a.averageRating ? Number((Number(a.averageRating) / 10).toFixed(1)) : 0,
        episodes: a.episodeCount || 0,
        duration: a.episodeLength || 0,
        year: a.startDate ? Number(String(a.startDate).slice(0, 4)) : null,
        status: (a.status || '').toUpperCase(),
        type: a.subtype || 'TV',
        genres,
        malId: findMapping('myanimelist/anime'),
        anilistId: findMapping('anilist/anime'),
      };

      // Nxsha and VidLink play by TMDB id, so resolve one here, on the server,
      // and cache it with the anime. If nothing matches, the page still has the
      // MyAnimeList id for VidLink's anime player.
      const tmdb = await findAnimeOnTmdb(anime).catch(() => null);

      return NextResponse.json(
        {
          anime: {
            ...anime,
            tmdbId: tmdb?.id || null,
            tmdbType: tmdb?.type || null,
            tmdbName: tmdb?.matchedName || null,
          },
        },
        { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } }
      );
    }

    // List
    const params = new URLSearchParams();
    params.set('page[limit]', String(PAGE_SIZE));
    params.set('page[offset]', String((page - 1) * PAGE_SIZE));

    if (genre) {
      params.set('filter[categories]', genre);
      params.set('sort', '-userCount');
    } else if (sort === 'score') {
      params.set('sort', '-averageRating');
    } else if (sort === 'new') {
      params.set('sort', '-startDate');
    } else if (sort === 'airing') {
      params.set('filter[status]', 'current');
      params.set('sort', '-userCount');
    } else if (sort === 'new_season') {
      const now = new Date();
      const month = now.getMonth();
      const season = month < 3 ? 'winter' : month < 6 ? 'spring' : month < 9 ? 'summer' : 'fall';
      params.set('filter[season]', season);
      params.set('filter[seasonYear]', String(now.getFullYear()));
      params.set('sort', '-userCount');
    } else {
      params.set('sort', '-userCount');
    }

    const res = await fetch(`${KITSU_BASE}/anime?${params.toString()}`, {
      headers,
      next: { revalidate: 3600 },
    });
    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Anime API error' },
        { status: res.status }
      );
    }

    const results = (data.data || []).map(mapAnime).filter((a) => a.image);

    return NextResponse.json(
      { results, page, hasNext: Boolean(data.links?.next) },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      }
    );
  } catch {
    return NextResponse.json({ error: 'Failed to fetch anime' }, { status: 500 });
  }
}
