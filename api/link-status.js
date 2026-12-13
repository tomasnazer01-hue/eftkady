// Vercel serverless: بيقول سبب رفض الرابط الشخصي (من غير ما يرجّع أي بيانات شخصية) — لأغراض التشخيص بس.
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
module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  const id = String((req.query && req.query.id) || "").trim();
  if (!/^[A-Za-z0-9_-]{5,80}$/.test(id)) { res.statusCode = 400; res.end(JSON.stringify({ status: "bad_id" })); return; }
  if (!init()) { res.end(JSON.stringify({ status: "no_admin" })); return; }
  try {
    const db = admin.firestore();
    const snap = await db.doc("contacts/" + id).get();
    if (snap.exists) {
      const d = snap.data() || {};
      res.end(JSON.stringify({ status: d.directAccessEnabled ? (d.graduated ? "enabled_graduated" : "enabled") : (d.graduated ? "graduated" : "disabled") }));
      return;
    }
    let trashed = false;
    try {
      const t = await db.collection("trash").where("originalId", "==", id).limit(1).get();
      trashed = !t.empty;
    } catch (_) {}
    res.end(JSON.stringify({ status: trashed ? "trashed" : "not_found" }));
  } catch (e) {
    res.statusCode = 500; res.end(JSON.stringify({ status: "error", message: String((e && e.message) || e).slice(0, 120) }));
  }
};
