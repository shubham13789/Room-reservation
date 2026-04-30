import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  reactCompiler: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "https://rr.test.deploy.nl/v1/:path*",
      },
    ];
  },
};

export default nextConfig;
