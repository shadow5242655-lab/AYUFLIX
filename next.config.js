/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: [
    'pv-d727a5203d92-a37l-201df6d5-e9cc-4ab0-a7e6-48707fa56617.freebuff.site',
    '6kw818zg9c-3000.agent37.app',
  ],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'image.tmdb.org',
      },
    ],
  },
};

module.exports = nextConfig;
