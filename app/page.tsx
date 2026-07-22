"use client";

import { useEffect, useMemo, useState } from "react";
import { defaultData, normalizeSiteData, type Artwork, type SiteData } from "./content-data";
import { LanguageToggle, useLanguage } from "./components/Language";

type CartItem = { art: Artwork; size: string; frame: string; quantity: number };

function ArtVisual({ art, compact = false }: { art: Artwork; compact?: boolean }) {
  if (art.imageUrl) return <img className="art-upload" src={art.imageUrl} alt={art.title} />;
  return <div className={`artwork artwork-${art.palette} ${compact ? "compact" : ""}`} aria-label={art.title}><span className="art-index">MH/{String(art.id).slice(-2).padStart(2, "0")}</span><i/><b/><em/><strong>{art.palette === "night" ? "NIGHT\nBLOOM" : art.palette === "city" ? "05:42" : ""}</strong></div>;
}

function money(value: number) { return new Intl.NumberFormat("vi-VN").format(value) + "đ"; }

export default function Home() {
  const { language, t } = useLanguage();
  const [data, setData] = useState<SiteData>(defaultData);
  const [filter, setFilter] = useState("Tất cả");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selected, setSelected] = useState<Artwork | null>(null);
  const [size, setSize] = useState("");
  const [frame, setFrame] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetch("/api/content").then(r => r.ok ? r.json() : null).then(v => v?.data && setData(normalizeSiteData(v.data))).catch(() => {});
    try { setFavorites(JSON.parse(localStorage.getItem("mh-favorites") || "[]")); setCart(JSON.parse(localStorage.getItem("mh-cart") || "[]")); } catch {}
  }, []);

  useEffect(() => { localStorage.setItem("mh-favorites", JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { localStorage.setItem("mh-cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { document.body.style.overflow = selected || cartOpen || menu ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [selected, cartOpen, menu]);

  const published = data.artworks.filter(a => a.published !== false);
  const categories = ["Tất cả", ...Array.from(new Set(published.map(a => a.category)))];
  const visible = useMemo(() => published.filter(a => (filter === "Tất cả" || a.category === filter) && `${a.title} ${a.category}`.toLowerCase().includes(search.toLowerCase())), [published, filter, search]);
  const total = cart.reduce((sum, item) => sum + item.art.numericPrice * item.quantity, 0);
  const zaloUrl = (message: string) => `https://zalo.me/${data.zalo}?text=${encodeURIComponent(message)}`;
  const artTitle = (art: Artwork) => language === "en" ? art.titleEn || art.title : art.title;
  const artCategory = (art: Artwork) => language === "en" ? art.categoryEn || art.category : art.category;
  const artDescription = (art: Artwork) => language === "en" ? art.descriptionEn || art.description : art.description;

  const openArt = (art: Artwork) => { setSelected(art); setSize(art.sizes?.[0] || "A3"); setFrame(art.frames?.[0] || "Không khung"); };
  const addToCart = () => {
    if (!selected) return;
    setCart(prev => {
      const i = prev.findIndex(x => x.art.id === selected.id && x.size === size && x.frame === frame);
      if (i < 0) return [...prev, { art: selected, size, frame, quantity: 1 }];
      return prev.map((x, n) => n === i ? { ...x, quantity: x.quantity + 1 } : x);
    });
    setToast(`Đã thêm “${selected.title}”`); setTimeout(() => setToast(""), 2200); setSelected(null); setCartOpen(true);
  };
  const toggleFav = (id: number) => setFavorites(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id]);
  const sendOrder = () => {
    const lines = cart.map((x, i) => `${i + 1}. ${x.art.title} · ${x.size} · ${x.frame} · SL ${x.quantity}`);
    window.open(zaloUrl(`Xin chào ${data.designerName}, mình muốn đặt:\n${lines.join("\n")}\nTạm tính: ${money(total)}\nNhờ studio tư vấn giúp mình nhé.`), "_blank");
  };

  return <main style={{ "--accent": data.accent } as React.CSSProperties}>
    <div className="announcement"><span>{language === "en" ? data.announcementEn || data.announcement : data.announcement}</span><span aria-hidden>{language === "en" ? data.announcementEn || data.announcement : data.announcement}</span><span aria-hidden>{language === "en" ? data.announcementEn || data.announcement : data.announcement}</span></div>
    <header className="site-header">
      <a className="wordmark" href="#top">M/H<span>STUDIO</span></a>
      <nav><a href="/shop">{t("CỬA HÀNG", "SHOP")}</a><a href="/lookbook">{t("BỘ ẢNH", "LOOKBOOK")}</a><a href="/about">{t("GIỚI THIỆU", "ABOUT")}</a><a href="/services">{t("DỊCH VỤ", "SERVICES")}</a></nav>
      <div className="header-actions"><LanguageToggle compact/><button className="search-action" onClick={() => setSearch(search ? "" : " ")} aria-label={t("Tìm kiếm", "Search")}>{t("TÌM", "SEARCH")}</button><button className="bag-action" onClick={() => setCartOpen(true)}>{t("TÚI", "BAG")} <sup>{cart.reduce((n, x) => n + x.quantity, 0)}</sup></button><button className="mobile-menu" onClick={() => setMenu(true)}>MENU</button></div>
    </header>

    <section className="new-hero" id="top">
      <div className="hero-number">ISSUE 01 <span>—</span> 2026</div>
      <div className="hero-title"><h1>ART FOR<br/><em>REAL</em> ROOMS.</h1><p>{language === "en" ? data.introEn || data.intro : data.intro}</p></div>
      <div className="hero-stage">
        <button className="hero-poster hp-one" onClick={() => openArt(published[0] || defaultData.artworks[0])}><ArtVisual art={published[0] || defaultData.artworks[0]} /></button>
        <button className="hero-poster hp-two" onClick={() => openArt(published[1] || defaultData.artworks[1])}><ArtVisual art={published[1] || defaultData.artworks[1]} /></button>
        <button className="hero-poster hp-three" onClick={() => openArt(published[4] || defaultData.artworks[4])}><ArtVisual art={published[4] || defaultData.artworks[4]} /></button>
        <div className="hero-seal">MADE IN<br/>SAIGON<br/><b>✦</b></div>
      </div>
      <div className="hero-bottom"><span>{t("CUỘN ĐỂ KHÁM PHÁ ↓", "SCROLL TO COLLECT ↓")}</span><span>{language === "en" ? data.locationEn || data.location : data.location}</span></div>
    </section>

    <section className="shop-section" id="shop">
      <div className="shop-heading"><div><span className="kicker">01 / THE ARCHIVE</span><h2>{t("Chọn một", "Choose a")}<br/><em>{t("tín hiệu.", "signal.")}</em></h2></div><p>{String(published.length).padStart(2, "0")} {t("tác phẩm", "works")}<br/>{t("In giới hạn tại Việt Nam", "Limited prints made in Vietnam")}</p></div>
      <div className="shop-tools">
        <div className="category-tabs">{categories.map(c => <button key={c} className={filter === c ? "is-active" : ""} onClick={() => setFilter(c)}>{c === "Tất cả" ? t("Tất cả", "All") : c}</button>)}</div>
        <div className="tool-right"><label className={`search-box ${search !== "" ? "open" : ""}`}><span>⌕</span><input value={search.trimStart()} onChange={e => setSearch(e.target.value)} placeholder="Tìm tác phẩm..." /></label><button className={view === "grid" ? "is-active" : ""} onClick={() => setView("grid")} aria-label="Xem dạng lưới">▦</button><button className={view === "list" ? "is-active" : ""} onClick={() => setView("list")} aria-label="Xem dạng danh sách">☰</button></div>
      </div>
      <div className={`catalog catalog-${view}`}>
        {visible.map((art, index) => <article className={`product-card ${art.featured ? "product-featured" : ""}`} key={art.id}>
          <button className="product-image" onClick={() => openArt(art)}><ArtVisual art={art}/>{art.badge && <span className="badge">{art.badge}</span>}<span className="quick-view">QUICK VIEW ↗</span></button>
          <div className="product-info"><div className="product-count">{String(index + 1).padStart(2, "0")}</div><button className="product-name" onClick={() => openArt(art)}><h3>{artTitle(art)}</h3><p>{artCategory(art)} / {art.year} / {art.edition}</p></button><strong>{art.price}</strong><button className={`heart ${favorites.includes(art.id) ? "liked" : ""}`} onClick={() => toggleFav(art.id)} aria-label={t("Yêu thích", "Favourite")}>{favorites.includes(art.id) ? "♥" : "♡"}</button></div>
        </article>)}
      </div>
      {visible.length === 0 && <div className="empty-state"><span>404</span><p>Không tìm thấy tác phẩm phù hợp.</p><button onClick={() => { setFilter("Tất cả"); setSearch(""); }}>Xem toàn bộ archive</button></div>}
    </section>

    <section className="studio-section" id="studio">
      <div className="studio-label"><span className="kicker">02 / THE STUDIO</span><span>EST. 2020</span></div>
      <div className="studio-copy"><h2>NOT WALL<br/><em>DECOR.</em><br/>A POINT<br/>OF VIEW.</h2><div><p>{language === "en" ? data.aboutEn || data.about : data.about}</p><a href={zaloUrl(t("Xin chào Hằng, mình muốn trao đổi về một dự án thiết kế riêng.", "Hello Hằng, I'd like to discuss a custom design project."))} target="_blank">{t("BẮT ĐẦU MỘT DỰ ÁN", "START A PROJECT")} ↗</a></div></div>
      <div className="studio-stats"><div><b>06+</b><span>Năm thực hành<br/>thiết kế</span></div><div><b>48</b><span>Art prints<br/>đã phát hành</span></div><div><b>1:1</b><span>Tư vấn trực tiếp<br/>với designer</span></div></div>
    </section>

    <section className="services-section" id="services">
      <span className="kicker">03 / WHAT I DO</span>
      {[["01", "ART PRINTS", "Các bộ print giới hạn, được ký và đánh số."], ["02", "BRAND OBJECTS", "Key visual, packaging và vật phẩm thương hiệu."], ["03", "COMMISSIONS", "Artwork riêng cho nhà ở, hospitality và workspace."]].map(([n, title, desc]) => <div className="service-row" key={n}><span>{n}</span><h3>{title}</h3><p>{desc}</p><b>↗</b></div>)}
    </section>

    <section className="social-proof"><div className="proof-title"><span className="kicker">04 / NICE WORDS</span><h2>ON THEIR<br/><em>WALLS.</em></h2></div><div className="quote-grid">{data.testimonials.map((item, i) => <blockquote key={i}><span>“</span><p>{language === "en" ? item.quoteEn || item.quote : item.quote}</p><footer><b>{item.name}</b><small>{language === "en" ? item.roleEn || item.role : item.role}</small></footer></blockquote>)}</div></section>

    <section className="faq-section"><div><span className="kicker">05 / GOOD TO KNOW</span><h2>FAQ.</h2></div><div>{data.faqs.map((f, i) => <details key={i}><summary><span>{String(i + 1).padStart(2, "0")}</span>{language === "en" ? f.questionEn || f.question : f.question}<b>＋</b></summary><p>{language === "en" ? f.answerEn || f.answer : f.answer}</p></details>)}</div></section>

    <section className="big-contact"><p>YOUR WALL CALLED.</p><a href={zaloUrl("Xin chào Minh Hằng Studio, mình muốn được tư vấn chọn art print.")} target="_blank">LET’S TALK <span>↗</span></a><div><span>{data.email}</span><span>{data.instagram}</span><span>{data.location}</span></div></section>
    <footer className="site-footer"><a className="wordmark" href="#top">M/H<span>STUDIO</span></a><p>© 2026 · ALL WORKS RESERVED</p><div><a href="/shop">SHOP</a><a href="/about">ABOUT</a><a href="/contact">CONTACT</a><a href="/admin">ADMIN</a></div></footer>

    {selected && <div className="drawer-wrap" role="dialog" aria-modal="true" aria-label={`${t("Chi tiết", "Details")} ${artTitle(selected)}`}><button className="drawer-scrim" onClick={() => setSelected(null)} aria-label={t("Đóng", "Close")}/><aside className="product-drawer"><div className="drawer-top"><span>ART PRINT / {selected.year}</span><button onClick={() => setSelected(null)}>{t("ĐÓNG ×", "CLOSE ×")}</button></div><div className="drawer-visual"><ArtVisual art={selected}/>{selected.badge && <span className="badge">{selected.badge}</span>}</div><div className="drawer-content"><div className="drawer-title"><h2>{artTitle(selected)}</h2><strong>{selected.price}</strong></div><p>{artDescription(selected)}</p><div className="edition-line"><span>{selected.edition}</span><span>{selected.inStock ? t("● Còn hàng", "● Available") : t("○ Tạm hết", "○ Sold out")}</span></div><fieldset><legend>{t("Kích thước", "Size")}</legend>{selected.sizes.map(s => <button key={s} className={size === s ? "selected" : ""} onClick={() => setSize(s)}>{s}</button>)}</fieldset><fieldset><legend>{t("Khung", "Frame")}</legend>{selected.frames.map(f => <button key={f} className={frame === f ? "selected" : ""} onClick={() => setFrame(f)}>{f}</button>)}</fieldset><button className="add-bag" disabled={!selected.inStock} onClick={addToCart}><span>{selected.inStock ? t("THÊM VÀO TÚI", "ADD TO BAG") : t("TẠM HẾT HÀNG", "SOLD OUT")}</span><span>＋</span></button><a className="ask-link" href={zaloUrl(t(`Xin chào, mình muốn hỏi thêm về tác phẩm ${selected.title}.`, `Hello, I'd like to ask about ${artTitle(selected)}.`))} target="_blank">{t("HỎI DESIGNER QUA ZALO", "ASK THE DESIGNER ON ZALO")} ↗</a></div></aside></div>}

    {cartOpen && <div className="drawer-wrap" role="dialog" aria-modal="true" aria-label="Giỏ yêu cầu"><button className="drawer-scrim" onClick={() => setCartOpen(false)} aria-label="Đóng"/><aside className="cart-drawer"><div className="drawer-top"><span>YOUR BAG ({cart.length})</span><button onClick={() => setCartOpen(false)}>CLOSE ×</button></div>{cart.length === 0 ? <div className="cart-empty"><span>○</span><h3>Bag đang trống.</h3><p>Chọn một tác phẩm khiến bạn muốn nhìn lâu hơn.</p><button onClick={() => setCartOpen(false)}>KHÁM PHÁ ARCHIVE</button></div> : <><div className="cart-items">{cart.map((item, i) => <div className="cart-item" key={`${item.art.id}-${item.size}-${item.frame}`}><div><ArtVisual art={item.art} compact/></div><section><h3>{item.art.title}</h3><p>{item.size} · {item.frame}</p><div className="quantity"><button onClick={() => setCart(v => v.map((x,n) => n === i ? {...x, quantity: Math.max(1,x.quantity-1)} : x))}>−</button><span>{item.quantity}</span><button onClick={() => setCart(v => v.map((x,n) => n === i ? {...x, quantity:x.quantity+1} : x))}>＋</button></div></section><aside><strong>{money(item.art.numericPrice * item.quantity)}</strong><button onClick={() => setCart(v => v.filter((_,n) => n !== i))}>REMOVE</button></aside></div>)}</div><div className="cart-summary"><div><span>Tạm tính</span><strong>{money(total)}</strong></div><p>Studio sẽ xác nhận phí khung và vận chuyển trực tiếp.</p><button onClick={sendOrder}>GỬI YÊU CẦU QUA ZALO <span>↗</span></button><small>Không cần thanh toán online · Xác nhận 1:1 với designer</small></div></>}</aside></div>}

    {menu && <div className="mobile-overlay"><div><a className="wordmark" href="#top">M/H<span>STUDIO</span></a><div><LanguageToggle/><button onClick={() => setMenu(false)}>{t("ĐÓNG ×", "CLOSE ×")}</button></div></div>{[["01", t("CỬA HÀNG", "SHOP"), "/shop"], ["02", t("BỘ ẢNH", "LOOKBOOK"), "/lookbook"], ["03", t("GIỚI THIỆU", "ABOUT"), "/about"], ["04", t("DỊCH VỤ", "SERVICES"), "/services"], ["05", t("LIÊN HỆ", "CONTACT"), "/contact"]].map(([n, label, href]) => <a key={href} href={href} onClick={() => setMenu(false)}><small>{n}</small>{label}<span>↗</span></a>)}<p>{data.instagram}<br/>{data.email}</p></div>}
    {toast && <div className="toast">✓ {toast}</div>}
  </main>;
}
