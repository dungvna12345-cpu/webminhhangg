"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [["Shop", "/shop"], ["Lookbook", "/lookbook"], ["About", "/about"], ["Services", "/services"], ["Contact", "/contact"]];

export default function StudioNav({ light = false }: { light?: boolean }) {
  const pathname = usePathname(); const [open,setOpen] = useState(false);
  return <><div className={`sub-announcement ${light ? "light" : ""}`}>ART FOR REAL ROOMS. · SHIPPED ACROSS VIETNAM · DIRECT FROM THE DESIGNER</div><header className={`studio-nav ${light ? "light" : ""}`}><a className="wordmark" href="/">M/H<span>STUDIO</span></a><nav>{links.map(([label,href]) => <a className={pathname === href ? "active" : ""} key={href} href={href}>{label}</a>)}</nav><div><a href="/admin">ADMIN</a><button onClick={() => setOpen(true)}>MENU</button></div></header>{open && <div className="route-menu"><header><a className="wordmark" href="/">M/H<span>STUDIO</span></a><button onClick={() => setOpen(false)}>CLOSE ×</button></header>{links.map(([label,href],i) => <a key={href} href={href}><small>0{i+1}</small>{label}<span>↗</span></a>)}<p>INDEPENDENT DESIGN STUDIO<br/>SAIGON · VIETNAM</p></div>}</>;
}
