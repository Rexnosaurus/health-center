import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  devIndicators: false,
  allowedDevOrigins: ["192.168.18.18"],
  async redirects() {
    return [{ source: "/", destination: "/login", permanent: false }];
  },
  experimental: {
    globalNotFound: true,
  },

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "zpsuhnoryxwcdmjgdwwh.supabase.co" },
    ],
  },
};



export default nextConfig;