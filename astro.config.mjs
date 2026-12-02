import { defineConfig, passthroughImageService } from "astro/config";
import vercel from "@astrojs/vercel";
import keystatic from "@keystatic/astro";
import react from "@astrojs/react";

// Keep hosted CMS routes out of the build until GitHub access has been verified.
const hostedCmsEnabled = false;

const localDevelopment = process.argv[2] === "dev" && process.env.VERCEL !== "1";
const previewDeployment = process.env.VERCEL_ENV === "preview";
const productionDeployment = process.env.VERCEL_ENV === "production";
const githubMode = process.env.KEYSTATIC_MODE === "github";
const publicGithubMode = process.env.PUBLIC_KEYSTATIC_MODE === "github";

if (hostedCmsEnabled && !previewDeployment && (githubMode !== publicGithubMode || (productionDeployment && !githubMode))) {
  throw new Error("Voor Keystatic moeten KEYSTATIC_MODE en PUBLIC_KEYSTATIC_MODE beide op github staan op productie.");
}

const githubCms = hostedCmsEnabled && githubMode && publicGithubMode && !previewDeployment;
if (githubCms && ![
  process.env.KEYSTATIC_GITHUB_CLIENT_ID,
  process.env.KEYSTATIC_GITHUB_CLIENT_SECRET,
  process.env.KEYSTATIC_SECRET,
].every(Boolean)) {
  throw new Error("De serverinstellingen voor Keystatic GitHub ontbreken.");
}

export default defineConfig({
  site: "https://designbysanne.nl",
  output: localDevelopment ? "server" : "static",
  build: { inlineStylesheets: "never" },
  vite: { build: { assetsInlineLimit: 0 } },
  image: {
    service: passthroughImageService(),
    endpoint: { entrypoint: "./src/disabled-image-endpoint.ts" },
  },
  adapter: githubCms ? vercel() : undefined,
  integrations: githubCms || localDevelopment ? [react(), keystatic()] : [],
});
