import path from "node:path";
import { fileURLToPath } from "node:url";

// The workspace root is the folder above web/, so Next finds the shared packages and one lockfile.
const workspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// The Docker image builds with EMBER_STANDALONE=1 to get a small self-contained server
// (docs/decisions/0016-docker-images.md). Local dev and Vercel builds are unaffected.
const standalone = process.env["EMBER_STANDALONE"] === "1";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  ...(standalone ? { output: "standalone", outputFileTracingRoot: workspaceRoot } : {}),
  // The workspace packages ship TypeScript source; Next compiles it.
  transpilePackages: ["@ember/ui", "@ember/api", "@ember/live"],
  turbopack: { root: workspaceRoot },
};

export default nextConfig;
