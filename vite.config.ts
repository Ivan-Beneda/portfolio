import { cpSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { smaller, singles } from "./lib/editions.js";
import { mirrored } from "./lib/mirrored-captures.js";
import { gzipSync, gunzipSync } from "node:zlib";
import { resolve } from "node:path";
import vinext from "vinext";
import { defineConfig } from "vite";
import { readExecutionProfile } from "./scripts/execution-profile.mjs";
import { configureToolEnvironment } from "./scripts/tool-environment.mjs";
import { sites } from "./scripts/vite/sites-vite-plugin";

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === "seatbelt";
const managedLinux = readExecutionProfile() === "managed-linux";

export default defineConfig(async () => {
  configureToolEnvironment(process.cwd());

  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const { cloudflare } = await import("@cloudflare/vite-plugin");

  return {
    server: {
      host: managedLinux ? "0.0.0.0" : "127.0.0.1",
      ...(managedLinux ? { allowedHosts: ["terminal.local"] } : {}),
      strictPort: true,
      fs: {
        deny: [
          ".env",
          ".env.*",
          "*.{crt,pem}",
          "**/.git/**",
          "**/.sites-runtime/**",
        ],
      },
      watch: {
        ignored: ["**/.sites-runtime/**"],
        ...(isCodexSeatbeltSandbox
          ? { useFsEvents: false, usePolling: true }
          : {}),
      },
    },
    build: { copyPublicDir: false },
    plugins: [
      vinext(),
      {
        name: "portfolio-static-files",
        apply: "build",
        writeBundle(options: { dir?: string }) {
          if (this.environment.name !== "client" || !options.dir) return;
          const root = resolve("public");
          const winter = resolve(root, "play/snowline-47/engine.bin");
          const dam = resolve(root, "play/priehrada/engine.bin");
          // Keep the game exports self-contained in source. Both Godot players
          // can use the same bytes in production until their versions diverge.
          const same = readFileSync(winter).equals(readFileSync(dam));
          // GitHub has the high resolution files at the root and a compact copy
          // under editions. The Sites checkout has the smaller copy at the root.
          // Refuse to elide a movie without verifying its exact pinned edition.
          const archived = new Set<string>();
          for (const [url, [size, integrity]] of Object.entries(smaller)) {
            if (!/^\/[a-z0-9-]+\.mp4$/.test(url)) throw new Error("Invalid film path");
            const local = resolve(root, url.slice(1));
            const mirror = resolve(root, "editions", url.slice(1));
            const file = readFileSync(existsSync(mirror) ? mirror : local);
            if (file.length !== size || "sha256-" + createHash("sha256").update(file).digest("base64") !== integrity) {
              throw new Error("Check the registered smaller film " + url);
            }
            archived.add(local);
            archived.add(mirror);
          }
          // Single-edition walkthroughs are pinned to their original full file.
          for (const [url, [size, integrity]] of Object.entries(singles)) {
            if (!/^\/[a-z0-9-]+\.mp4$/.test(url) || Object.hasOwn(smaller, url)) {
              throw new Error("Invalid single-edition film " + url);
            }
            const local = resolve(root, url.slice(1));
            const file = readFileSync(local);
            if (file.length !== size || "sha256-" + createHash("sha256").update(file).digest("base64") !== integrity) {
              throw new Error("Check the registered recording " + url);
            }
            archived.add(local);
          }
          // A fixed set of secondary gallery views is also available on GitHub.
          // Keep the full set in source and reject a stale manifest at build time.
          for (const [url, [size, hash]] of Object.entries(mirrored)) {
            if (!/^\/screens\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/.test(url))
              throw new Error("Invalid gallery path");
            const local = resolve(root, url.slice(1));
            const file = readFileSync(local);
            if (file.length !== size || file.length > 1048576 ||
                createHash("sha256").update(file).digest("hex") !== hash)
              throw new Error("Check the registered gallery view " + url);
            archived.add(local);
          }
          cpSync(root, resolve(options.dir), {
            recursive: true,
            filter: (file) => (!same || resolve(file) !== winter) && !archived.has(resolve(file)),
          });
          // Only Meshledger's internal loader accepts either plain or gzipped
          // input. Do not change raw examples in source or any user downloads.
          const inspector = resolve(root, "play/meshledger");
          const loader = readFileSync(resolve(inspector, "payload.js"), "utf8");
          if (loader.includes("new DecompressionStream('gzip')")) {
            for (const asset of [
              "engine.wasm",
              "rook-game.glb", "rook-source.glb",
              "relay-game.glb", "relay-source.glb",
            ]) {
              const plain = readFileSync(resolve(inspector, asset));
              const compressed = gzipSync(plain, { level: 9 });
              if (compressed.length >= 0.9 * plain.length) continue;
              const output = resolve(options.dir, "play/meshledger", asset);
              writeFileSync(output, compressed);
              if (!gunzipSync(readFileSync(output)).equals(plain)) {
                throw new Error("Meshledger asset mismatch: " + asset);
              }
            }
          }
        },
      },
      sites({ portable: !managedLinux }),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        inspectorPort: false,
        config: {
          main: "./worker/index.ts",
          d1_databases: [{ binding: "DB", database_name: "local", database_id: "00000000-0000-4000-8000-000000000000" }],
          compatibility_flags: ["nodejs_compat"],
        },
      }),
    ],
  };
});
