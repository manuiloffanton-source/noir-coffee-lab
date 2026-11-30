import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";
const basePath = isGitHubPages
  ? process.env.NEXT_PUBLIC_BASE_PATH || "/noir-coffee-lab"
  : "";

const nextConfig: NextConfig = {
  // trailingSlash гарантирует корректную работу прямых ссылок и F5 на GitHub Pages
  trailingSlash: true,
  ...(isGitHubPages
    ? {
        output: "export",
        basePath,
        assetPrefix: basePath,
      }
    : {}),
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
};

export default nextConfig;
