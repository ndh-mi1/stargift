/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: '/certificates/:code',
        destination: '/certificate/:code',
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
