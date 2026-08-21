"use client";

import { useState, useEffect } from "react";
import { useLanguage } from "../../components/Language";
import type { Artwork, SiteData } from "../../content-data";
import { playMicroSound } from "../../components/Experience";

function money(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value) + "đ";
}

function ArtVisual({ art }: { art: Artwork }) {
  if (art.imageUrl) return <img className="art-upload animate-fade-in" src={art.imageUrl} alt={art.title} style={{ width: "100%", height: "auto", objectFit: "cover" }} />;
  return (
    <div className={`artwork artwork-${art.palette}`} aria-label={art.title} style={{ width: "100%" }}>
      <span className="art-index">MH/{String(art.id).slice(-2).padStart(2, "0")}</span>
      <i /><b /><em />
      <strong>{art.palette === "night" ? "NIGHT\nBLOOM" : art.palette === "city" ? "05:42" : ""}</strong>
    </div>
  );
}

export default function ProductDetailClient({
  artwork,
  siteData,
  related,
}: {
  artwork: Artwork;
  siteData: SiteData;
  related: Artwork[];
}) {
  const { language, t } = useLanguage();
  const [size, setSize] = useState(artwork.sizes[0] || "A3");
  const [frame, setFrame] = useState(artwork.frames[0] || "Không khung");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [toast, setToast] = useState("");

  // Sync favorites
  useEffect(() => {
    try {
      setFavorites(JSON.parse(localStorage.getItem("mh-favorites") || "[]"));
    } catch {}
  }, []);

  const toggleFav = () => {
    playMicroSound("click");
    let next: number[];
    if (favorites.includes(artwork.id)) {
      next = favorites.filter(id => id !== artwork.id);
    } else {
      next = [...favorites, artwork.id];
    }
    setFavorites(next);
    localStorage.setItem("mh-favorites", JSON.stringify(next));
  };

  // Dynamic pricing calculation
  const getPrice = () => {
    const base = artwork.numericPrice;
    const sizeDelta = siteData.sizePrices?.find(s => s.size === size)?.delta || 0;
    const frameDelta = siteData.framePrices?.find(f => f.frame === frame)?.delta || 0;
    return base + sizeDelta + frameDelta;
  };

  const currentPrice = getPrice();

  const handleSizeChange = (s: string) => {
    setSize(s);
    playMicroSound("tick");
  };

  const handleFrameChange = (f: string) => {
    setFrame(f);
    playMicroSound("tick");
  };

  const addToCart = () => {
    playMicroSound("success");
    try {
      const cart = JSON.parse(localStorage.getItem("mh-cart") || "[]") as Array<{
        art: Artwork;
        size: string;
        frame: string;
        quantity: number;
      }>;

      const idx = cart.findIndex(x => x.art.id === artwork.id && x.size === size && x.frame === frame);
      if (idx < 0) {
        cart.push({ art: artwork, size, frame, quantity: 1 });
      } else {
        cart[idx].quantity += 1;
      }

      localStorage.setItem("mh-cart", JSON.stringify(cart));
      setToast(t(`Đã thêm “${artwork.title}” vào túi`, `Added “${artwork.title}” to bag`));
      setTimeout(() => setToast(""), 2500);

      // Trigger cart header updates
      window.dispatchEvent(new Event("mh-cart-updated"));
      window.dispatchEvent(new Event("mh-cart-open"));
    } catch {}
  };

  const zaloUrl = () => {
    const message = t(
      `Xin chào, mình muốn hỏi tư vấn tác phẩm "${artwork.title}" kích thước ${size}, khung ${frame}.`,
      `Hello, I'd like to ask about "${artwork.title}" size ${size}, frame ${frame}.`
    );
    return `https://zalo.me/${siteData.zalo}?text=${encodeURIComponent(message)}`;
  };

  // 3D Preview Frame style helper
  const getFrameStyle = (): React.CSSProperties => {
    if (frame === "Không khung") {
      return { border: "1px solid #aaa", padding: 0, transition: "all 0.3s ease" };
    }
    if (frame === "Gỗ sồi") {
      return {
        border: "14px solid #dec29f",
        boxShadow: "2px 2px 0px #b2936e, 20px 25px 50px rgba(0,0,0,0.35)",
        transition: "all 0.3s ease",
        padding: 0
      };
    }
    if (frame === "Đen") {
      return {
        border: "14px solid #111",
        boxShadow: "2px 2px 0px #000, 20px 25px 50px rgba(0,0,0,0.45)",
        transition: "all 0.3s ease",
        padding: 0
      };
    }
    if (frame === "Trắng") {
      return {
        border: "14px solid #fff",
        boxShadow: "2px 2px 0px #eee, 20px 25px 50px rgba(0,0,0,0.25)",
        transition: "all 0.3s ease",
        padding: 0
      };
    }
    return {};
  };

  return (
    <section className="product-detail-section" style={{ padding: "5vw 2.5vw" }}>
      {/* Breadcrumbs */}
      <div className="breadcrumbs" style={{ fontSize: "10px", fontWeight: "bold", textTransform: "uppercase", letterSpacing: ".1em", marginBottom: "3vw" }}>
        <a href="/" style={{ opacity: 0.5 }}>{t("Trang chủ", "Home")}</a>
        <span style={{ margin: "0 10px", opacity: 0.3 }}>/</span>
        <a href="/shop" style={{ opacity: 0.5 }}>{t("Cửa hàng", "Shop")}</a>
        <span style={{ margin: "0 10px", opacity: 0.3 }}>/</span>
        <span style={{ opacity: 0.8 }}>{language === "en" ? artwork.categoryEn || artwork.category : artwork.category}</span>
      </div>

      <div className="product-detail-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5vw", alignItems: "start" }}>
        
        {/* Visual column: Elevated with 3D Room mockup preview details */}
        <div 
          className="visual-col glass-panel" 
          style={{ 
            background: "radial-gradient(circle at 50% 12%, rgba(255,254,235,0.3) 0%, var(--grey) 85%)", 
            padding: "10% 12% 14%", 
            position: "relative",
            minHeight: "450px",
            display: "grid",
            placeContent: "center",
            overflow: "hidden",
            border: "1px solid var(--line)"
          }}
        >
          {/* Subtle Wall Floor Line */}
          <div 
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: "15%",
              background: "rgba(0,0,0,0.06)",
              borderTop: "1px solid rgba(0,0,0,0.08)"
            }}
          />

          {/* Interactive Artwork Wrapper */}
          <div className="tilt" style={{ position: "relative", zIndex: 2, ...getFrameStyle() }}>
            <ArtVisual art={artwork} />
            {/* Glass shine overlay */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background: "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 65%)",
                zIndex: 4
              }}
            />
          </div>

          {artwork.badge && <span className="badge" style={{ zIndex: 10 }}>{artwork.badge}</span>}
          
          <button
            onClick={toggleFav}
            style={{
              position: "absolute",
              right: "24px",
              top: "24px",
              border: 0,
              background: "rgba(255,255,255,0.85)",
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              fontSize: "20px",
              display: "grid",
              placeContent: "center",
              cursor: "pointer",
              boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
              color: favorites.includes(artwork.id) ? "#ff4b38" : "#111",
              zIndex: 10
            }}
          >
            {favorites.includes(artwork.id) ? "♥" : "♡"}
          </button>
        </div>

        {/* Content column */}
        <div className="content-col" style={{ display: "flex", flexDirection: "column", gap: "25px" }}>
          <div>
            <span style={{ fontSize: "10px", fontWeight: "bold", letterSpacing: ".15em", color: "#666", textTransform: "uppercase" }}>
              ART PRINT / {artwork.year}
            </span>
            <h1 className="wow-reveal-text" style={{ fontSize: "clamp(40px, 5vw, 80px)", lineHeight: "0.85", letterSpacing: "-.06em", margin: "15px 0" }}>
              {language === "en" ? artwork.titleEn || artwork.title : artwork.title}
            </h1>
            <strong style={{ fontSize: "24px", fontWeight: "900", color: "var(--black)" }}>
              {money(currentPrice)}
            </strong>
          </div>

          <p style={{ fontFamily: "var(--font-serif)", fontSize: "18px", lineHeight: "1.5", color: "#555" }}>
            {language === "en" ? artwork.descriptionEn || artwork.description : artwork.description}
          </p>

          <div className="edition-line" style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)", padding: "13px 0", fontSize: "10px", textTransform: "uppercase", letterSpacing: ".1em" }}>
            <span>{artwork.edition}</span>
            <span>{artwork.inStock ? t("● Còn hàng", "● Available") : t("○ Tạm hết", "○ Sold out")}</span>
          </div>

          {/* Size Fieldset */}
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ fontSize: "10px", textTransform: "uppercase", fontWeight: "900", letterSpacing: ".1em", marginBottom: "10px" }}>
              {t("Kích thước", "Size")}
            </legend>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {artwork.sizes.map(s => (
                <button
                  key={s}
                  onClick={() => handleSizeChange(s)}
                  style={{
                    border: "1px solid var(--line)",
                    background: size === s ? "var(--black)" : "transparent",
                    color: size === s ? "var(--white)" : "var(--black)",
                    padding: "10px 18px",
                    fontSize: "11px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Frame Fieldset */}
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ fontSize: "10px", textTransform: "uppercase", fontWeight: "900", letterSpacing: ".1em", marginBottom: "10px" }}>
              {t("Khung tranh", "Frame")}
            </legend>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {artwork.frames.map(f => (
                <button
                  key={f}
                  onClick={() => handleFrameChange(f)}
                  style={{
                    border: "1px solid var(--line)",
                    background: frame === f ? "var(--black)" : "transparent",
                    color: frame === f ? "var(--white)" : "var(--black)",
                    padding: "10px 18px",
                    fontSize: "11px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Actions */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "15px" }}>
            <button
              onClick={addToCart}
              disabled={!artwork.inStock}
              style={{
                border: 0,
                background: "var(--accent)",
                color: "var(--black)",
                display: "flex",
                justifyContent: "space-between",
                padding: "20px",
                fontSize: "11px",
                fontWeight: "900",
                letterSpacing: ".1em",
                cursor: artwork.inStock ? "pointer" : "not-allowed",
                opacity: artwork.inStock ? 1 : 0.5,
              }}
            >
              <span>{artwork.inStock ? t("THÊM VÀO TÚI ĐỒ", "ADD TO BAG") : t("TẠM HẾT HÀNG", "SOLD OUT")}</span>
              <span>＋</span>
            </button>
            <a
              href={zaloUrl()}
              target="_blank"
              style={{
                display: "block",
                textAlign: "center",
                border: "1px solid var(--line)",
                padding: "18px",
                fontSize: "10px",
                fontWeight: "800",
                letterSpacing: ".1em",
              }}
            >
              {t("HỎI DESIGNER QUA ZALO ↗", "ASK DESIGNER ON ZALO ↗")}
            </a>
          </div>
        </div>
      </div>

      {/* Related Section */}
      {related.length > 0 && (
        <div className="related-artworks" style={{ marginTop: "8vw", borderTop: "1px solid var(--line)", paddingTop: "5vw" }}>
          <h2 style={{ fontSize: "12px", fontWeight: "900", letterSpacing: ".15em", textTransform: "uppercase", marginBottom: "4vw" }}>
            {language === "en" ? siteData.relatedKickerEn || siteData.relatedKicker : siteData.relatedKicker}
          </h2>
          <div className="related-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "2vw" }}>
            {related.map((art, idx) => (
              <article key={art.id} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                <a href={`/shop/${art.id}`} className="related-img-link tilt" style={{ background: "var(--grey)", padding: "10%", display: "block" }}>
                  <ArtVisual art={art} />
                </a>
                <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid rgba(0,0,0,0.1)", paddingTop: "12px" }}>
                  <div>
                    <h3 style={{ fontSize: "16px", margin: "0 0 4px" }}>
                      <a href={`/shop/${art.id}`}>{language === "en" ? art.titleEn || art.title : art.title}</a>
                    </h3>
                    <p style={{ fontSize: "8px", textTransform: "uppercase", color: "#666", margin: 0 }}>
                      {language === "en" ? art.categoryEn || art.category : art.category}
                    </p>
                  </div>
                  <strong>{art.price}</strong>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {toast && <div className="toast">✓ {toast}</div>}
    </section>
  );
}
