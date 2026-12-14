const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

const fetchFromApi = async (path, params = {}) => {
  const searchParams = new URLSearchParams(params);
  const url = `/api/tmdb${path}${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.results || data;
};

export const imageUrl = (path, size = 'w500') => `${TMDB_IMAGE_BASE}/${size}${path}`;

export const getTrending = () => fetchFromApi('/trending/movie/week');

export const getTopRated = () => fetchFromApi('/movie/top_rated');

export const getNowPlaying = () => fetchFromApi('/movie/now_playing');

export const getPopular = () => fetchFromApi('/movie/popular');

export const getMoviesByGenre = (genreId) =>
  fetchFromApi('/discover/movie', { with_genres: genreId });

export const getTvTrending = () => fetchFromApi('/trending/tv/week');

export const getTopRatedTv = () => fetchFromApi('/tv/top_rated');

export const getPopularTv = () => fetchFromApi('/tv/popular');

export const getTvByGenre = (genreId) =>
  fetchFromApi('/discover/tv', { with_genres: genreId });

export const getOnTheAirTv = () => fetchFromApi('/tv/on_the_air');

export const getAiringTodayTv = () => fetchFromApi('/tv/airing_today');

export const getUpcomingMovies = () => fetchFromApi('/movie/upcoming');

export const getByGenre = (type, genreId, page = 1, sortBy = 'popularity.desc') =>
  fetchFromApi(`/discover/${type}`, { with_genres: genreId, page, sort_by: sortBy });

export const getMoviesByYear = (year, page = 1) =>
  fetchFromApi('/discover/movie', {
    primary_release_year: year,
    sort_by: 'popularity.desc',
    page,
    'vote_count.gte': 50,
  });

// ---- Indian cinema ----
export const getTop10IndianMovies = () =>
  fetchFromApi('/discover/movie', {
    with_origin_country: 'IN',
    sort_by: 'popularity.desc',
    'vote_count.gte': 20,
  });

export const getTop10IndianSeries = () =>
  fetchFromApi('/discover/tv', {
    with_origin_country: 'IN',
    sort_by: 'popularity.desc',
    'vote_count.gte': 10,
  });

export const getTrendingIndianMovies = () =>
  fetchFromApi('/discover/movie', {
    with_origin_country: 'IN',
    sort_by: 'popularity.desc',
    'vote_count.gte': 20,
  });

export const getTopRatedIndianMovies = () =>
  fetchFromApi('/discover/movie', {
    with_origin_country: 'IN',
    sort_by: 'vote_average.desc',
    'vote_count.gte': 300,
  });

export const getBollywoodMovies = () =>
  fetchFromApi('/discover/movie', {
    with_original_language: 'hi',
    sort_by: 'popularity.desc',
    'vote_count.gte': 50,
  });

export const getNewIndianMovies = () => {
  const from = new Date();
  from.setMonth(from.getMonth() - 8);
  return fetchFromApi('/discover/movie', {
    with_origin_country: 'IN',
    'primary_release_date.gte': from.toISOString().slice(0, 10),
    sort_by: 'primary_release_date.desc',
    'vote_count.gte': 5,
  });
};

export const getIndianMoviesByLanguage = (language) =>
  fetchFromApi('/discover/movie', {
    with_origin_country: 'IN',
    with_original_language: language,
    sort_by: 'popularity.desc',
    'vote_count.gte': 20,
  });

export const getIndianMoviesByGenre = (genreId) =>
  fetchFromApi('/discover/movie', {
    with_origin_country: 'IN',
    with_genres: genreId,
    sort_by: 'popularity.desc',
    'vote_count.gte': 20,
  });

export const getTrendingIndianSeries = () =>
  fetchFromApi('/discover/tv', {
    with_origin_country: 'IN',
    sort_by: 'popularity.desc',
    'vote_count.gte': 10,
  });

export const getTopRatedIndianSeries = () =>
  fetchFromApi('/discover/tv', {
    with_origin_country: 'IN',
    sort_by: 'vote_average.desc',
    'vote_count.gte': 100,
  });

export const getNewIndianSeries = () => {
  const from = new Date();
  from.setMonth(from.getMonth() - 18);
  return fetchFromApi('/discover/tv', {
    with_origin_country: 'IN',
    'first_air_date.gte': from.toISOString().slice(0, 10),
    sort_by: 'popularity.desc',
    'vote_count.gte': 5,
  });
};

export const getMovieImages = (id) => fetchFromApi(`/movie/${id}/images`);

export const getTvImages = (id) => fetchFromApi(`/tv/${id}/images`);

export const getMovieDetails = (id) => fetchFromApi(`/movie/${id}`);

export const getMoviesByIds = async (ids) => {
  const movies = await Promise.all(
    ids.map((id) => getMovieDetails(id).catch(() => null))
  );
  return movies.filter(Boolean);
};

export const getTvDetails = (id) => fetchFromApi(`/tv/${id}`);

export const getMovieCredits = (id) => fetchFromApi(`/movie/${id}/credits`);

export const getTvCredits = (id) => fetchFromApi(`/tv/${id}/credits`);

export const getSimilarMovies = (id) => fetchFromApi(`/movie/${id}/similar`);

export const getSimilarTv = (id) => fetchFromApi(`/tv/${id}/similar`);

export const getSeasonDetails = (tvId, seasonNumber) =>
  fetchFromApi(`/tv/${tvId}/season/${seasonNumber}`);

export const searchMulti = (query) => fetchFromApi('/search/multi', { query });

export const getPersonDetails = (id) => fetchFromApi(`/person/${id}`);

export const getPersonCredits = (id) => fetchFromApi(`/person/${id}/combined_credits`);

export const getMovieRecommendations = (id) => fetchFromApi(`/movie/${id}/recommendations`);

export const getTvRecommendations = (id) => fetchFromApi(`/tv/${id}/recommendations`);

export const fetchTrailer = async (mediaId, type = 'movie') => {
  try {
    const results = await fetchFromApi(`/${type}/${mediaId}/videos`);
    // Find first YouTube trailer
    const trailer = results.find(
      (v) => v.type === 'Trailer' && v.site === 'YouTube'
    );
    // If no trailer, try to find any YouTube video
    const video = trailer || results.find((v) => v.site === 'YouTube');
    return video?.key || null;
  } catch (error) {
    console.error('Error fetching trailer:', error);
    return null;
  }
};

export const fetchGenres = () => fetchFromApi('/genre/movie/list');

export const fetchTvGenres = () => fetchFromApi('/genre/tv/list');

export const fetchMoviesWithFilters = (params = {}) => {
  return fetchFromApi('/discover/movie', params);
};

export const fetchImdbId = async (tmdbId, type = 'movie') => {
  try {
    const data = await fetchFromApi(`/${type}/${tmdbId}`);
    return data.imdb_id || null;
  } catch (error) {
    console.error('Error fetching IMDB ID:', error);
    return null;
  }
};

export const GENRES = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};
