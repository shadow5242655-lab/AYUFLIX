// Shared video server definitions used by both the admin panel and the player.
// URL templates support {id}, {season}, {episode} placeholders.

export const BUILTIN_SERVERS = [
  {
  id: 'MAIN SERVER',
  name: 'MAIN SERVER',
  movieUrl: 'https://nxsha.space/embed/movie/{id}',
  tvUrl: 'https://nxsha.space/embed/tv/{id}/{season}/{episode}',
},
  {
    id: 'server-1',
    name: 'SERVER 1',
    movieUrl: 'https://embedwave.cc/embed/movie/{id}',
    tvUrl: 'https://embedwave.cc/embed/tv/{id}/{season}/{episode}',
  },
  {
    id: 'server-2',
    name: 'SERVER 2',
    movieUrl: 'https://bingeapi.st/embed/movie/{id}',
    tvUrl: 'https://bingeapi.st/embed/tv/{id}/{season}/{episode}',
  },
  {
    id: 'server-3',
    name: 'SERVER 3',
    movieUrl: 'https://vidsrc.sh/embed/movie/{id}',
    tvUrl: 'https://vidsrc.sh/embed/tv/{id}/{season}/{episode}',
  },
  {
    id: 'server-4',
    name: 'SERVER 4',
    movieUrl: 'https://embedheaven.st/embed/movie/{id}',
    tvUrl: 'https://embedheaven.st/embed/tv/{id}/{season}/{episode}',
  },
  {
    id: 'server-5',
    name: 'SERVER 5',
    movieUrl: 'https://api.cinetaro.buzz/embed/movie/{id}',
    tvUrl: 'https://api.cinetaro.buzz/embed/tv/{id}/{season}/{episode}',
  },
  {
    id: 'server-6',
    name: 'SERVER 6',
    movieUrl: 'https://moviesnexus.fun/embed/movie/{id}',
    tvUrl: 'https://moviesnexus.fun/embed/tv/{id}/{season}/{episode}',
  },
];
  {
    id: 'vidlink',
    name: 'VidLink',
    movieUrl: 'https://vidlink.pro/movie/{id}',
    tvUrl: 'https://vidlink.pro/tv/{id}/{season}/{episode}',
  },
];

/**
 * Builds a playable embed URL from a server definition.
 * Works with both plain objects (builtin + custom, from the shared config)
 * and the legacy function-style servers.
 */
export function buildServerUrl(server, mediaId, type = 'movie', season = 1, episode = 1) {
  const template = type === 'tv' ? server.tvUrl || server.movieUrl : server.movieUrl || server.tvUrl;
  if (!template) return '';
  return template
    .replaceAll('{id}', mediaId)
    .replaceAll('{season}', season)
    .replaceAll('{episode}', episode);
}
