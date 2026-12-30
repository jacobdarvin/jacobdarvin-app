import type { NextConfig } from "next";

// Needed at build time: without it every cover image would be refused.
const mediaUrl = process.env.R2_PUBLIC_URL;
if (!mediaUrl) {
  throw new Error("R2_PUBLIC_URL is not set");
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [new URL(`${mediaUrl.replace(/\/+$/, "")}/**`)],
  },
};

export default nextConfig;
