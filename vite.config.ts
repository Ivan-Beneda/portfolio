import { cpSync, readFileSync } from "node:fs";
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
          cpSync(root, resolve(options.dir), {
            recursive: true,
            filter: (file) => !same || resolve(file) !== winter,
          });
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
