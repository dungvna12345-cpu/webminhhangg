"use client";

import { useEffect, useMemo, useState } from "react";
import { defaultData, type Artwork, type SiteData } from "./content-data";

function Poster({ palette, index }: { palette: string; index: number }) {
  return <div className={`poster poster-${palette}`} aria-label={`Tác phẩm nghệ thuật ${index}`}><span className="poster-code">MH—{String(index).padStart(2, "0")}</span><i /><b /><em /></div>;
}

export default function Home() {
  const [data, setData] = useState<SiteData>(defaultData);
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<Artwork | null>(null);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    fetch("/api/content").then((r) => r.ok ? r.json() : null).then((v) => v?.data && setData(v.data)).catch(() => {});
  }, []);

  useEffect(() => {
    document.body.style.overflow = selected || menu ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [selected, menu]);

  const categories = useMemo(() => ["All", ...Array.from(new Set(data.artworks.map((a) => a.category)))], [data.artworks]);
  const visible = filter === "All" ? data.artworks : data.artworks.filter((a) => a.category === filter);
  const zaloLink = (art?: Artwork) => `https://zalo.me/${data.zalo}?text=${encodeURIComponent(`Xin chào ${data.designerName}, tôi muốn hỏi về ${art?.title ?? "một thiết kế"}.`)}`;

  return (
    <main>
      <div className="ticker"><div>PRINTS WITH A PULSE ✦ SHIPPED ACROSS VIETNAM ✦ ORDER DIRECTLY VIA ZALO ✦ PRINTS WITH A PULSE ✦ SHIPPED ACROSS VIETNAM ✦ ORDER DIRECTLY VIA ZALO ✦</div></div>
      <header className="nav">
        <a href="#top" className="brand">MH<span>®</span></a>
        <nav><a href="#works">Tác phẩm</a><a href="#about">Giới thiệu</a><a href={zaloLink()} target="_blank">Zalo ↗</a></nav>
        <button className="menu-button" onClick={() => setMenu(true)} aria-label="Mở menu">MENU</button>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">{data.eyebrow}</p>
          <h1>{data.headline}</h1>
          <p className="hero-intro">{data.intro}</p>
          <a className="circle-cta" href="#works"><span>Xem<br/>tác phẩm</span>↓</a>
        </div>
        <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-stamp">NEW<br/>DROP<br/><small>07—26</small></div></div>
      </section>

      <section className="works" id="works">
        <div className="section-head"><h2>Selected<br/><i>Works</i></h2><p>01—{String(data.artworks.length).padStart(2, "0")}<br/>A curated archive</p></div>
        <div className="filters" role="group" aria-label="Lọc tác phẩm">
          {categories.map((c) => <button key={c} className={filter === c ? "active" : ""} onClick={() => setFilter(c)}>{c}</button>)}
        </div>
        <div className="gallery">
          {visible.map((art, i) => (
            <button className={`art-card ${art.featured ? "wide" : ""}`} key={art.id} onClick={() => setSelected(art)}>
              <div className="art-frame"><Poster palette={art.palette} index={art.id}/><span className="view-bubble">XEM<br/>CHI TIẾT ↗</span></div>
              <div className="art-meta"><div><h3>{art.title}</h3><p>{art.category} · {art.year}</p></div><strong>{art.price}</strong></div>
            </button>
          ))}
        </div>
      </section>

      <section className="about" id="about">
        <p className="eyebrow">About the designer</p>
        <div className="about-grid"><h2>Xin chào,<br/>mình là <i>Hằng.</i></h2><div><p>{data.about}</p><dl><div><dt>Studio</dt><dd>{data.location}</dd></div><div><dt>Instagram</dt><dd>{data.instagram}</dd></div><div><dt>Open for</dt><dd>Commissions & collabs</dd></div></dl></div></div>
        <div className="manifesto">COLOR IS<br/><span>AN ATTITUDE.</span></div>
      </section>

      <section className="contact"><p>Thấy một tác phẩm hợp với bạn?</p><a href={zaloLink()} target="_blank">NHẮN ZALO <span>↗</span></a><small>Phản hồi trong ngày · Tư vấn kích thước & chất liệu miễn phí</small></section>
      <footer><a href="#top" className="brand">MH®</a><p>© 2026 MINH HẰNG STUDIO</p><a href="/admin">ADMIN ↗</a></footer>

      {selected && <div className="modal-backdrop" onMouseDown={() => setSelected(null)} role="presentation"><div className="modal" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="modal-close" onClick={() => setSelected(null)} aria-label="Đóng">×</button><div className="modal-art"><Poster palette={selected.palette} index={selected.id}/></div><div className="modal-info"><p className="eyebrow">Limited art print · {selected.year}</p><h2 id="modal-title">{selected.title}</h2><p>{selected.description}</p><div className="specs"><span>Giclée print</span><span>Giấy mỹ thuật 230gsm</span><span>Có 3 kích thước</span></div><div className="modal-buy"><strong>{selected.price}</strong><a href={zaloLink(selected)} target="_blank">ĐẶT QUA ZALO ↗</a></div></div></div></div>}
      {menu && <div className="menu-overlay"><button onClick={() => setMenu(false)} aria-label="Đóng menu">×</button>{[["Tác phẩm", "#works"], ["Giới thiệu", "#about"]].map(([label, href], i) => <a key={href} href={href} onClick={() => setMenu(false)}><small>0{i + 1}</small>{label}</a>)}<a href={zaloLink()} target="_blank"><small>03</small>Zalo ↗</a></div>}
    </main>
  );
}
