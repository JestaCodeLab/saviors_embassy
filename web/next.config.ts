import type { NextConfig } from "next";

const wp = process.env.WORDPRESS_URL ? new URL(process.env.WORDPRESS_URL) : null;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Vercel's image resizing is a metered service; when it is not available it
    // answers 402 and every picture breaks. Serve files as they are unless enabled.
    unoptimized: process.env.IMAGE_OPTIMIZATION !== "true",
    remotePatterns: [
      { protocol: "https", hostname: "i.ytimg.com" }, // YouTube cover pictures
      { protocol: "https", hostname: "**.audiomack.com" }, // sermon covers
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
