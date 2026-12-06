// Shared video server definitions used by both the admin panel and the player.
// URL templates support {id}, {season}, {episode} placeholders.

export const BUILTIN_SERVERS = [
  {
  id: 'nxsha',
  name: 'Nxsha',
  movieUrl: 'https://nxsha.space/embed/movie/{id}',
  tvUrl: 'https://nxsha.space/embed/tv/{id}/{season}/{episode}',
},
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
