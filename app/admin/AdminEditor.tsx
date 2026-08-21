"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { defaultData, normalizeSiteData, type Artwork, type SiteData } from "../content-data";
import TranslationPanels from "./TranslationPanels";

const palettes = ["rain", "sun", "night", "flow", "city", "soft"];
type Tab = "dashboard" | "leads" | "orders" | "artworks" | "media" | "brand" | "content" | "system";
type Inquiry = { id: number; name: string; project: string; budget: string; message: string; status: string; notes: string; created_at: string; updated_at: string };
type Order = { id: number; customer_name: string; customer_contact: string; total_price: number; items: string; status: string; notes: string; created_at: string; updated_at: string };
type MediaAsset = { key: string; size: number; uploaded: string; url: string };

function ArtVisual({ art }: { art: Artwork }) {
  if (art.imageUrl) return <img className="art-upload" src={art.imageUrl} alt={art.title} />;
  return (
    <div className={`artwork artwork-${art.palette}`}>
      <span className="art-index">MH/{String(art.id).slice(-2)}</span>
      <i /><b /><em />
      <strong>{art.palette === "night" ? "NIGHT\nBLOOM" : art.palette === "city" ? "05:42" : ""}</strong>
    </div>
  );
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function money(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value) + "đ";
}

function dateLabel(value: string) {
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export default function AdminEditor({ userName, signOut }: { userName: string; signOut: string }) {
  const [data, setData] = useState<SiteData>(defaultData);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [status, setStatus] = useState("Đang đồng bộ...");
  const [leads, setLeads] = useState<Inquiry[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [uploading, setUploading] = useState<number | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [artSearch, setArtSearch] = useState("");
  const [leadSearch, setLeadSearch] = useState("");
  const [leadFilter, setLeadFilter] = useState("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderFilter, setOrderFilter] = useState("all");
  const [activityLog, setActivityLog] = useState<Array<{time: string; action: string; detail: string}>>([
    { time: new Date().toISOString(), action: "login", detail: `${userName} đăng nhập vào CMS` }
  ]);

  const logAction = (action: string, detail: string) => {
    setActivityLog(v => [{ time: new Date().toISOString(), action, detail }, ...v].slice(0, 30));
  };

  const importRef = useRef<HTMLInputElement>(null);
  const mediaUploadRef = useRef<HTMLInputElement>(null);

  const loadLeads = () => fetch("/api/inquiries").then(r => r.json()).then(v => setLeads(v.inquiries || [])).catch(() => {});
  const loadOrders = () => fetch("/api/orders").then(r => r.json()).then(v => setOrders(v.orders || [])).catch(() => {});
  const loadMedia = () => fetch("/api/assets?list=1").then(r => r.json()).then(v => setMedia(v.assets || [])).catch(() => {});

  useEffect(() => {
    fetch("/api/content")
      .then(r => r.json())
      .then(v => {
        if (v.data) setData(normalizeSiteData(v.data));
        setStatus("Đã đồng bộ");
      })
      .catch(() => setStatus("Đang dùng dữ liệu mẫu"));
    loadLeads();
    loadOrders();
    loadMedia();
  }, []);

  const setSite = <K extends keyof SiteData>(key: K, value: SiteData[K]) => setData(d => ({ ...d, [key]: value }));
  const updateArt = <K extends keyof Artwork>(id: number, key: K, value: Artwork[K]) =>
    setData(d => ({ ...d, artworks: d.artworks.map(a => (a.id === id ? { ...a, [key]: value } : a)) }));

  const save = async () => {
    setStatus("Đang lưu...");
    const r = await fetch("/api/content", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await r.json().catch(() => ({}));
    setStatus(r.ok ? "Đã xuất bản thay đổi ✓" : result.error || "Không thể lưu");
    logAction("save", "Xuất bản tất cả thay đổi nội dung");
  };

  // Export orders to CSV
  const exportOrdersCSV = () => {
    const rows = [
      ["Mã đơn", "Tên khách", "Liên hệ", "Tổng giá", "Sản phẩm", "Trạng thái", "Ghi chú", "Ngày đặt"].join(","),
      ...orders.map(o => {
        let itemsSummary = "";
        try {
          const items = JSON.parse(o.items) as Array<{title: string; size: string; frame: string; quantity: number}>;
          itemsSummary = items.map(i => `${i.title} ${i.size} x${i.quantity}`).join(" | ");
        } catch { itemsSummary = o.items; }
        return [
          `MH-${String(o.id).padStart(4, "0")}`,
          `"${o.customer_name}"`,
          `"${o.customer_contact}"`,
          o.total_price,
          `"${itemsSummary}"`,
          o.status,
          `"${(o.notes || "").replace(/"/g, "'")}"`,
          o.created_at
        ].join(",");
      })
    ].join("\n");
    const BOM = "\uFEFF";
    const blob = new Blob([BOM + rows], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `minhhang-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    logAction("export", `Xuất CSV ${orders.length} đơn hàng`);
  };

  const blankArt = (): Artwork => ({
    id: Date.now(),
    title: "Tác phẩm mới",
    titleEn: "New artwork",
    category: "Abstract",
    categoryEn: "Abstract",
    year: "2026",
    price: "0đ",
    numericPrice: 0,
    description: "Viết câu chuyện tác phẩm tại đây.",
    descriptionEn: "Write the artwork story here.",
    palette: palettes[data.artworks.length % palettes.length],
    sizes: ["A3", "A2"],
    frames: ["Không khung"],
    edition: "Open edition",
    inStock: true,
    published: true,
  });

  const addArt = () => {
    setSite("artworks", [...data.artworks, blankArt()]);
    setTab("artworks");
    setStatus("Có thay đổi chưa lưu");
  };

  const duplicate = (art: Artwork) => setSite("artworks", [...data.artworks, { ...art, id: Date.now(), title: `${art.title} — Copy`, featured: false }]);
  const removeArt = (id: number) => {
    if (confirm("Xóa tác phẩm này?")) setSite("artworks", data.artworks.filter(a => a.id !== id));
  };
  const moveArt = (index: number, delta: number) => {
    const next = [...data.artworks],
      target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setSite("artworks", next);
  };

  const bulk = (action: "publish" | "hide" | "stock" | "delete") => {
    if (action === "delete" && !confirm(`Xóa ${selected.length} tác phẩm đã chọn?`)) return;
    setSite(
      "artworks",
      action === "delete"
        ? data.artworks.filter(a => !selected.includes(a.id))
        : data.artworks.map(a => (selected.includes(a.id) ? { ...a, ...(action === "publish" ? { published: true } : action === "hide" ? { published: false } : { inStock: true }) } : a))
    );
    setSelected([]);
  };

  const upload = async (id: number, file?: File) => {
    if (!file) return;
    setUploading(id);
    setStatus("Đang tải ảnh...");
    const form = new FormData();
    form.append("file", file);
    const r = await fetch("/api/assets", { method: "POST", body: form });
    const result = await r.json();
    if (r.ok) {
      updateArt(id, "imageUrl", result.url);
      setStatus("Ảnh đã tải · nhớ bấm Lưu");
      loadMedia();
    } else setStatus(result.error || "Tải ảnh thất bại");
    setUploading(null);
  };

  const uploadMedia = async (file?: File) => {
    if (!file) return;
    setStatus("Đang tải vào thư viện...");
    const form = new FormData();
    form.append("file", file);
    const r = await fetch("/api/assets", { method: "POST", body: form });
    setStatus(r.ok ? "Đã thêm vào thư viện ✓" : "Tải ảnh thất bại");
    loadMedia();
  };

  const deleteMedia = async (asset: MediaAsset) => {
    if (!confirm("Xóa vĩnh viễn ảnh này khỏi thư viện?")) return;
    await fetch(`/api/assets?key=${encodeURIComponent(asset.key)}`, { method: "DELETE" });
    setMedia(v => v.filter(x => x.key !== asset.key));
  };

  // Inquiry update
  const updateLead = async (lead: Inquiry, patch: Partial<Inquiry>) => {
    const next = { ...lead, ...patch };
    setLeads(v => v.map(x => (x.id === lead.id ? next : x)));
    await fetch("/api/inquiries", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: lead.id, status: next.status, notes: next.notes }),
    });
  };

  const deleteLead = async (id: number) => {
    if (!confirm("Xóa khách hàng này?")) return;
    await fetch(`/api/inquiries?id=${id}`, { method: "DELETE" });
    setLeads(v => v.filter(x => x.id !== id));
  };

  // Order updates
  const updateOrder = async (order: Order, patch: Partial<Order>) => {
    const next = { ...order, ...patch };
    setOrders(v => v.map(x => (x.id === order.id ? next : x)));
    await fetch("/api/orders", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: order.id, status: next.status, notes: next.notes }),
    });
  };

  const deleteOrder = async (id: number) => {
    if (!confirm("Xóa đơn hàng này?")) return;
    await fetch(`/api/orders?id=${id}`, { method: "DELETE" });
    setOrders(v => v.filter(x => x.id !== id));
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `minhhang-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = async (file?: File) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      setData(normalizeSiteData(parsed));
      setStatus("Đã nhập backup · bấm Lưu để xuất bản");
    } catch {
      setStatus("File backup không hợp lệ");
    }
  };

  // Filters & Analytics calculations
  const visibleArts = useMemo(() => data.artworks.filter(a => `${a.title} ${a.category}`.toLowerCase().includes(artSearch.toLowerCase())), [data.artworks, artSearch]);
  const visibleLeads = useMemo(
    () => leads.filter(l => (leadFilter === "all" || l.status === leadFilter) && `${l.name} ${l.project} ${l.message}`.toLowerCase().includes(leadSearch.toLowerCase())),
    [leads, leadFilter, leadSearch]
  );
  const visibleOrders = useMemo(
    () => orders.filter(o => (orderFilter === "all" || o.status === orderFilter) && `${o.customer_name} ${o.customer_contact} ${o.items}`.toLowerCase().includes(orderSearch.toLowerCase())),
    [orders, orderFilter, orderSearch]
  );

  // SVG stats dynamic calculation
  const wonOrders = orders.filter(o => o.status === "completed" || o.status === "confirmed");
  const totalRevenue = wonOrders.reduce((sum, o) => sum + o.total_price, 0);

  // Best selling artwork
  const bestSellingArtwork = useMemo(() => {
    const counts: Record<string, number> = {};
    orders.forEach(o => {
      try {
        const items = JSON.parse(o.items) as Array<{ title: string; quantity: number }>;
        items.forEach(item => {
          counts[item.title] = (counts[item.title] || 0) + item.quantity;
        });
      } catch {}
    });
    let best = "N/A";
    let max = 0;
    Object.entries(counts).forEach(([title, qty]) => {
      if (qty > max) {
        best = title;
        max = qty;
      }
    });
    return max > 0 ? `${best} (${max} bản)` : "Chưa có dữ liệu";
  }, [orders]);

  // Last 10 days order graph computation
  const chartData = useMemo(() => {
    return Array.from({ length: 10 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (9 - i));
      const dateStr = d.toISOString().slice(0, 10);
      const count = orders.filter(o => o.created_at.startsWith(dateStr)).length;
      return { label: dateStr.slice(5), count };
    });
  }, [orders]);

  const maxChartCount = Math.max(...chartData.map(d => d.count), 1);

  // Low stock / sold-out alerts
  const lowStockArts = data.artworks.filter(a => a.published && !a.inStock);
  const conversionRate = leads.length > 0 ? Math.round((wonOrders.length / (leads.length + orders.length)) * 100) : 0;

  // Avg order value
  const avgOrderValue = wonOrders.length > 0 ? Math.round(totalRevenue / wonOrders.length) : 0;

  const nav: { id: Tab; label: string; number: string; badge?: number }[] = [
    { id: "dashboard", label: "Tổng quan", number: "01" },
    { id: "orders", label: "Đơn hàng", number: "02", badge: orders.filter(o => o.status === "new").length },
    { id: "leads", label: "Khách hàng", number: "03", badge: leads.filter(l => l.status === "new").length },
    { id: "artworks", label: "Tác phẩm", number: "04" },
    { id: "media", label: "Thư viện ảnh", number: "05" },
    { id: "brand", label: "Thương hiệu & Giá", number: "06" },
    { id: "content", label: "Nội dung", number: "07" },
    { id: "system", label: "Hệ thống", number: "08" },
  ];

  return (
    <main className="admin-app" style={{ "--accent": data.accent } as React.CSSProperties}>
      <aside className="admin-sidebar">
        <a className="wordmark" href="/">
          M/H<span>CMS PRO</span>
        </a>
        <nav className="admin-nav">
          {nav.map(n => (
            <button key={n.id} className={tab === n.id ? "active" : ""} onClick={() => setTab(n.id)}>
              <span>
                {n.label}
                {n.badge ? ` (${n.badge})` : ""}
              </span>
              <small>{n.number}</small>
            </button>
          ))}
        </nav>
        <div className="admin-user">
          <b>{userName}</b>
          <span>OWNER / FULL ACCESS</span>
          <a href={signOut}>ĐĂNG XUẤT ↗</a>
        </div>
      </aside>

      <section className="admin-content">
        <header className="admin-bar">
          <button className="admin-mobile-toggle" onClick={() => setTab(tab === "dashboard" ? "artworks" : "dashboard")}>
            ☰ SECTIONS
          </button>
          <a className="wordmark" href="/">
            M/H<span>ADMIN</span>
          </a>
          <div>
            <a href="/" target="_blank">
              XEM WEBSITE ↗
            </a>
            <button className="primary" onClick={save}>
              LƯU & XUẤT BẢN
            </button>
          </div>
        </header>

        <div className="admin-body">
          <div className="admin-head">
            <div>
              <span className="kicker">Studio management system</span>
              <h1>
                {tab === "dashboard" ? (
                  <>
                    Control<br />
                    <em>center.</em>
                  </>
                ) : tab === "orders" ? (
                  <>
                    Checkout<br />
                    <em>pipeline.</em>
                  </>
                ) : tab === "leads" ? (
                  <>
                    Client<br />
                    <em>pipeline.</em>
                  </>
                ) : tab === "artworks" ? (
                  <>
                    Art<br />
                    <em>archive.</em>
                  </>
                ) : tab === "media" ? (
                  <>
                    Media<br />
                    <em>library.</em>
                  </>
                ) : tab === "brand" ? (
                  <>
                    Brand &<br />
                    <em>pricing.</em>
                  </>
                ) : tab === "content" ? (
                  <>
                    Content<br />
                    <em>blocks.</em>
                  </>
                ) : (
                  <>
                    Data &<br />
                    <em>backup.</em>
                  </>
                )}
              </h1>
            </div>
            <span className="save-status">● {status}</span>
          </div>

          {/* Tab Dashboard */}
          {tab === "dashboard" && (
            <>
              <div className="dashboard-cards">
                <div className="metric">
                  <span>Doanh thu chốt</span>
                  <b>{money(totalRevenue)}</b>
                  <small>Từ các đơn hàng thành công/xác nhận</small>
                </div>
                <div className="metric">
                  <span>Đơn hàng mới</span>
                  <b style={{ color: orders.filter(o => o.status === "new").length > 0 ? "var(--black)" : "#888" }}>
                    {orders.filter(o => o.status === "new").length}
                  </b>
                  <small>{orders.length} tổng số đơn đặt</small>
                </div>
                <div className="metric">
                  <span>Giá trị trung bình</span>
                  <b>{money(avgOrderValue)}</b>
                  <small>Trung bình mỗi đơn thành công</small>
                </div>
                <div className="metric">
                  <span>Tỷ lệ chuyển đổi</span>
                  <b>{conversionRate}%</b>
                  <small>Đơn thành công / (lead + order)</small>
                </div>
              </div>

              {/* Inventory Alerts */}
              {lowStockArts.length > 0 && (
                <div style={{ background: "#fff3cd", border: "1px solid #ffc107", padding: "15px 20px", marginBottom: "15px", display: "flex", alignItems: "center", gap: "12px" }}>
                  <span style={{ fontSize: "22px" }}>⚠️</span>
                  <div>
                    <strong style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: ".08em" }}>Cảnh báo tồn kho</strong>
                    <p style={{ margin: "4px 0 0", fontSize: "12px" }}>
                      {lowStockArts.length} tác phẩm đang hiển thị nhưng hết hàng:{" "}
                      {lowStockArts.map(a => a.title).join(", ")}
                    </p>
                  </div>
                  <button onClick={() => setTab("artworks")} style={{ marginLeft: "auto", border: "1px solid #111", background: "none", padding: "8px 12px", fontSize: "9px", fontWeight: 900, whiteSpace: "nowrap" }}>SỬA NGAY →</button>
                </div>
              )}

              <div className="admin-dashboard-grid" style={{ display: "grid", gridTemplateColumns: "1.2fr .8fr", gap: "15px" }}>
                {/* SVG Order Chart */}
                <section className="admin-panel">
                  <div className="panel-title">
                    <h2>Đơn đặt hàng (10 ngày qua)</h2>
                  </div>
                  <div style={{ background: "#fafafa", border: "1px solid #ddd", padding: "15px", display: "flex", justifyContent: "center" }}>
                    <svg viewBox="0 0 500 160" width="100%" height="160">
                      {chartData.map((d, i) => {
                        const barHeight = (d.count / maxChartCount) * 100;
                        const xPos = i * 46 + 35;
                        const yPos = 130 - barHeight;
                        return (
                          <g key={i}>
                            <rect x={xPos} y={yPos} width="24" height={barHeight} fill={d.count > 0 ? "var(--accent)" : "#eee"} stroke="#111" strokeWidth="1" rx="2" />
                            {d.count > 0 && (
                              <text x={xPos + 12} y={yPos - 6} fontSize="9px" fontWeight="bold" textAnchor="middle" fill="#111">{d.count}</text>
                            )}
                            <text x={xPos + 12} y="146" fontSize="8px" textAnchor="middle" fill="#666">{d.label}</text>
                          </g>
                        );
                      })}
                      <line x1="20" y1="130" x2="490" y2="130" stroke="#111" strokeWidth="1" />
                    </svg>
                  </div>
                </section>

                <section className="admin-panel" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div className="panel-title">
                    <h2>Thao tác nhanh</h2>
                  </div>
                  <div className="quick-grid">
                    <button onClick={addArt}>＋ Tác phẩm mới</button>
                    <button onClick={() => setTab("orders")}>📦 Quản lý đơn hàng</button>
                    <button onClick={exportOrdersCSV}>📊 Xuất CSV đơn hàng</button>
                    <button onClick={exportData}>↓ Xuất backup toàn bộ</button>
                  </div>
                </section>
              </div>

              {/* Best Sellers + Activity Log */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginTop: "15px" }}>
                <section className="admin-panel">
                  <div className="panel-title"><h2>Top tác phẩm & Kho</h2></div>
                  <div style={{ fontSize: "13px", fontWeight: 900, marginBottom: "10px" }}>{bestSellingArtwork}</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", fontSize: "11px" }}>
                    <div style={{ border: "1px solid #ddd", padding: "12px", background: "#fafafa" }}>
                      <b style={{ fontSize: "24px" }}>{data.artworks.filter(a => a.published).length}</b>
                      <p style={{ margin: "4px 0 0", color: "#888", fontSize: "9px" }}>Đang hiển thị</p>
                    </div>
                    <div style={{ border: "1px solid #ddd", padding: "12px", background: "#fafafa" }}>
                      <b style={{ fontSize: "24px" }}>{data.artworks.filter(a => !a.published).length}</b>
                      <p style={{ margin: "4px 0 0", color: "#888", fontSize: "9px" }}>Ẩn / Nháp</p>
                    </div>
                    <div style={{ border: "1px solid #ddd", padding: "12px", background: "#fafafa" }}>
                      <b style={{ fontSize: "24px" }}>{data.artworks.filter(a => a.inStock).length}</b>
                      <p style={{ margin: "4px 0 0", color: "#888", fontSize: "9px" }}>Còn hàng</p>
                    </div>
                    <div style={{ border: lowStockArts.length > 0 ? "2px solid #c42d20" : "1px solid #ddd", padding: "12px", background: lowStockArts.length > 0 ? "#fef0ef" : "#fafafa" }}>
                      <b style={{ fontSize: "24px", color: lowStockArts.length > 0 ? "#c42d20" : "inherit" }}>{lowStockArts.length}</b>
                      <p style={{ margin: "4px 0 0", color: lowStockArts.length > 0 ? "#c42d20" : "#888", fontSize: "9px" }}>Hết hàng (published)</p>
                    </div>
                  </div>
                  <div style={{ marginTop: "10px" }}>
                    <span style={{ fontSize: "9px", fontWeight: 900 }}>MEDIA</span>
                    <p style={{ fontSize: "12px", margin: "4px 0" }}>{media.length} file · {formatSize(media.reduce((n, x) => n + x.size, 0))}</p>
                  </div>
                </section>

                <section className="admin-panel">
                  <div className="panel-title"><h2>Nhật ký hoạt động</h2></div>
                  <div style={{ maxHeight: "260px", overflow: "auto" }}>
                    {activityLog.map((entry, i) => (
                      <div key={i} style={{ borderBottom: "1px solid #eee", padding: "10px 0", display: "flex", gap: "10px", alignItems: "start" }}>
                        <span style={{ fontSize: "14px" }}>
                          {entry.action === "login" ? "🔑" : entry.action === "save" ? "💾" : entry.action === "export" ? "📁" : "📌"}
                        </span>
                        <div>
                          <p style={{ margin: 0, fontSize: "11px", fontWeight: 600 }}>{entry.detail}</p>
                          <time style={{ fontSize: "9px", color: "#888" }}>{new Date(entry.time).toLocaleTimeString("vi-VN")}</time>
                        </div>
                      </div>
                    ))}
                    {activityLog.length === 0 && <p style={{ color: "#888", fontFamily: "var(--font-serif)" }}>Chưa có hoạt động nào.</p>}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* Tab Orders */}
          {tab === "orders" && (
            <section className="admin-panel full">
              {/* Orders summary bar */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "8px", marginBottom: "15px" }}>
                {[
                  { label: "Tổng đơn", value: orders.length, color: "#111" },
                  { label: "Mới", value: orders.filter(o => o.status === "new").length, color: "#ff5b42" },
                  { label: "Đã xác nhận", value: orders.filter(o => o.status === "confirmed").length, color: "#3c63ed" },
                  { label: "Đang giao", value: orders.filter(o => o.status === "shipped").length, color: "#e4ad22" },
                  { label: "Hoàn thành", value: orders.filter(o => o.status === "completed").length, color: "#37a364" },
                ].map((item, i) => (
                  <div key={i} style={{ background: "#fff", border: "1px solid #ddd", padding: "12px", textAlign: "center" }}>
                    <b style={{ fontSize: "24px", color: item.color }}>{item.value}</b>
                    <p style={{ margin: "4px 0 0", fontSize: "8px", textTransform: "uppercase", letterSpacing: ".08em", color: "#888" }}>{item.label}</p>
                  </div>
                ))}
              </div>

              <div className="admin-toolbar">
                <label>
                  ⌕ <input value={orderSearch} onChange={e => setOrderSearch(e.target.value)} placeholder="Tìm tên khách, số điện thoại, tác phẩm..." />
                </label>
                <div>
                  {["all", "new", "confirmed", "shipped", "completed", "cancelled"].map(s => (
                    <button className={orderFilter === s ? "active" : ""} key={s} onClick={() => setOrderFilter(s)}>
                      {s.toUpperCase()}
                    </button>
                  ))}
                </div>
                <button onClick={exportOrdersCSV} style={{ background: "var(--accent)", borderColor: "#111" }}>📊 XUẤT CSV</button>
                <button onClick={loadOrders}>↻ REFRESH</button>
              </div>

              <div className="lead-table-head" style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr .8fr 1fr", gap: "15px", padding: "12px 15px", background: "#111", color: "#fff", fontSize: "8px", textTransform: "uppercase" }}>
                <span>Khách hàng</span>
                <span>Thông tin liên hệ</span>
                <span>Tổng giá trị</span>
                <span>Ngày đặt / Trạng thái</span>
              </div>

              {visibleOrders.map(order => {
                let parsedItems: Array<{ title: string; size: string; frame: string; quantity: number; price: number }> = [];
                try {
                  parsedItems = JSON.parse(order.items);
                } catch {}

                const orderCode = `MH-${String(order.id).padStart(4, "0")}`;

                return (
                  <details className="lead-row" key={order.id} style={{ borderBottom: "1px solid #bbb" }}>
                    <summary style={{ listStyle: "none", padding: "16px 15px", cursor: "pointer", display: "grid", gridTemplateColumns: "1.2fr 1fr .8fr 1fr", gap: "15px", alignItems: "center" }}>
                      <span>
                        <b>{order.customer_name}</b>
                        <small style={{ color: "#777", fontSize: "9px" }}>{orderCode}</small>
                      </span>
                      <span>{order.customer_contact}</span>
                      <strong>{money(order.total_price)}</strong>
                      <span>
                        <i className={`lead-dot ${order.status}`} style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "50%", marginRight: "8px" }} />
                        <span style={{ fontSize: "10px", textTransform: "uppercase" }}>{order.status}</span>
                      </span>
                    </summary>

                    <div className="lead-detail" style={{ display: "grid", gridTemplateColumns: "1.2fr .8fr", gap: "30px", background: "#f8f7f5", padding: "20px", borderTop: "1px solid #ccc" }}>
                      <section>
                        <label style={{ fontSize: "9px", fontWeight: "bold", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>Chi tiết tranh đặt</label>
                        <div style={{ display: "grid", gap: "10px" }}>
                          {parsedItems.map((item, idx) => (
                            <div key={idx} style={{ padding: "8px", background: "#fff", border: "1px solid #ddd", fontSize: "12px", display: "flex", justifyContent: "space-between" }}>
                              <div>
                                <b>{item.title}</b>
                                <div style={{ color: "#666", fontSize: "10px" }}>Kích thước: {item.size} · Khung: {item.frame}</div>
                              </div>
                              <div style={{ textAlign: "right" }}>
                                <div>SL: {item.quantity}</div>
                                <div style={{ fontWeight: "bold" }}>{money(item.price * item.quantity)}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <time style={{ fontSize: "9px", color: "#666", marginTop: "12px", display: "block" }}>Thời gian tạo: {dateLabel(order.created_at)}</time>
                      </section>

                      <section>
                        <label style={{ fontSize: "9px", fontWeight: "bold", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>Trạng thái đơn hàng</label>
                        <select
                          value={order.status}
                          onChange={e => updateOrder(order, { status: e.target.value })}
                          style={{ width: "100%", padding: "10px", marginBottom: "15px", border: "1px solid #aaa" }}
                        >
                          <option value="new">New (Chờ xác nhận)</option>
                          <option value="confirmed">Confirmed (Đã xác nhận)</option>
                          <option value="shipped">Shipped (Đang giao hàng)</option>
                          <option value="completed">Completed (Đã thành công)</option>
                          <option value="cancelled">Cancelled (Đã huỷ)</option>
                        </select>

                        <label style={{ fontSize: "9px", fontWeight: "bold", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>Ghi chú đơn hàng (nội bộ)</label>
                        <textarea
                          value={order.notes || ""}
                          onChange={e => setOrders(v => v.map(x => (x.id === order.id ? { ...x, notes: e.target.value } : x)))}
                          onBlur={e => updateOrder(order, { notes: e.target.value })}
                          placeholder="Mã vận đơn, phí ship chốt thêm..."
                          style={{ width: "100%", padding: "10px", minHeight: "80px", border: "1px solid #aaa", fontSize: "12px" }}
                        />

                        <button className="danger" onClick={() => deleteOrder(order.id)} style={{ border: "1px solid #c42d20", background: "none", color: "#c42d20", padding: "8px 12px", fontSize: "9px", fontWeight: "bold", marginTop: "10px", cursor: "pointer" }}>
                          XÓA ĐƠN HÀNG
                        </button>
                      </section>
                    </div>
                  </details>
                );
              })}
              {!visibleOrders.length && <p className="admin-empty">Không tìm thấy đơn đặt hàng nào phù hợp.</p>}
            </section>
          )}

          {/* Tab Leads */}
          {tab === "leads" && (
            <section className="admin-panel full">
              <div className="admin-toolbar">
                <label>
                  ⌕ <input value={leadSearch} onChange={e => setLeadSearch(e.target.value)} placeholder="Tìm tên, dự án..." />
                </label>
                <div>
                  {["all", "new", "contacted", "quoted", "won", "lost"].map(s => (
                    <button className={leadFilter === s ? "active" : ""} key={s} onClick={() => setLeadFilter(s)}>
                      {s}
                    </button>
                  ))}
                </div>
                <button onClick={loadLeads}>↻ REFRESH</button>
              </div>

              <div className="lead-table-head">
                <span>Khách hàng</span>
                <span>Dự án</span>
                <span>Trạng thái</span>
                <span>Ngày tạo</span>
              </div>

              {visibleLeads.map(lead => (
                <details className="lead-row" key={lead.id}>
                  <summary>
                    <span>
                      <b>{lead.name}</b>
                      <small>{lead.budget}</small>
                    </span>
                    <span>{lead.project}</span>
                    <span>
                      <i className={`lead-dot ${lead.status}`} />
                      {lead.status}
                    </span>
                    <time>{dateLabel(lead.created_at)}</time>
                  </summary>
                  <div className="lead-detail">
                    <section>
                      <label>Tin nhắn</label>
                      <p>{lead.message}</p>
                    </section>
                    <section>
                      <label>Trạng thái</label>
                      <select value={lead.status} onChange={e => updateLead(lead, { status: e.target.value })}>
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="quoted">Quoted</option>
                        <option value="won">Won</option>
                        <option value="lost">Lost</option>
                      </select>
                      <label>Ghi chú nội bộ</label>
                      <textarea
                        value={lead.notes || ""}
                        onChange={e => setLeads(v => v.map(x => (x.id === lead.id ? { ...x, notes: e.target.value } : x)))}
                        onBlur={e => updateLead({ ...lead, notes: e.target.value }, { notes: e.target.value })}
                        placeholder="Lịch hẹn, báo giá, yêu cầu thêm..."
                      />
                      <button className="danger" onClick={() => deleteLead(lead.id)}>
                        XÓA LEAD
                      </button>
                    </section>
                  </div>
                </details>
              ))}
              {!visibleLeads.length && <p className="admin-empty">Không tìm thấy khách hàng phù hợp.</p>}
            </section>
          )}

          {/* Tab Artworks */}
          {tab === "artworks" && (
            <section className="admin-panel full">
              <div className="admin-toolbar">
                <label>
                  ⌕ <input value={artSearch} onChange={e => setArtSearch(e.target.value)} placeholder="Tìm tác phẩm..." />
                </label>
                <div className="bulk-actions">
                  <span>{selected.length} đã chọn</span>
                  <button disabled={!selected.length} onClick={() => bulk("publish")}>
                    HIỂN THỊ
                  </button>
                  <button disabled={!selected.length} onClick={() => bulk("hide")}>
                    ẨN
                  </button>
                  <button disabled={!selected.length} onClick={() => bulk("stock")}>
                    CÒN HÀNG
                  </button>
                  <button disabled={!selected.length} onClick={() => bulk("delete")}>
                    XÓA
                  </button>
                </div>
                <button className="add-new" onClick={addArt}>
                  ＋ THÊM
                </button>
              </div>

              {visibleArts.map(art => {
                const index = data.artworks.findIndex(a => a.id === art.id);
                return (
                  <details className="art-editor-pro" key={art.id}>
                    <summary>
                      <input
                        type="checkbox"
                        checked={selected.includes(art.id)}
                        onClick={e => e.stopPropagation()}
                        onChange={e => setSelected(v => (e.target.checked ? [...v, art.id] : v.filter(x => x !== art.id)))}
                      />
                      <div className="art-thumb">
                        <ArtVisual art={art} />
                      </div>
                      <span>
                        <b>{art.title}</b>
                        <small>
                          {art.category} · {art.year} · {art.price}
                        </small>
                      </span>
                      <i className={art.published !== false ? "live" : "draft"}>{art.published !== false ? "LIVE" : "HIDDEN"}</i>
                      <em>{art.inStock ? "IN STOCK" : "SOLD OUT"}</em>
                      <strong>⌄</strong>
                    </summary>
                    <div className="art-editor-body">
                      <div className="art-preview">
                        <ArtVisual art={art} />
                        <label>
                          UPLOAD ẢNH
                          <input type="file" accept="image/*" onChange={e => upload(art.id, e.target.files?.[0])} />
                        </label>
                        {uploading === art.id && <div className="uploading">ĐANG TẢI...</div>}
                      </div>
                      <div>
                        <div className="art-fields">
                          <div className="field">
                            <label>Tên</label>
                            <input value={art.title} onChange={e => updateArt(art.id, "title", e.target.value)} />
                          </div>
                          <div className="field">
                            <label>Danh mục</label>
                            <input value={art.category} onChange={e => updateArt(art.id, "category", e.target.value)} />
                          </div>
                          <div className="field">
                            <label>Năm</label>
                            <input value={art.year} onChange={e => updateArt(art.id, "year", e.target.value)} />
                          </div>
                          <div className="field">
                            <label>Giá hiển thị</label>
                            <input value={art.price} onChange={e => updateArt(art.id, "price", e.target.value)} />
                          </div>
                          <div className="field">
                            <label>Giá số</label>
                            <input type="number" value={art.numericPrice} onChange={e => updateArt(art.id, "numericPrice", Number(e.target.value))} />
                          </div>
                          <div className="field">
                            <label>Nhãn</label>
                            <input value={art.badge || ""} onChange={e => updateArt(art.id, "badge", e.target.value)} />
                          </div>
                          <div className="field">
                            <label>Edition</label>
                            <input value={art.edition} onChange={e => updateArt(art.id, "edition", e.target.value)} />
                          </div>
                          <div className="field">
                            <label>Sizes</label>
                            <input value={art.sizes.join(", ")} onChange={e => updateArt(art.id, "sizes", e.target.value.split(",").map(x => x.trim()).filter(Boolean))} />
                          </div>
                          <div className="field">
                            <label>Frames</label>
                            <input value={art.frames.join(", ")} onChange={e => updateArt(art.id, "frames", e.target.value.split(",").map(x => x.trim()).filter(Boolean))} />
                          </div>
                          <div className="field">
                            <label>Visual</label>
                            <select value={art.palette} onChange={e => updateArt(art.id, "palette", e.target.value)}>
                              {palettes.map(p => (
                                <option key={p}>{p}</option>
                              ))}
                            </select>
                          </div>
                          <div className="field wide">
                            <label>Mô tả</label>
                            <textarea value={art.description} onChange={e => updateArt(art.id, "description", e.target.value)} />
                          </div>
                        </div>
                        <div className="art-actions">
                          <div className="toggle-row">
                            <label>
                              <input type="checkbox" checked={art.published !== false} onChange={e => updateArt(art.id, "published", e.target.checked)} /> Hiển thị
                            </label>
                            <label>
                              <input type="checkbox" checked={art.inStock} onChange={e => updateArt(art.id, "inStock", e.target.checked)} /> Còn hàng
                            </label>
                            <label>
                              <input type="checkbox" checked={!!art.featured} onChange={e => updateArt(art.id, "featured", e.target.checked)} /> Featured
                            </label>
                          </div>
                          <div>
                            <button onClick={() => moveArt(index, -1)}>↑</button>
                            <button onClick={() => moveArt(index, 1)}>↓</button>
                            <button onClick={() => duplicate(art)}>NHÂN BẢN</button>
                            <button className="danger" onClick={() => removeArt(art.id)}>
                              XÓA
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </details>
                );
              })}
            </section>
          )}

          {/* Tab Media */}
          {tab === "media" && (
            <section className="admin-panel full">
              <div className="panel-title">
                <h2>
                  {media.length} file · {formatSize(media.reduce((n, x) => n + x.size, 0))}
                </h2>
                <button className="add-new" onClick={() => mediaUploadRef.current?.click()}>
                  ↑ UPLOAD ẢNH
                </button>
              </div>
              <div className="media-grid">
                {media.map(asset => (
                  <article key={asset.key}>
                    <div>
                      <img src={asset.url} alt="Media asset" />
                    </div>
                    <p>{asset.key.split("/").pop()}</p>
                    <small>
                      {formatSize(asset.size)} · {dateLabel(asset.uploaded)}
                    </small>
                    <footer>
                      <button onClick={() => navigator.clipboard.writeText(asset.url)}>COPY URL</button>
                      <button className="danger" onClick={() => deleteMedia(asset)}>
                        DELETE
                      </button>
                    </footer>
                  </article>
                ))}
              </div>
              {!media.length && <p className="admin-empty">Thư viện chưa có ảnh. Upload ảnh đầu tiên.</p>}
            </section>
          )}

          {/* Tab Brand & Pricing settings */}
          {tab === "brand" && (
            <div className="editor-grid">
              <section className="admin-panel">
                <div className="panel-title">
                  <h2>Nhận diện & liên hệ</h2>
                </div>
                {([
                  ["designerName", "Tên studio"],
                  ["eyebrow", "Dòng mô tả"],
                  ["announcement", "Thanh thông báo"],
                  ["location", "Địa điểm"],
                  ["instagram", "Instagram"],
                  ["email", "Email"],
                  ["zalo", "Số Zalo"],
                ] as const).map(([key, label]) => (
                  <div className="field" key={key}>
                    <label>{label}</label>
                    <input value={data[key] as string} onChange={e => setSite(key, e.target.value)} />
                  </div>
                ))}
                <div className="field">
                  <label>Màu nhấn</label>
                  <div className="color-row">
                    <input type="color" value={data.accent} onChange={e => setSite("accent", e.target.value)} />
                    <input value={data.accent} onChange={e => setSite("accent", e.target.value)} />
                  </div>
                </div>
              </section>

              <section className="admin-panel" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <div>
                  <div className="panel-title">
                    <h2>Thông điệp</h2>
                  </div>
                  <div className="field">
                    <label>Headline</label>
                    <textarea value={data.headline} onChange={e => setSite("headline", e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Giới thiệu ngắn</label>
                    <textarea value={data.intro} onChange={e => setSite("intro", e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Câu chuyện designer</label>
                    <textarea style={{ minHeight: 120 }} value={data.about} onChange={e => setSite("about", e.target.value)} />
                  </div>
                </div>
              </section>

              {/* Dynamic Pricing configuration panel */}
              <section className="admin-panel full">
                <div className="panel-title">
                  <h2>Cấu hình Phụ thu Giá Kích thước (Size Modifiers)</h2>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "15px" }}>
                  {data.sizePrices?.map((sp, idx) => (
                    <div className="field" key={sp.size}>
                      <label>Size {sp.size} (+đ)</label>
                      <input
                        type="number"
                        value={sp.delta}
                        onChange={e => {
                          const next = [...data.sizePrices];
                          next[idx] = { ...sp, delta: Number(e.target.value) };
                          setSite("sizePrices", next);
                          setStatus("Có thay đổi chưa lưu");
                        }}
                      />
                    </div>
                  ))}
                </div>
              </section>

              <section className="admin-panel full">
                <div className="panel-title">
                  <h2>Cấu hình Phụ thu Giá Khung tranh (Frame Modifiers)</h2>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "15px" }}>
                  {data.framePrices?.map((fp, idx) => (
                    <div className="field" key={fp.frame}>
                      <label>Khung {fp.frame} (+đ)</label>
                      <input
                        type="number"
                        value={fp.delta}
                        onChange={e => {
                          const next = [...data.framePrices];
                          next[idx] = { ...fp, delta: Number(e.target.value) };
                          setSite("framePrices", next);
                          setStatus("Có thay đổi chưa lưu");
                        }}
                      />
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* Tab Content */}
          {tab === "content" && (
            <div className="editor-grid">
              <section className="admin-panel full">
                <div className="panel-title">
                  <h2>Testimonials</h2>
                  <button className="add-new" onClick={() => setSite("testimonials", [...data.testimonials, { quote: "Lời nhận xét mới", name: "Tên khách", role: "Vai trò" }])}>
                    ＋ THÊM
                  </button>
                </div>
                <div className="repeat-editor">
                  {data.testimonials.map((t, i) => (
                    <div className="repeat-item" key={i}>
                      <button onClick={() => setSite("testimonials", data.testimonials.filter((_, n) => n !== i))}>×</button>
                      <div className="field">
                        <label>Nhận xét</label>
                        <textarea value={t.quote} onChange={e => setSite("testimonials", data.testimonials.map((x, n) => (n === i ? { ...x, quote: e.target.value } : x)))} />
                      </div>
                      <div className="field">
                        <label>Tên</label>
                        <input value={t.name} onChange={e => setSite("testimonials", data.testimonials.map((x, n) => (n === i ? { ...x, name: e.target.value } : x)))} />
                      </div>
                      <div className="field">
                        <label>Vai trò</label>
                        <input value={t.role} onChange={e => setSite("testimonials", data.testimonials.map((x, n) => (n === i ? { ...x, role: e.target.value } : x)))} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="admin-panel full">
                <div className="panel-title">
                  <h2>FAQ</h2>
                  <button className="add-new" onClick={() => setSite("faqs", [...data.faqs, { question: "Câu hỏi mới?", answer: "Câu trả lời." }])}>
                    ＋ THÊM
                  </button>
                </div>
                <div className="repeat-editor">
                  {data.faqs.map((f, i) => (
                    <div className="repeat-item" key={i}>
                      <button onClick={() => setSite("faqs", data.faqs.filter((_, n) => n !== i))}>×</button>
                      <div className="field">
                        <label>Câu hỏi</label>
                        <input value={f.question} onChange={e => setSite("faqs", data.faqs.map((x, n) => (n === i ? { ...x, question: e.target.value } : x)))} />
                      </div>
                      <div className="field">
                        <label>Trả lời</label>
                        <textarea value={f.answer} onChange={e => setSite("faqs", data.faqs.map((x, n) => (n === i ? { ...x, answer: e.target.value } : x)))} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="admin-panel full">
                <div className="panel-title">
                  <h2>Nhãn & Chữ giao diện (UI Kickers & Micro-copy)</h2>
                </div>
                <div className="editor-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px" }}>
                  <div>
                    <h3 style={{ fontSize: "12px", fontWeight: "900", textTransform: "uppercase", marginBottom: "15px", borderBottom: "1px solid #aaa", paddingBottom: "8px" }}>Tiếng Việt (VI)</h3>
                    {([
                      ["heroIssue", "Issue Number (Anh/Vi)"],
                      ["heroSeal", "Seal Text (MADE IN SAIGON)"],
                      ["archiveKicker", "Archive Section Kicker"],
                      ["studioKicker", "Studio Section Kicker"],
                      ["studioEst", "Studio EST year"],
                      ["servicesKicker", "Services Section Kicker"],
                      ["testimonialsKicker", "Testimonials Section Kicker"],
                      ["faqKicker", "FAQ Section Kicker"],
                      ["contactHeadline", "Contact Call-to-action Headline"],
                      ["footerCopyright", "Footer Copyright line"],
                      ["emptyBagTitle", "Empty Bag Message Title"],
                      ["emptyBagText", "Empty Bag Message Body"],
                      ["relatedKicker", "Related Artworks Kicker"],
                      ["cartNotice", "Cart checkout notice"],
                      ["cartSubnotice", "Cart checkout sub-notice"],
                      ["zaloContactText", "Zalo redirect text (Advice)"],
                      ["projectStartText", "Zalo redirect text (Project)"],
                    ] as const).map(([key, label]) => (
                      <div className="field" key={key}>
                        <label>{label}</label>
                        {key === "heroSeal" ? (
                          <textarea value={data[key] || ""} onChange={e => setSite(key, e.target.value)} />
                        ) : (
                          <input value={data[key] || ""} onChange={e => setSite(key, e.target.value)} />
                        )}
                      </div>
                    ))}
                  </div>
                  <div>
                    <h3 style={{ fontSize: "12px", fontWeight: "900", textTransform: "uppercase", marginBottom: "15px", borderBottom: "1px solid #aaa", paddingBottom: "8px" }}>English (EN)</h3>
                    {([
                      ["heroIssueEn", "Issue Number (English)"],
                      ["heroSealEn", "Seal Text (English)"],
                      ["archiveKickerEn", "Archive Section Kicker (English)"],
                      ["studioKickerEn", "Studio Section Kicker (English)"],
                      ["servicesKickerEn", "Services Section Kicker (English)"],
                      ["testimonialsKickerEn", "Testimonials Section Kicker (English)"],
                      ["faqKickerEn", "FAQ Section Kicker (English)"],
                      ["contactHeadlineEn", "Contact CTA Headline (English)"],
                      ["footerCopyrightEn", "Footer Copyright line (English)"],
                      ["emptyBagTitleEn", "Empty Bag Message Title (English)"],
                      ["emptyBagTextEn", "Empty Bag Message Body (English)"],
                      ["relatedKickerEn", "Related Artworks Kicker (English)"],
                      ["cartNoticeEn", "Cart checkout notice (English)"],
                      ["cartSubnoticeEn", "Cart checkout sub-notice (English)"],
                      ["zaloContactTextEn", "Zalo redirect text (Advice - EN)"],
                      ["projectStartTextEn", "Zalo redirect text (Project - EN)"],
                    ] as const).map(([key, label]) => (
                      <div className="field" key={key}>
                        <label>{label}</label>
                        {key === "heroSealEn" ? (
                          <textarea value={data[key] || ""} onChange={e => setSite(key, e.target.value)} />
                        ) : (
                          <input value={data[key] || ""} onChange={e => setSite(key, e.target.value)} />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <section className="admin-panel full">
                <div className="panel-title">
                  <h2>Danh sách Dịch vụ (Services List)</h2>
                  <button className="add-new" onClick={() => setSite("services", [...(data.services || []), { num: String((data.services || []).length + 1).padStart(2, "0"), title: "DỊCH VỤ MỚI", desc: "Mô tả ngắn dịch vụ.", titleEn: "NEW SERVICE", descEn: "Service description." }])}>
                    ＋ THÊM DỊCH VỤ
                  </button>
                </div>
                <div className="repeat-editor">
                  {(data.services || []).map((s, i) => (
                    <div className="repeat-item" key={i}>
                      <button onClick={() => setSite("services", data.services.filter((_, n) => n !== i))}>×</button>
                      <div className="art-fields" style={{ display: "grid", gridTemplateColumns: "1fr 2fr 2fr", gap: "10px" }}>
                        <div className="field">
                          <label>Số thứ tự</label>
                          <input value={s.num} onChange={e => setSite("services", data.services.map((x, n) => (n === i ? { ...x, num: e.target.value } : x)))} />
                        </div>
                        <div className="field">
                          <label>Tên (VI)</label>
                          <input value={s.title} onChange={e => setSite("services", data.services.map((x, n) => (n === i ? { ...x, title: e.target.value } : x)))} />
                        </div>
                        <div className="field">
                          <label>Tên (EN)</label>
                          <input value={s.titleEn || ""} onChange={e => setSite("services", data.services.map((x, n) => (n === i ? { ...x, titleEn: e.target.value } : x)))} />
                        </div>
                      </div>
                      <div className="field">
                        <label>Mô tả (VI)</label>
                        <textarea value={s.desc} onChange={e => setSite("services", data.services.map((x, n) => (n === i ? { ...x, desc: e.target.value } : x)))} />
                      </div>
                      <div className="field">
                        <label>Mô tả (EN)</label>
                        <textarea value={s.descEn || ""} onChange={e => setSite("services", data.services.map((x, n) => (n === i ? { ...x, descEn: e.target.value } : x)))} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="admin-panel full">
                <div className="panel-title">
                  <h2>Cảnh Bộ ảnh (Lookbook Scenes)</h2>
                  <button className="add-new" onClick={() => setSite("lookbookScenes", [...(data.lookbookScenes || []), { num: `SCENE ${String((data.lookbookScenes || []).length + 1).padStart(2, "0")}`, title: "Cảnh bộ ảnh mới", titleEn: "New lookbook scene" }])}>
                    ＋ THÊM CẢNH
                  </button>
                </div>
                <div className="repeat-editor">
                  {(data.lookbookScenes || []).map((ls, i) => (
                    <div className="repeat-item" key={i}>
                      <button onClick={() => setSite("lookbookScenes", data.lookbookScenes.filter((_, n) => n !== i))}>×</button>
                      <div className="field">
                        <label>Số / Mã cảnh</label>
                        <input value={ls.num} onChange={e => setSite("lookbookScenes", data.lookbookScenes.map((x, n) => (n === i ? { ...x, num: e.target.value } : x)))} />
                      </div>
                      <div className="field">
                        <label>Dòng chữ (VI, hỗ trợ tag HTML ví dụ &lt;em&gt;chữ nghiêng&lt;/em&gt;)</label>
                        <textarea value={ls.title} onChange={e => setSite("lookbookScenes", data.lookbookScenes.map((x, n) => (n === i ? { ...x, title: e.target.value } : x)))} />
                      </div>
                      <div className="field">
                        <label>Dòng chữ (EN)</label>
                        <textarea value={ls.titleEn || ""} onChange={e => setSite("lookbookScenes", data.lookbookScenes.map((x, n) => (n === i ? { ...x, titleEn: e.target.value } : x)))} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="admin-panel full">
                <div className="panel-title">
                  <h2>Chủ đề phòng mẫu (Room Themes)</h2>
                  <button className="add-new" onClick={() => setSite("roomThemes", [...(data.roomThemes || []), { name: "Chủ đề mới", tone: "#d8d0c3", floor: "#a97752", isDark: false }])}>
                    ＋ THÊM CHỦ ĐỀ PHÒNG
                  </button>
                </div>
                <div className="repeat-editor">
                  {(data.roomThemes || []).map((rt, i) => (
                    <div className="repeat-item" key={`${rt.name}-${i}`}>
                      <button onClick={() => setSite("roomThemes", data.roomThemes.filter((_, n) => n !== i))}>×</button>
                      <div className="art-fields" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: "10px" }}>
                        <div className="field">
                          <label>Tên chủ đề</label>
                          <input value={rt.name} onChange={e => setSite("roomThemes", data.roomThemes.map((x, n) => (n === i ? { ...x, name: e.target.value } : x)))} />
                        </div>
                        <div className="field">
                          <label>Màu tường</label>
                          <div className="color-row">
                            <input type="color" value={rt.tone} onChange={e => setSite("roomThemes", data.roomThemes.map((x, n) => (n === i ? { ...x, tone: e.target.value } : x)))} />
                            <input value={rt.tone} onChange={e => setSite("roomThemes", data.roomThemes.map((x, n) => (n === i ? { ...x, tone: e.target.value } : x)))} />
                          </div>
                        </div>
                        <div className="field">
                          <label>Màu sàn</label>
                          <div className="color-row">
                            <input type="color" value={rt.floor} onChange={e => setSite("roomThemes", data.roomThemes.map((x, n) => (n === i ? { ...x, floor: e.target.value } : x)))} />
                            <input value={rt.floor} onChange={e => setSite("roomThemes", data.roomThemes.map((x, n) => (n === i ? { ...x, floor: e.target.value } : x)))} />
                          </div>
                        </div>
                        <div className="field" style={{ justifyContent: "center", alignItems: "center", display: "flex" }}>
                          <label style={{ display: "flex", gap: "8px", cursor: "pointer", marginTop: "12px" }}>
                            <input type="checkbox" checked={!!rt.isDark} onChange={e => setSite("roomThemes", data.roomThemes.map((x, n) => (n === i ? { ...x, isDark: e.target.checked } : x)))} />
                            <span>Tone tối (Dark mode)</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* Tab System */}
          {tab === "system" && (
            <div className="system-grid">
              <section className="admin-panel">
                <div className="panel-title">
                  <h2>Sao lưu dữ liệu</h2>
                </div>
                <p>Xuất toàn bộ nội dung, tác phẩm, testimonial và FAQ thành một file JSON.</p>
                <button className="system-action" onClick={exportData}>
                  ↓ XUẤT BACKUP
                </button>
              </section>
              <section className="admin-panel">
                <div className="panel-title">
                  <h2>Khôi phục dữ liệu</h2>
                </div>
                <p>Nhập file backup trước đây. Dữ liệu chỉ thay đổi sau khi bấm Lưu & Xuất bản.</p>
                <button className="system-action" onClick={() => importRef.current?.click()}>
                  ↑ NHẬP BACKUP
                </button>
              </section>
              <section className="admin-panel danger-zone">
                <div className="panel-title">
                  <h2>Reset bản nháp</h2>
                </div>
                <p>Quay về nội dung mẫu trong trình chỉnh sửa. Không ảnh hưởng website cho đến khi lưu.</p>
                <button
                  onClick={() => {
                    if (confirm("Khôi phục dữ liệu mẫu?")) setData(defaultData);
                  }}
                >
                  RESET TO DEFAULT
                </button>
              </section>
            </div>
          )}

          <TranslationPanels tab={tab} data={data} setData={setData} />
          <input ref={importRef} hidden type="file" accept="application/json" onChange={e => importData(e.target.files?.[0])} />
          <input ref={mediaUploadRef} hidden type="file" accept="image/*" onChange={e => uploadMedia(e.target.files?.[0])} />
        </div>
      </section>
    </main>
  );
}
