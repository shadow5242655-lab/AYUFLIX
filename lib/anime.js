const ANIME_API = '/api/anime';

export const fetchAnime = async ({ genre = null, sort = 'popularity', page = 1 } = {}) => {
  const params = new URLSearchParams({ sort, page: String(page) });
  if (genre) params.set('genre', genre);
  const res = await fetch(`${ANIME_API}?${params.toString()}`);
  if (!res.ok) throw new Error(`Anime API error: ${res.status}`);
  return res.json();
};

// One row of anime for the anime home page
export const getAnimeRow = async ({ genre = null, sort = 'popularity' } = {}) => {
  const data = await fetchAnime({ genre, sort, page: 1 });
  return data?.results || [];
};

export const ANIME_SORTS = [
  { id: 'popularity', label: 'Most Popular' },
  { id: 'score', label: 'Top Rated' },
  { id: 'new', label: 'Newest' },
  { id: 'airing', label: 'Airing Now' },
];

// Kitsu category slugs
export const ANIME_GENRES = [
  { id: 'action', label: 'Action' },
  { id: 'adventure', label: 'Adventure' },
  { id: 'comedy', label: 'Comedy' },
  { id: 'drama', label: 'Drama' },
  { id: 'fantasy', label: 'Fantasy' },
  { id: 'horror', label: 'Horror' },
  { id: 'mystery', label: 'Mystery' },
  { id: 'romance', label: 'Romance' },
  { id: 'sci-fi', label: 'Sci-Fi' },
  { id: 'slice-of-life', label: 'Slice of Life' },
  { id: 'sports', label: 'Sports' },
  { id: 'supernatural', label: 'Supernatural' },
  { id: 'thriller', label: 'Thriller' },
];
