import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/kanji/**": [
      "./src/data/kanjivg/strokes.json.gz",
      "./src/data/kanji-reference/catalog.json.gz",
    ],
  },
};

export default nextConfig;
