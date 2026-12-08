import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Veritabanı her istekte okunur; sayfalar dinamik render edilir.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  turbopack: {
    root: path.resolve("."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
