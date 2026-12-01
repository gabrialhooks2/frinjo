/** @type {import('next').NextConfig} */
const nextConfig = {
  // All visuals are local CSS/SVG — no remote image domains needed.
  async redirects() {
    return [
      {
        source: "/services/ecommerce-website",
        destination: "/services/full-stack-web-development",
        permanent: true,
      },
      {
        source: "/automations",
        destination: "/seo",
        permanent: true,
      },
      {
        source: "/loophole",
        destination: "/loophalt",
        permanent: true,
      },
      {
        source: "/loophole/privacy",
        destination: "/loophalt/privacy",
        permanent: true,
      },
      {
        source: "/loophole/terms",
        destination: "/loophalt/terms",
        permanent: true,
      },
    ];
  },
};
export default nextConfig;
