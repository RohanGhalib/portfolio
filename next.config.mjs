const BACKEND_URL = process.env.BACKEND_URL || 'http://127.0.0.1:8000';

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'zokybnrsueaugirfubhb.supabase.co',
        port: '',
        pathname: '/**',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/bookshelf',
        destination: '/library',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      { source: '/api/home', destination: `${BACKEND_URL}/api/home` },
      { source: '/api/pages/:path*', destination: `${BACKEND_URL}/api/pages/:path*` },
      { source: '/api/projects/:path*', destination: `${BACKEND_URL}/api/projects/:path*` },
      { source: '/api/articles/:path*', destination: `${BACKEND_URL}/api/articles/:path*` },
      { source: '/api/books/:path*', destination: `${BACKEND_URL}/api/books/:path*` },
      { source: '/api/photos/:path*', destination: `${BACKEND_URL}/api/photos/:path*` },
      { source: '/api/site-meta', destination: `${BACKEND_URL}/api/site-meta` },
      { source: '/api/theme', destination: `${BACKEND_URL}/api/theme` },
      { source: '/api/themes/:path*', destination: `${BACKEND_URL}/api/themes/:path*` },
      { source: '/api/contributions', destination: `${BACKEND_URL}/api/contributions` },
      { source: '/api/comments', destination: `${BACKEND_URL}/api/comments` },
      { source: '/api/comments/:path*', destination: `${BACKEND_URL}/api/comments/:path*` },
      { source: '/api/now-playing', destination: `${BACKEND_URL}/api/now-playing` },
      { source: '/api/revalidate', destination: `${BACKEND_URL}/api/revalidate` },
      { source: '/books/:path*', destination: `${BACKEND_URL}/books/:path*` },
    ];
  },
};

export default nextConfig;
