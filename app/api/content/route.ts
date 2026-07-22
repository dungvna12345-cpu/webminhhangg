import { env } from "cloudflare:workers";
import { defaultData, normalizeSiteData, type SiteData } from "../../content-data";

async function ensureTable() {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS content (id INTEGER PRIMARY KEY, payload TEXT NOT NULL, updated_at TEXT NOT NULL)").run();
}

export async function GET() {
  try {
    await ensureTable();
    const row = await env.DB.prepare("SELECT payload FROM content WHERE id = ?").bind(1).first<{ payload: string }>();
    return Response.json({ data: normalizeSiteData(row ? JSON.parse(row.payload) : defaultData) });
  } catch {
    return Response.json({ data: defaultData });
  }
}

export async function PUT(request: Request) {
  const email = request.headers.get("oai-authenticated-user-email");
  const ownerEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const localAdmin = process.env.NODE_ENV === "development" || process.env.LOCAL_ADMIN === "true";
  if (!localAdmin && (!email || !ownerEmail || email.toLowerCase() !== ownerEmail)) return Response.json({ error: "Bạn không có quyền chỉnh sửa." }, { status: 403 });
  try {
    const data = await request.json() as SiteData;
    if (!data.designerName?.trim() || !Array.isArray(data.artworks)) return Response.json({ error: "Dữ liệu chưa hợp lệ." }, { status: 400 });
    await ensureTable();
    await env.DB.prepare("INSERT INTO content (id, payload, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at").bind(1, JSON.stringify(data), new Date().toISOString()).run();
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Không thể lưu dữ liệu." }, { status: 500 });
  }
}
