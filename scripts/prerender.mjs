// Writes the privacy policy into dist/privacy.html as real HTML. Google's
// branding check reads the page without running JavaScript, and would
// otherwise find it empty. firebase.json serves this file at /privacy.

import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";

const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: "custom", logLevel: "error" });
const { render } = await vite.ssrLoadModule("/src/prerender.tsx");
const page = render("/privacy");
if (!page.includes("Privacy policy</h1>")) throw new Error("The privacy page didn't render");

const shell = await readFile("dist/index.html", "utf8");
const html = shell
  .replace(/<title>.*?<\/title>/, "<title>Privacy policy | MigraPlan</title>")
  .replace(/\s*<noscript>[\s\S]*?<\/noscript>/, "")
  .replace('<div id="root"></div>', () => `<div id="root">${page}</div>`);
if (!html.includes(page)) throw new Error("Couldn't find the root element in dist/index.html");
await writeFile("dist/privacy.html", html);
console.log("Wrote dist/privacy.html");

// Firebase keeps connections open, so end the process explicitly.
await vite.close();
process.exit(0);
