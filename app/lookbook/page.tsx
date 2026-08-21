"use client";

import { useEffect, useState, useRef } from "react";
import StudioNav from "../components/StudioNav";
import StudioFooter from "../components/StudioFooter";
import ArtVisual from "../components/ArtVisual";
import { defaultData, normalizeSiteData, type SiteData } from "../content-data";
import { useLanguage } from "../components/Language";

type SizePreset = { size: string; widthPct: number; label: string };
type FramePreset = { frame: string; style: React.CSSProperties; label: string };
type RoomTheme = { name: string; tone: string; floor: string; isDark?: boolean };
type WallTexture = "paint" | "concrete" | "slats" | "linen";

const sizePresets: SizePreset[] = [
  { size: "A3", widthPct: 16, label: "A3 (Nhỏ gọn)" },
  { size: "A2", widthPct: 22, label: "A2 (Tiêu chuẩn)" },
  { size: "50×70", widthPct: 28, label: "50×70 (Trung bình)" },
  { size: "70×100", widthPct: 36, label: "70×100 (Đại lớn)" },
];

const framePresets: FramePreset[] = [
  { frame: "Không khung", style: { border: "1px solid #aaa", padding: 0 }, label: "Không khung" },
  { frame: "Gỗ sồi", style: { border: "12px solid #dec29f", padding: 0, boxShadow: "2px 2px 0px #b2936e, 25px 30px 65px rgba(0,0,0,0.4)" }, label: "Gỗ sồi" },
  { frame: "Đen", style: { border: "12px solid #111", padding: 0, boxShadow: "2px 2px 0px #000, 25px 30px 65px rgba(0,0,0,0.45)" }, label: "Đen tuyền" },
  { frame: "Trắng", style: { border: "12px solid #fff", padding: 0, boxShadow: "2px 2px 0px #eee, 25px 30px 65px rgba(0,0,0,0.3)" }, label: "Trắng tinh" },
];

const presetThemes: RoomTheme[] = [
  { name: "Quiet morning", tone: "#d8d0c3", floor: "#a97752" },
  { name: "Blue hour", tone: "#8fa5bd", floor: "#342d2a", isDark: true },
  { name: "Soft brutalism", tone: "#c4c0b7", floor: "#77736c" },
  { name: "Sage garden", tone: "#b2bfa6", floor: "#8f7c6e" },
  { name: "Terracotta sunset", tone: "#c47862", floor: "#4f3c35", isDark: true }
];

