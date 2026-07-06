import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site (deploys to Vercel or any static host, no server runtime).
  output: "export",
  // Static export can't use the on-demand Image Optimizer; responsive image
  // variants are pre-generated at build time by scripts/build-images.mjs.
  images: { unoptimized: true },
  // Emit /se-01/ep-01/index.html so clean directory URLs work on any static host.
  trailingSlash: true,
};

export default nextConfig;
