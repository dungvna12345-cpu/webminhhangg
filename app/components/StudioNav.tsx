"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { LanguageToggle, useLanguage } from "./Language";

const links = [["Cửa hàng", "Shop", "/shop"], ["Bộ ảnh", "Lookbook", "/lookbook"], ["Giới thiệu", "About", "/about"], ["Dịch vụ", "Services", "/services"], ["Liên hệ", "Contact", "/contact"]];

export default function StudioNav({ light = false }: { light?: boolean }) {
  const pathname = usePathname(); const [open,setOpen] = useState(false); const { t } = useLanguage();
  return <><div className={`sub-announcement ${light ? "light" : ""}`}>{t("NGHỆ THUẬT CHO KHÔNG GIAN THẬT · GIAO TOÀN QUỐC · TRỰC TIẾP TỪ DESIGNER", "ART FOR REAL ROOMS · SHIPPED ACROSS VIETNAM · DIRECT FROM THE DESIGNER")}</div><header className={`studio-nav ${light ? "light" : ""}`}><a className="wordmark" href="/">M/H<span>STUDIO</span></a><nav>{links.map(([vi,en,href]) => <a className={pathname === href ? "active" : ""} key={href} href={href}>{t(vi,en)}</a>)}</nav><div><LanguageToggle compact/><a href="/admin">ADMIN</a><button onClick={() => setOpen(true)}>{t("MENU", "MENU")}</button></div></header>{open && <div className="route-menu"><header><a className="wordmark" href="/">M/H<span>STUDIO</span></a><div><LanguageToggle/><button onClick={() => setOpen(false)}>{t("ĐÓNG ×", "CLOSE ×")}</button></div></header>{links.map(([vi,en,href],i) => <a key={href} href={href}><small>0{i+1}</small>{t(vi,en)}<span>↗</span></a>)}<p>{t("STUDIO THIẾT KẾ ĐỘC LẬP", "INDEPENDENT DESIGN STUDIO")}<br/>SAIGON · VIETNAM</p></div>}</>;
}
