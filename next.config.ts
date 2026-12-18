import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.jsdelivr.net",
        pathname: "/gh/devicons/**",
      },
    ],
  },
  async headers() {
    // 3D assets: reuse for a day without asking, then refresh in the background for a week
    return [
      {
        source: "/city/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/", destination: "/pt", permanent: false },
      { source: "/projects/:slug", destination: "/pt/projects/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
