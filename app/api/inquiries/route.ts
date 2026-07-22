import { env } from "cloudflare:workers";

const statuses = ["new", "contacted", "quoted", "won", "lost"];

function isAdmin(request: Request) {
  const email = request.headers.get("oai-authenticated-user-email")?.toLowerCase();
  const owner = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const local = process.env.NODE_ENV === "development" || process.env.LOCAL_ADMIN === "true";
  return local || (!!email && !!owner && email === owner);
}

async function ensureTable() {
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS inquiries (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, project TEXT NOT NULL, budget TEXT NOT NULL, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', notes TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS inquiries_status_idx ON inquiries (status)"),
  ]);
}

export async function GET(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Không có quyền truy cập." }, { status: 403 });
  await ensureTable();
  const result = await env.DB.prepare("SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 200").all();
  return Response.json({ inquiries: result.results });
}

export async function POST(request: Request) {
  await ensureTable();
  const payload = await request.json() as { name?: string; project?: string; budget?: string; message?: string };
  const name = payload.name?.trim().slice(0, 120) || "";
  const project = payload.project?.trim().slice(0, 120) || "";
  const budget = payload.budget?.trim().slice(0, 120) || "";
  const message = payload.message?.trim().slice(0, 3000) || "";
  if (!name || !project || !message) return Response.json({ error: "Vui lòng điền đủ thông tin." }, { status: 400 });
  const now = new Date().toISOString();
  const result = await env.DB.prepare("INSERT INTO inquiries (name, project, budget, message, status, notes, created_at, updated_at) VALUES (?, ?, ?, ?, 'new', '', ?, ?) RETURNING id").bind(name, project, budget, message, now, now).first();
  return Response.json({ ok: true, inquiry: result }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Không có quyền chỉnh sửa." }, { status: 403 });
  await ensureTable();
  const payload = await request.json() as { id?: number; status?: string; notes?: string };
  if (!payload.id || !payload.status || !statuses.includes(payload.status)) return Response.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  await env.DB.prepare("UPDATE inquiries SET status = ?, notes = ?, updated_at = ? WHERE id = ?").bind(payload.status, (payload.notes || "").slice(0, 3000), new Date().toISOString(), payload.id).run();
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Không có quyền xóa." }, { status: 403 });
  await ensureTable();
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return Response.json({ error: "Thiếu ID." }, { status: 400 });
  await env.DB.prepare("DELETE FROM inquiries WHERE id = ?").bind(id).run();
  return Response.json({ ok: true });
}
