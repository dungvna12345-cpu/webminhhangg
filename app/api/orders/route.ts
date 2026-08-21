import { env } from "cloudflare:workers";

const statuses = ["new", "confirmed", "shipped", "completed", "cancelled"];

function isAdmin(request: Request) {
  const email = request.headers.get("oai-authenticated-user-email")?.toLowerCase();
  const owner = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const local = process.env.NODE_ENV === "development" || process.env.LOCAL_ADMIN === "true";
  return local || (!!email && !!owner && email === owner);
}

async function ensureTable() {
  await env.DB.batch([
    env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT NOT NULL,
        customer_contact TEXT NOT NULL,
        total_price INTEGER NOT NULL,
        items TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'new',
        notes TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status)"),
  ]);
}

export async function GET(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Không có quyền truy cập." }, { status: 403 });
  await ensureTable();
  const result = await env.DB.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 200").all();
  return Response.json({ orders: result.results });
}

export async function POST(request: Request) {
  await ensureTable();
  try {
    const payload = await request.json() as { customerName?: string; customerContact?: string; totalPrice?: number; items?: unknown };
    const customerName = payload.customerName?.trim().slice(0, 120) || "";
    const customerContact = payload.customerContact?.trim().slice(0, 120) || "";
    const totalPrice = Number(payload.totalPrice) || 0;
    const items = typeof payload.items === "string" ? payload.items : JSON.stringify(payload.items || []);

    if (!customerName || !customerContact || !items) {
      return Response.json({ error: "Vui lòng điền đủ thông tin liên hệ." }, { status: 400 });
    }

    const now = new Date().toISOString();
    const result = await env.DB.prepare(`
      INSERT INTO orders (customer_name, customer_contact, total_price, items, status, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, 'new', '', ?, ?)
      RETURNING id
    `).bind(customerName, customerContact, totalPrice, items, now, now).first<{ id: number }>();

    return Response.json({ ok: true, orderId: result?.id }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Không thể tạo đơn hàng." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Không có quyền chỉnh sửa." }, { status: 403 });
  await ensureTable();
  try {
    const payload = await request.json() as { id?: number; status?: string; notes?: string };
    if (!payload.id || !payload.status || !statuses.includes(payload.status)) {
      return Response.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }
    await env.DB.prepare("UPDATE orders SET status = ?, notes = ?, updated_at = ? WHERE id = ?")
      .bind(payload.status, (payload.notes || "").slice(0, 3000), new Date().toISOString(), payload.id)
      .run();
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Lỗi cập nhật." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Không có quyền xóa đơn hàng." }, { status: 403 });
  await ensureTable();
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return Response.json({ error: "Thiếu ID đơn hàng." }, { status: 400 });
  await env.DB.prepare("DELETE FROM orders WHERE id = ?").bind(id).run();
  return Response.json({ ok: true });
}
