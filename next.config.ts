import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Allow opening the dev server from the LAN address as well as localhost;
  // without this Next 16 blocks dev scripts cross-origin and pages never
  // hydrate (buttons/chat silently do nothing).
  allowedDevOrigins: ["192.168.4.25"],
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
