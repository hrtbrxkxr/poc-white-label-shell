import type { NextConfig } from "next";
import { NextFederationPlugin } from "@module-federation/nextjs-mf";

/**
 * Module remote URLs are injected at build/runtime via env vars.
 * This lets us deploy the shell once and point it at any module version
 * without rebuilding.
 *
 * Pattern: NEXT_PUBLIC_REMOTE_<MODULE_ID_UPPERCASE>_URL
 * Example: NEXT_PUBLIC_REMOTE_MODULE_A_URL=https://module-a.example.com
 */
function getRemoteUrl(moduleId: string, devPort: number): string {
  const envKey = `NEXT_PUBLIC_REMOTE_${moduleId.toUpperCase().replace(/-/g, "_")}_URL`;
  return (
    process.env[envKey] ??
    `http://localhost:${devPort}`
  );
}

const remotes = {
  module_a: `module_a@${getRemoteUrl("module_a", 3001)}/_next/static/chunks/remoteEntry.js`,
  module_b: `module_b@${getRemoteUrl("module_b", 3002)}/_next/static/chunks/remoteEntry.js`,
  module_c: `module_c@${getRemoteUrl("module_c", 3003)}/_next/static/chunks/remoteEntry.js`,
};

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ["@platform/shared-ui"],
  },
  webpack(config, { isServer }) {
    config.plugins.push(
      new NextFederationPlugin({
        name: "shell",
        remotes,
        filename: "static/chunks/remoteEntry.js",
        exposes: {},
        shared: {
          react: {
            singleton: true,
            requiredVersion: "^18.3.1",
            eager: !isServer,
          },
          "react-dom": {
            singleton: true,
            requiredVersion: "^18.3.1",
            eager: !isServer,
          },
          "@tanstack/react-query": {
            singleton: true,
            requiredVersion: "^5.0.0",
          },
        },
        extraOptions: {
          exposePages: false,
          enableImageLoaderFix: true,
          enableUrlLoaderFix: true,
          skipSharingNextInternals: false,
          automaticPageStitching: false,
        },
      })
    );
    return config;
  },
};

export default nextConfig;
