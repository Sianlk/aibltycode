const names = ["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY", "AIBLTY_EXPECTED_BACKEND_ORIGIN"];
const missing = names.filter(name => !process.env[name]?.trim());
if (missing.length) throw new Error("Missing release configuration: " + missing.join(", "));
const actual = new URL(process.env.VITE_SUPABASE_URL);
const expected = new URL(process.env.AIBLTY_EXPECTED_BACKEND_ORIGIN);
if (actual.protocol !== "https:" || expected.protocol !== "https:" || actual.origin !== expected.origin) {
  throw new Error("Release backend must match the approved HTTPS origin.");
}
if (actual.username || actual.password || actual.pathname !== "/" || actual.search || actual.hash) {
  throw new Error("Release backend must be a bare origin, without path or credentials.");
}
if (/(?:lovable\.(?:app|dev)|^(?:lzeebofvztpwfzfrxthl|yikj)[^.]*\.supabase\.co$)/i.test(actual.hostname)) {
  throw new Error("Release backend must not use a legacy project or preview host.");
}
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY.trim();
if (!key.startsWith("sb_publishable_")) {
  let role;
  try { role = JSON.parse(Buffer.from(key.split(".")[1] ?? "", "base64url").toString()).role; } catch { /* treat as invalid */ }
  if (role !== "anon") throw new Error("Only a public publishable or anon key is allowed in the app build.");
}
console.log("Release inputs match the approved HTTPS backend. End-to-end checks are still required.");
