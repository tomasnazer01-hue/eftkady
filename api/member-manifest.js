// Vercel serverless: مانيفست تطبيق "شجرتي" لمخدوم بعينه — start_url فيه رابطه الشخصي،
// فالتطبيق بعد التنزيل يفتح على بياناته وشجرته على طول من غير إيميل ولا باسورد.
const admin = require("firebase-admin");
function init() {
  if (admin.apps.length) return true;
  let raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw || !raw.trim()) return false;
  raw = raw.trim();
  if ((raw[0] === '"' && raw[raw.length - 1] === '"') || (raw[0] === "'" && raw[raw.length - 1] === "'")) raw = raw.slice(1, -1);
  let cred = null;
  try { cred = JSON.parse(raw); } catch (_) {}
  if (!cred) { try { cred = JSON.parse(Buffer.from(raw, "base64").toString("utf8")); } catch (_) {} }
  if (typeof cred === "string") { try { cred = JSON.parse(cred); } catch (_) { return false; } }
  if (!cred || !cred.private_key || !cred.client_email) return false;
  cred.private_key = String(cred.private_key).replace(/\\n/g, "\n");
  try { admin.initializeApp({ credential: admin.credential.cert(cred) }); } catch (_) { return false; }
  return true;
}
// اسم المخدوم الأول بس (من رابطه الشخصي) — لو مقدرناش نجيبه بنرجع لـ "شجرتي"
async function firstNameOf(id, fallback) {
  try {
    if (init()) {
      const snap = await admin.firestore().doc("contacts/" + id).get();
      if (snap.exists) { const n = String(snap.data().name || "").trim().split(/\s+/)[0]; if (n) return n.slice(0, 20); }
    }
  } catch (e) { console.error("name lookup failed", e && e.message); }
  const n = String(fallback || "").trim().split(/\s+/)[0];
  return n ? n.slice(0, 20) : "";
}
module.exports = async (req, res) => {
  const id = String((req.query && req.query.id) || "").trim();
  if (!/^[A-Za-z0-9_-]{5,80}$/.test(id)) { res.statusCode = 400; res.setHeader("Content-Type", "text/plain; charset=utf-8"); res.end("bad id"); return; }
  const start = "/?memberDirect=" + id;
  const first = await firstNameOf(id, req.query && req.query.n);
  const title = first ? "شجرة " + first : "شجرتي";
  const manifest = {
    id: start,
    name: title,
    short_name: title,
    description: "شجرتي — صلاتك وحضورك وثمارك",
    start_url: start,
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    dir: "rtl",
    lang: "ar",
    background_color: "#FAF7F0",
    theme_color: "#1B2A4A",
    icons: [
      { src: "/cross-192.png?v=2", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/cross-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/cross-maskable-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" }
    ]
  };
  res.statusCode = 200;
  res.setHeader("Content-Type", "application/manifest+json; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300");
  res.end(JSON.stringify(manifest));
};
