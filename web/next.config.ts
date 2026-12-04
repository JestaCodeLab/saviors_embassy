import type { NextConfig } from "next";

const wp = process.env.WORDPRESS_URL ? new URL(process.env.WORDPRESS_URL) : null;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" }, // YouTube cover pictures
      ...(wp ? [{ protocol: wp.protocol.replace(":", "") as "http" | "https", hostname: wp.hostname }] : []),
    ],
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
