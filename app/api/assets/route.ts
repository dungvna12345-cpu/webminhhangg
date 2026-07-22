import { env } from "cloudflare:workers";

function isAdmin(request: Request) {
  const email = request.headers.get("oai-authenticated-user-email")?.toLowerCase();
  const owner = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const local = process.env.NODE_ENV === "development" || process.env.LOCAL_ADMIN === "true";
  return local || (!!email && !!owner && email === owner);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.get("list") === "1") {
    if (!isAdmin(request)) return Response.json({ error: "Không có quyền truy cập." }, { status: 403 });
    const result = await env.ASSETS.list({ prefix: "artworks/", limit: 200 });
    return Response.json({ assets: result.objects.map(object => ({ key: object.key, size: object.size, uploaded: object.uploaded, url: `/api/assets?key=${encodeURIComponent(object.key)}` })) });
  }
  const key = url.searchParams.get("key");
  if (!key) return new Response("Missing key", { status: 400 });
  const object = await env.ASSETS.get(key);
  if (!object) return new Response("Not found", { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=31536000, immutable");
  return new Response(object.body, { headers });
}

export async function DELETE(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Không có quyền xóa ảnh." }, { status: 403 });
  const key = new URL(request.url).searchParams.get("key");
  if (!key?.startsWith("artworks/")) return Response.json({ error: "Đường dẫn không hợp lệ." }, { status: 400 });
  await env.ASSETS.delete(key);
  return Response.json({ ok: true });
}

export async function POST(request: Request) {
  if (!isAdmin(request)) return Response.json({ error: "Không có quyền tải ảnh." }, { status: 403 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Chưa chọn ảnh." }, { status: 400 });
  if (!file.type.startsWith("image/")) return Response.json({ error: "Chỉ chấp nhận tệp ảnh." }, { status: 400 });
  if (file.size > 8 * 1024 * 1024) return Response.json({ error: "Ảnh tối đa 8MB." }, { status: 400 });
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-|-$/g, "");
  const key = `artworks/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeName}`;
  await env.ASSETS.put(key, file.stream(), { httpMetadata: { contentType: file.type } });
  return Response.json({ key, url: `/api/assets?key=${encodeURIComponent(key)}` }, { status: 201 });
}