export default function Lookbook() {
  const { language } = useLanguage();
  const [data, setData] = useState<SiteData>(defaultData);
  const [artIndex, setArtIndex] = useState(0);
  const [themeIndex, setThemeIndex] = useState(0);
  const [activeSize, setActiveSize] = useState(sizePresets[1]); // default A2
  const [activeFrame, setActiveFrame] = useState(framePresets[1]); // default Oak
  const [customRoomUrl, setCustomRoomUrl] = useState<string | null>(null);
  
  // Immersive Wow States
  const [spotlight, setSpotlight] = useState(45); // Spotlight opacity 0-90%
  const [texture, setTexture] = useState<WallTexture>("paint");

  // Dragging states
  const [pos, setPos] = useState({ x: 48, y: 12 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [posStart, setPosStart] = useState({ x: 48, y: 12 });
  
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/content")
      .then(r => r.ok ? r.json() : null)
      .then(v => v?.data && setData(normalizeSiteData(v.data)))
      .catch(() => {});
  }, []);

  const selectedArtwork = data.artworks[artIndex % data.artworks.length] || defaultData.artworks[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setCustomRoomUrl(reader.result as string);
        setPos({ x: 35, y: 25 });
      };
      reader.readAsDataURL(file);
    }
  };

  const clearCustomRoom = () => {
    setCustomRoomUrl(null);
    setPos({ x: 48, y: 12 });
  };

  // Pointer dragging events
  const onPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setPosStart({ x: pos.x, y: pos.y });
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const pctX = (dx / rect.width) * 100;
      const pctY = (dy / rect.height) * 100;
      
      setPos({
        x: Math.max(0, Math.min(100 - activeSize.widthPct, posStart.x + pctX)),
        y: Math.max(0, Math.min(90, posStart.y + pctY))
      });
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
  };

  const themes = data.roomThemes && data.roomThemes.length ? data.roomThemes : presetThemes;
  const activeTheme = themes[themeIndex % themes.length] || themes[0];

  return (
    <main className="route-page">
      <StudioNav />

      <section className="lookbook-head">
        <span className="route-code">INDEX / 02</span>
        <h1 data-reveal>
          LIVE<br />
          <em>WITH ART.</em>
        </h1>
        <p data-reveal>
          Thử treo các tác phẩm trong những bầu không khí khác nhau. 
          Thay đổi size, loại khung, màu tường, hoặc tải ảnh căn phòng của riêng bạn để ướm thử trực quan nhất.
        </p>
      </section>

      {/* Room Lab Workspace */}
      <section
        ref={containerRef}
        className={`room-lab texture-${texture}`}
        style={{
          height: "80vw",
          maxHeight: "800px",
          background: customRoomUrl ? `url(${customRoomUrl}) no-repeat center/cover` : undefined,
          position: "relative",
          overflow: "hidden",
          transition: "background-color 0.5s ease",
          "--room": customRoomUrl ? "transparent" : activeTheme.tone,
          "--floor": activeTheme.floor,
        } as React.CSSProperties}
      >
        {/* Spotlight Overlay */}
        {!customRoomUrl && (
          <div className="room-spotlight" style={{ "--spotlight-opacity": spotlight / 100 } as React.CSSProperties} />
        )}

        {/* Hide default room layouts if custom photo uploaded */}
        {!customRoomUrl && (
          <>
            {/* Window reflection / light */}
            <div className="room-window">
              <i /><i /><i />
            </div>
            
            {/* Floor element */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: "24%",
                background: activeTheme.floor,
                clipPath: "polygon(0 35%, 100% 0, 100% 100%, 0 100%)",
                transition: "background 0.5s ease",
                zIndex: 1
              }}
            />
            
            {/* Shadow behind the art */}
            <div className="room-shadow" />
            
            {/* Bench below the art */}
            <div className="room-bench">
              <span />
              <span />
            </div>
            
            {/* House plant decoration */}
            <div className="room-plant" style={{ color: activeTheme.isDark ? "#3f543c" : "#273d25" }}>
              ╱╲<br />╲╱<br />│
            </div>
          </>
        )}

        {/* Drag-and-drop Artwork Mockup Frame */}
        <button
          className="wall-art tilt"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          style={{
            position: "absolute",
            left: `${pos.x}%`,
            top: `${pos.y}%`,
            width: `${activeSize.widthPct}%`,
            cursor: isDragging ? "grabbing" : "grab",
            zIndex: 10,
            touchAction: "none",
            boxSizing: "border-box",
            ...activeFrame.style
          }}
        >
          <ArtVisual art={selectedArtwork} />
          {/* Glass glare effect for premium feeling */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              background: "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 60%)",
              zIndex: 11
            }}
          />
        </button>

        {/* Action hints overlay */}
        <div className="lab-hint" style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <span>{customRoomUrl ? "KÉO THẢ TRANH TRÊN TƯỜNG CỦA BẠN ↗" : "KÉO THẢ HOẶC CHẠM VÀO TRANH ĐỂ ĐỔI TÁC PHẨM ↗"}</span>
          {customRoomUrl && (
            <button 
              onClick={clearCustomRoom}
              style={{
                border: 0,
                background: "rgba(0,0,0,0.8)",
                color: "#fff",
                padding: "2px 8px",
                fontSize: "7px",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              KHÔI PHỤC PHÒNG MẪU
            </button>
          )}
        </div>
      </section>

      {/* Control Panels */}
      <section className="lab-controls" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderBottom: "1px solid var(--line)" }}>
        {/* Left Control Panel: Artwork & Size */}
        <div style={{ display: "flex", flexDirection: "column", gap: "15px", padding: "25px 2.5vw", borderRight: "1px solid var(--line)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "8px", fontWeight: 900, letterSpacing: ".1em" }}>TÁC PHẨM</span>
            <div style={{ display: "flex", gap: "5px" }}>
              <button style={{ border: "1px solid", padding: "4px 8px" }} onClick={() => setArtIndex(v => v - 1 + data.artworks.length)}>←</button>
              <button style={{ border: "1px solid", padding: "4px 8px" }} onClick={() => setArtIndex(v => v + 1)}>→</button>
            </div>
          </div>
          <strong style={{ fontSize: "16px" }}>{selectedArtwork.title}</strong>
          
          <div style={{ marginTop: "10px" }}>
            <span style={{ fontSize: "8px", fontWeight: 900, display: "block", marginBottom: "8px" }}>KÍCH THƯỚC TRANH</span>
            <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
              {sizePresets.map(preset => (
                <button
                  key={preset.size}
                  className={activeSize.size === preset.size ? "active" : ""}
                  onClick={() => setActiveSize(preset)}
                  style={{
                    border: "1px solid",
                    padding: "6px 12px",
                    fontSize: "9px",
                    background: activeSize.size === preset.size ? "#111" : "transparent",
                    color: activeSize.size === preset.size ? "#fff" : "#111"
                  }}
                >
                  {preset.size}
                </button>
              ))}
            </div>
          </div>

          {/* New Immersive Spotlight Slider */}
          {!customRoomUrl && (
            <div style={{ marginTop: "15px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                <span style={{ fontSize: "8px", fontWeight: 900 }}>ĐỘ SÁNG CHIẾU SÁNG (SPOTLIGHT)</span>
                <span style={{ fontSize: "9px", fontWeight: "bold" }}>{spotlight}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="85"
                value={spotlight}
                onChange={(e) => setSpotlight(Number(e.target.value))}
                style={{
                  width: "100%",
                  accentColor: "var(--accent)",
                  cursor: "pointer",
                  height: "4px",
                  background: "#ddd",
                  outline: "none"
                }}
              />
            </div>
          )}
        </div>

        {/* Right Control Panel: Frame, Atmosphere & Custom Upload */}
        <div style={{ display: "flex", flexDirection: "column", gap: "15px", padding: "25px 2.5vw" }}>
          <div>
            <span style={{ fontSize: "8px", fontWeight: 900, display: "block", marginBottom: "8px" }}>LOẠI KHUNG TRANH</span>
            <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
              {framePresets.map(preset => (
                <button
                  key={preset.frame}
                  className={activeFrame.frame === preset.frame ? "active" : ""}
                  onClick={() => setActiveFrame(preset)}
                  style={{
                    border: "1px solid",
                    padding: "6px 12px",
                    fontSize: "9px",
                    background: activeFrame.frame === preset.frame ? "#111" : "transparent",
                    color: activeFrame.frame === preset.frame ? "#fff" : "#111"
                  }}
                >
                  {preset.frame}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: "5px" }}>
            <span style={{ fontSize: "8px", fontWeight: 900, display: "block", marginBottom: "8px" }}>CHẤT LIỆU BỀ MẶT TƯỜNG (TEXTURES)</span>
            <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
              {([
                ["paint", "Sơn phẳng"],
                ["concrete", "Bê tông"],
                ["slats", "Lam gỗ"],
                ["linen", "Vải lanh"],
              ] as const).map(([texId, texLabel]) => (
                <button
                  key={texId}
                  className={texture === texId ? "active" : ""}
                  onClick={() => setTexture(texId)}
                  style={{
                    border: "1px solid",
                    padding: "6px 12px",
                    fontSize: "9px",
                    background: texture === texId ? "#111" : "transparent",
                    color: texture === texId ? "#fff" : "#111"
                  }}
                >
                  {texLabel}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: "5px" }}>
            <span style={{ fontSize: "8px", fontWeight: 900, display: "block", marginBottom: "8px" }}>BẦU KHÔNG KHÍ PHÒNG</span>
            <div style={{ display: "flex", gap: "5px", flexWrap: "wrap", alignItems: "center" }}>
              {themes.map((theme, i) => (
                <button
                  key={theme.name}
                  className={themeIndex === i && !customRoomUrl ? "active" : ""}
                  onClick={() => {
                    setThemeIndex(i);
                    setCustomRoomUrl(null);
                  }}
                  style={{
                    border: "1px solid",
                    padding: "6px 12px",
                    fontSize: "9px",
                    background: themeIndex === i && !customRoomUrl ? "#111" : "transparent",
                    color: themeIndex === i && !customRoomUrl ? "#fff" : "#111"
                  }}
                >
                  {theme.name}
                </button>
              ))}
            </div>
          </div>

          {/* Upload own wall zone */}
          <div style={{ marginTop: "10px", borderTop: "1px dashed #aaa", paddingTop: "15px" }}>
            <span style={{ fontSize: "8px", fontWeight: 900, display: "block", marginBottom: "8px" }}>TẢI PHÒNG THỰC TẾ CỦA BẠN</span>
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: "1px solid #111",
                background: "var(--accent)",
                padding: "8px 15px",
                fontSize: "9px",
                fontWeight: "bold",
                cursor: "pointer"
              }}
            >
              {customRoomUrl ? "ĐỔI ẢNH PHÒNG KHÁC" : "↑ TẢI ẢNH PHÒNG LÊN"}
            </button>
          </div>
        </div>
      </section>
      {/* Lookbook Scenes manifesto */}
      <section className="lookbook-scenes">
        {(data.lookbookScenes || []).map((scene) => (
          <article data-reveal key={scene.num}>
            <span>{scene.num}</span>
            <h2 style={{ whiteSpace: "pre-line" }} dangerouslySetInnerHTML={{ __html: language === "en" ? scene.titleEn || scene.title : scene.title }} />
          </article>
        ))}
      </section>
      <StudioFooter />
    </main>
  );
}
