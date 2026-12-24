// GET /api/now: the server's clock, for a price that changes at one moment (lib/course.mjs). A phone's own clock may be wrong.
export default function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify({ now: Date.now() }));
}
