import { access, readdir, readFile } from "node:fs/promises";

const repo = new URL("../", import.meta.url);
const migrations = await readdir(new URL("supabase/migrations/", repo));
const sql = migrations.filter(name => /^\d{14}_.+\.sql$/.test(name));
const functions = ["ai-bot-playground", "ai-content-assistant", "ai-tutor-chat", "check-subscription", "create-checkout", "customer-portal", "delete-account", "validate-code"];
if (sql.length < 36 || new Set(sql.map(name => name.slice(0, 14))).size !== sql.length) {
  throw new Error("Missing migrations or duplicate migration versions.");
}
for (const name of functions) await access(new URL(`supabase/functions/${name}/index.ts`, repo));
const cli = await readFile(new URL("supabase/config.toml", repo), "utf8");
if (!/^project_id\s*=\s*"aiblty-owned"$/m.test(cli)) throw new Error("CLI source must not point at the old hosted project.");
console.log(`Found ${sql.length} database migrations and ${functions.length} Edge Function entry points.`);
if (!process.argv.includes("--live-readonly")) {
  console.log("Source check only. No runtime or production data was tested.");
  process.exit(0);
}
await import("./check-release-runtime.mjs");
const origin = new URL(process.env.VITE_SUPABASE_URL).origin;
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY.trim();
const auth = await fetch(new URL("/auth/v1/settings", origin), {
  headers: { apikey: key },
  redirect: "error",
  signal: AbortSignal.timeout(8000),
});
if (!auth.ok || !(auth.headers.get("content-type") || "").includes("application/json")) {
  throw new Error(`Auth settings not available from the approved backend (HTTP ${auth.status}).`);
}
const settings = await auth.json();
if (!settings || typeof settings.external !== "object") throw new Error("Unexpected Auth settings response.");
console.log("Auth settings respond at the approved origin.");
const response = await fetch(new URL("/rest/v1/profiles?select=id&limit=0", origin), {
  headers: { apikey: key, accept: "application/json" },
  redirect: "error",
  signal: AbortSignal.timeout(8000),
});
if (![200, 401, 403].includes(response.status)) throw new Error(`REST health check returned HTTP ${response.status}.`);
if (response.ok) {
  const payload = await response.json();
  if (!Array.isArray(payload) || payload.length) throw new Error("Zero-row readiness request returned unexpected content.");
}
console.log("REST responds. This does not demonstrate authenticated RLS, storage, functions, billing, or restore parity.");
