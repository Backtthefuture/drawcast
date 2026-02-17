/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@excalidraw/excalidraw"],
  webpack: (config, { isServer }) => {
    // Required for @excalidraw/excalidraw (avoids canvas module error in server build)
    if (isServer) {
      config.resolve.alias.canvas = false;
    }
    return config;
  },
  images: {
    unoptimized: true,
  },
  // Headers for SharedArrayBuffer support (needed by FFmpeg WASM)
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "credentialless" },
        ],
      },
    ];
  },
};

export default nextConfig;
