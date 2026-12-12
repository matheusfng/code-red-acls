import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import type { Plugin } from "vite";

function codeRedOffline(): Plugin {
  let out: string;
  return {
    name: "code-red-offline",
    apply: "build",
    configResolved(config) { out = path.resolve(config.root, config.build.outDir); },
    closeBundle() {
      const files = ["/", "/visual-refinement.css", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png",
        ...readdirSync(path.join(out, "assets"), { recursive: true, withFileTypes: true })
          .filter((item) => item.isFile())
          .map((item) => "/" + path.relative(out, path.join(item.parentPath, item.name)).split(path.sep).join("/"))
          .sort(),
      ];
      const tpl = readFileSync(path.join(out, "sw.js"), "utf8");
      const hash = createHash("sha256").update(tpl).update(JSON.stringify(files));
      for (const file of files) hash.update(readFileSync(path.join(out, file === "/" ? "index.html" : file.slice(1))));
      writeFileSync(path.join(out, "sw.js"), tpl.replace("__CODE_RED_BUILD__", hash.digest("hex").slice(0, 20))
        .replace("/* __CODE_RED_FILES__ */ []", JSON.stringify(files)));
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    codeRedOffline(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
}));
