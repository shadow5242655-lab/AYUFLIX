// Server-side TMDB helper. The anime pages need a TMDB id, because the video
// servers (Nxsha, VidLink) play by TMDB id — not by Kitsu or AniList id.
// Searching on the server means the id is ready when the page loads, and the
// result is cached, so we do not hit TMDB's rate limit from the browser.

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const BEARER_TOKEN =
  'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI0N2JlOGMwNTEyZjIzN2MyODI3ZTljZjU0ZDQxYWU5YSIsIm5iZiI6MTc4ODE4OTM5MC4zMTcsInN1YiI6IjZhOTU5YWNlZDUyNTYxZTRkZGZhYzVlMiIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.0UEOr2dEgEaR-aQQlmgjDo3wlooBIoGoxMnNBOqiCUY';

export async function tmdbFetch(path) {
  const res = await fetch(`${TMDB_BASE_URL}${path}`, {
    headers: { Authorization: `Bearer ${BEARER_TOKEN}` },
    next: { revalidate: 86400 },
  });
  if (!res.ok) return null;
  return res.json().catch(() => null);
}

function normalise(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// "... 2nd Season", "... Season 2", "... Part 2" — TMDB keeps these as
// seasons of one show, so search without the season words too.
function withoutSeason(text) {
  return String(text || '')
    .replace(/\b(?:1st|2nd|3rd|4th|5th|6th|7th|8th|9th|10th|final)\s+season\b/gi, '')
    .replace(/\bseason\s+\d+\b/gi, '')
    .replace(/\b(?:part|cour)\s+\d+\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function looksAnime(result) {
  const genres = result.genre_ids || [];
  return genres.includes(16) || result.original_language === 'ja';
}

function nameOf(result) {
  return result.name || result.title || result.original_name || result.original_title || '';
}

function dateOf(result) {
  return result.first_air_date || result.release_date || '';
}

// Ranks a TMDB search result against the anime we are looking for.
function scoreResult(result, query, year) {
  const name = normalise(nameOf(result));
  const q = normalise(query);
  let score = 0;

  if (name && q && name === q) score += 100;
  else if (name && q && (name.startsWith(q) || q.startsWith(name))) score += 40;
  else if (name && q && (name.includes(q) || q.includes(name))) score += 15;

  const resultYear = Number(String(dateOf(result)).slice(0, 4)) || 0;
  if (year && resultYear) {
    if (resultYear === Number(year)) score += 60;
    else if (Math.abs(resultYear - Number(year)) <= 1) score += 40;
    else if (Math.abs(resultYear - Number(year)) <= 3) score += 10;
  }

  score += Math.min(Number(result.popularity) || 0, 100) / 10;
  return score;
}

// A result is trustworthy only when the title matches and, if we know the
// year, the dates are close.
function isTrusted(result, query, year) {
  const name = normalise(nameOf(result));
  const q = normalise(query);
  const nameMatch = name && q && (name === q || name.startsWith(q) || q.includes(q));
  if (!nameMatch) return false;
  const resultYear = Number(String(dateOf(result)).slice(0, 4)) || 0;
  if (year && resultYear && Math.abs(resultYear - Number(year)) > 3) return false;
  return true;
}

// Checks that the TMDB entry really is animation (or at least Japanese), so a
// live-action show with the same name does not get played by mistake.
async function isAnimeEntry(id, type) {
  const detail = await tmdbFetch(`/${type}/${id}`);
  if (!detail) return false;
  const genreIds = (detail.genres || []).map((g) => g.id);
  if (genreIds.includes(16)) return true;
  return detail.original_language === 'ja';
}

/**
 * Finds the TMDB entry for an anime.
 * @param {{title?: string, altTitle?: string, synonyms?: string[], year?: number, type?: string}} anime
 * @returns {Promise<{id: number, type: 'tv'|'movie', matchedName: string}|null>}
 */
export async function findAnimeOnTmdb(anime) {
  const names = [anime?.title, anime?.altTitle, ...(anime?.synonyms || [])]
    .map((n) => String(n || '').trim())
    .filter(Boolean);
  const queries = [];
  const seen = new Set();
  for (const name of names) {
    for (const variant of [name, withoutSeason(name)]) {
      const key = normalise(variant);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      queries.push(variant);
    }
  }
  if (queries.length === 0) return null;

  const year = Number(anime?.year) || 0;
  const isMovie = String(anime?.type || '').toLowerCase() === 'movie';
  const order = isMovie ? ['movie', 'tv'] : ['tv', 'movie'];

  for (const query of queries) {
    const candidates = [];
    for (const type of order) {
      const data = await tmdbFetch(
        `/search/${type}?query=${encodeURIComponent(query)}&include_adult=false`
      );
      for (const result of data?.results || []) {
        if (!result?.id) continue;
        if (!isTrusted(result, query, year)) continue;
        candidates.push({ result, type, score: scoreResult(result, query, year) });
      }
    }
    candidates.sort((a, b) => b.score - a.score);

    for (const candidate of candidates.slice(0, 3)) {
      if (await isAnimeEntry(candidate.result.id, candidate.type)) {
        return {
          id: candidate.result.id,
          type: candidate.type,
          matchedName: nameOf(candidate.result),
        };
      }
    }

    // Second pass: TMDB often knows an anime only by its English title (for
    // example "Reincarnated as a Sword" for "Tensei Shitara Ken Deshita").
    // The query is the anime's own name, so its first animation result is the
    // best available match.
    for (const type of order) {
      const data = await tmdbFetch(
        `/search/${type}?query=${encodeURIComponent(query)}&include_adult=false`
      );
      const first = (data?.results || []).find((r) => r?.id && looksAnime(r));
      if (first && (await isAnimeEntry(first.id, type))) {
        return { id: first.id, type, matchedName: nameOf(first) };
      }
    }
  }

  return null;
}
