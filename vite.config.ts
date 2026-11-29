import { defineConfig, type Plugin } from "vitest/config";
import react from "@vitejs/plugin-react";

// Strict CSP for production builds only (Vite dev needs inline scripts for HMR).
// GitHub Pages cannot send headers, so the policy is a <meta> tag.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval' https://static.cloudflareinsights.com",
  "connect-src 'self' https://login.microsoftonline.com https://graph.microsoft.com https://cloudflareinsights.com",
  "frame-src https://login.microsoftonline.com",
  "img-src 'self' data: blob:",
  "media-src 'self' blob: mediastream:",
  "style-src 'self'",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://login.microsoftonline.com",
].join("; ");

// Cloudflare Web Analytics: counts page visits only, no cookies. Added only when GitHub Actions builds
// Simsen/AutopilotQR itself, so local builds, tests and forks never report.
const CF_BEACON =
  process.env.GITHUB_REPOSITORY === "Simsen/AutopilotQR"
    ? `<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "beb99d021f124bf2a6f4ddf1f3528f18"}'></script>`
    : "";

const csp = (): Plugin => ({
  name: "csp-meta",
  apply: "build",
  transformIndexHtml: (html) =>
    html
      .replace("<!--CSP-->", `<meta http-equiv="Content-Security-Policy" content="${CSP}" />`)
      .replace("</body>", `${CF_BEACON}</body>`),
});

export default defineConfig({
  plugins: [react(), csp()],
  // "/" for a custom domain; "/<repo>/" for https://<user>.github.io/<repo>/ (set by the deploy workflow).
  base: process.env.VITE_BASE_PATH || "/",
  build: { target: "es2022", sourcemap: false },
  test: { environment: "node" },
});
