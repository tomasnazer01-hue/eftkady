// Vercel serverless: مانيفست تطبيق "شجرتي" لمخدوم بعينه — start_url فيه رابطه الشخصي،
// فالتطبيق بعد التنزيل يفتح على بياناته وشجرته على طول من غير إيميل ولا باسورد.
module.exports = (req, res) => {
  const id = String((req.query && req.query.id) || "").trim();
  if (!/^[A-Za-z0-9_-]{5,80}$/.test(id)) { res.statusCode = 400; res.setHeader("Content-Type", "text/plain; charset=utf-8"); res.end("bad id"); return; }
  const start = "/?memberDirect=" + id;
  const manifest = {
    id: start,
    name: "شجرتي",
    short_name: "شجرتي",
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
