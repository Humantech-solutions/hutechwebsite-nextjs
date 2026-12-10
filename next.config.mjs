/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  images: {
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
    deviceSizes: [640, 828, 1080, 1200, 1536, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 512],
    minimumCacheTTL: 31536000,
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
  reactStrictMode: true,
  experimental: { serverActions: { bodySizeLimit: "50mb" } },
  async headers() {
    return [
      {
        source: "/assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/imports/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  trailingSlash: true,
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www.hutechsolutions.ai",
          },
        ],
        destination: "https://hutechsolutions.ai/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
