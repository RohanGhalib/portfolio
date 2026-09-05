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
};

export default nextConfig;
