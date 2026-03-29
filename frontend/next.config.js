/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    const destBase = process.env.API_INTERNAL_BASE || 'http://backend:4000';
    return [
      {
        source: '/api/:path*',
        destination: `${destBase}/api/:path*`
      }
    ];
  }
};

module.exports = nextConfig;
