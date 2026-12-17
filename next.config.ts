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
  async redirects() {
    return [
      { source: "/", destination: "/pt", permanent: false },
      { source: "/projects/:slug", destination: "/pt/projects/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
