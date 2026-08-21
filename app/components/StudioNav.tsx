"use client";

import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { LanguageToggle, useLanguage } from "./Language";
import CartDrawer, { type CartItem } from "./CartDrawer";
import { defaultData, normalizeSiteData, type SiteData } from "../content-data";
import { playMicroSound } from "./Experience";

const links = [
  ["Cửa hàng", "Shop", "/shop"],
  ["Bộ ảnh", "Lookbook", "/lookbook"],
  ["Giới thiệu", "About", "/about"],
  ["Dịch vụ", "Services", "/services"],
  ["Liên hệ", "Contact", "/contact"]
];

export default function StudioNav({ light = false }: { light?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  const [siteData, setSiteData] = useState<SiteData>(defaultData);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [sound, setSound] = useState(false);

  // Load Content & Cart & Theme
  useEffect(() => {
    fetch("/api/content")
      .then(r => (r.ok ? r.json() : null))
      .then(v => v?.data && setSiteData(normalizeSiteData(v.data)))
      .catch(() => {});

    try {
      setCart(JSON.parse(localStorage.getItem("mh-cart") || "[]"));
    } catch {}

    const savedTheme = localStorage.getItem("mh-theme") as "light" | "dark" | null;
    const preferred = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const activeTheme = savedTheme || preferred;
    setTheme(activeTheme);
    document.documentElement.setAttribute("data-theme", activeTheme);
    setSound(localStorage.getItem("mh-sound") === "on");
  }, []);

  // Listen to custom events to sync cart state
  useEffect(() => {
    const handleUpdate = () => {
      try {
        setCart(JSON.parse(localStorage.getItem("mh-cart") || "[]"));
      } catch {}
    };
    const handleOpen = () => setCartOpen(true);

    window.addEventListener("mh-cart-updated", handleUpdate);
    window.addEventListener("mh-cart-open", handleOpen);
    return () => {
      window.removeEventListener("mh-cart-updated", handleUpdate);
      window.removeEventListener("mh-cart-open", handleOpen);
    };
  }, []);

  const toggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = theme === "light" ? "dark" : "light";
    const x = e.clientX;
    const y = e.clientY;
    const doc = document.documentElement;

    doc.style.setProperty("--click-x", `${x}px`);
    doc.style.setProperty("--click-y", `${y}px`);
    doc.style.setProperty("--swipe-bg", next === "dark" ? "#121212" : "#f1eee7");
    doc.classList.add("theme-swiping");

    setTimeout(() => {
      setTheme(next);
      localStorage.setItem("mh-theme", next);
      doc.setAttribute("data-theme", next);
    }, 380);

    setTimeout(() => {
      doc.classList.remove("theme-swiping");
    }, 850);
  };

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    localStorage.setItem("mh-sound", next ? "on" : "off");
    if (next) {
      setTimeout(() => playMicroSound("success"), 50);
    }
  };

  const totalQty = cart.reduce((n, x) => n + x.quantity, 0);

  return (
    <>
      <div className={`sub-announcement ${light ? "light" : ""}`}>
        {t(
          "NGHỆ THUẬT CHO KHÔNG GIAN THẬT · GIAO TOÀN QUỐC · TRỰC TIẾP TỪ DESIGNER",
          "ART FOR REAL ROOMS · SHIPPED ACROSS VIETNAM · DIRECT FROM THE DESIGNER"
        )}
      </div>
      <header className={`studio-nav ${light ? "light" : ""}`}>
        <a className="wordmark" href="/">
          M/H<span>STUDIO</span>
        </a>
        <nav>
          {links.map(([vi, en, href]) => (
            <a className={pathname === href ? "active" : ""} key={href} href={href}>
              {t(vi, en)}
            </a>
          ))}
        </nav>
        <div>
          <LanguageToggle compact />
          <button onClick={toggleSound} className="sound-toggle" aria-label="Toggle sound" style={{ border: 0, background: "none", cursor: "pointer", fontSize: "12px", padding: "0 5px" }}>
            {sound ? "🔊" : "🔇"}
          </button>
          <button onClick={(e) => toggleTheme(e)} className="theme-toggle" aria-label="Toggle theme" style={{ border: 0, background: "none", cursor: "pointer", fontSize: "12px", padding: "0 5px" }}>
            {theme === "light" ? "☾" : "☼"}
          </button>
          <button
            onClick={() => setCartOpen(true)}
            className="bag-action"
            style={{ border: 0, background: "none", cursor: "pointer", fontSize: "8px", fontWeight: 900, letterSpacing: ".12em" }}
          >
            {t("TÚI", "BAG")} <sup>{totalQty}</sup>
          </button>
          <a href="/admin">ADMIN</a>
          <button onClick={() => setOpen(true)}>{t("MENU", "MENU")}</button>
        </div>
      </header>

      {open && (
        <div className="route-menu">
          <header>
            <a className="wordmark" href="/">
              M/H<span>STUDIO</span>
            </a>
            <div>
              <LanguageToggle />
              <button onClick={toggleSound} className="sound-toggle" aria-label="Toggle sound" style={{ border: 0, background: "none", cursor: "pointer", fontSize: "16px", padding: "0 10px" }}>
                {sound ? "🔊" : "🔇"}
              </button>
              <button onClick={(e) => toggleTheme(e)} className="theme-toggle" style={{ border: 0, background: "none", fontSize: "16px", padding: "0 10px" }}>
                {theme === "light" ? "☾" : "☼"}
              </button>
              <button onClick={() => setOpen(false)}>{t("ĐÓNG ×", "CLOSE ×")}</button>
            </div>
          </header>
          {links.map(([vi, en, href], i) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              <small>0{i + 1}</small>
              {t(vi, en)}
              <span>↗</span>
            </a>
          ))}
          <p>
            {t("STUDIO THIẾT KẾ ĐỘC LẬP", "INDEPENDENT DESIGN STUDIO")}
            <br />
            SAIGON · VIETNAM
          </p>
        </div>
      )}

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        setCart={setCart}
        siteData={siteData}
      />
    </>
  );
}
