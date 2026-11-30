import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  async rewrites() {
    const apiUrl = process.env.API_URL ?? "http://localhost:5000";

    return [
      // Next strips trailing slashes but Gin's collection route requires one;
      // without this the two redirect to each other forever.
      {
        source: "/api/urls",
        destination: `${apiUrl}/api/urls/`,
      },
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`,
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
