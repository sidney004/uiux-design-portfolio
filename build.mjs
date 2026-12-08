// Build script: bundles the React app with esbuild into ./dist (static site).
//   node build.mjs           -> production build
//   node build.mjs --serve   -> local dev server on http://localhost:8000
import * as esbuild from "esbuild";
import { cpSync, mkdirSync, rmSync } from "node:fs";

const serve = process.argv.includes("--serve");
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
cpSync("public", "dist", { recursive: true });

const options = {
  entryPoints: ["src/main.jsx"],
  bundle: true,
  outdir: "dist/assets",
  entryNames: "app",
  minify: !serve,
  sourcemap: serve,
  jsx: "automatic",
  loader: { ".js": "jsx" },
  target: ["es2020"],
  define: { "process.env.NODE_ENV": serve ? '"development"' : '"production"' },
  // Allows building with a shared node_modules (e.g. NODE_PATH) as well as a local one.
  nodePaths: process.env.NODE_PATH ? process.env.NODE_PATH.split(":") : [],
  logLevel: "info",
};

if (serve) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  const { port } = await ctx.serve({ servedir: "dist", port: 8000 });
  console.log(`Serving on http://localhost:${port}`);
} else {
  await esbuild.build(options);
}
