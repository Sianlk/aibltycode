import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";

const dir = resolve(process.argv[2] ?? "dist-kids");
const html = await readFile(resolve(dir, "index.html"), "utf8");
const root = (await readdir(dir)).sort();
assert.deepEqual(root, ["assets", "index.html"], "Standalone build ships only Kids HTML and assets");
const assets = (await readdir(resolve(dir, "assets"))).sort();
assert.equal(assets.length, 2, "Unexpected standalone chunks");
assert.ok(assets.every(name => /^index-[\w-]+\.(?:js|css)$/.test(name)));
assert.ok(html.includes("connect-src 'none'"));
assert.doesNotMatch(html, /registerSW|manifest\.webmanifest|modulepreload/i);
for (const file of assets) assert.ok(html.includes("./assets/" + file));
const script = await readFile(resolve(dir, "assets", assets.find(name => name.endsWith(".js"))), "utf8");
assert.doesNotMatch(html, /<form\b|<iframe\b|<a\b|href=["']https?:/i);
assert.doesNotMatch(script, /https?:\/\//i);
assert.doesNotMatch(script, /(?:supabase|stripe|lovable)\.|navigator\.serviceWorker|localStorage|sessionStorage|XMLHttpRequest|\bfetch\s*\(/i);
console.log("Standalone Kids: two local assets, no adult-worker installer, service host or persistent storage calls.");
