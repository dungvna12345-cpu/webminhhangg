"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function Experience() {
  const pathname = usePathname();
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    document.body.classList.add("motion-ready");
    document.body.classList.remove("page-leaving");
    const reveal = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("is-revealed"); reveal.unobserve(entry.target); } }), { threshold: .12 });
    document.querySelectorAll("[data-reveal]").forEach(el => reveal.observe(el));
    const move = (event: PointerEvent) => {
      if (dot.current) dot.current.style.transform = `translate3d(${event.clientX}px,${event.clientY}px,0)`;
      if (ring.current) ring.current.animate({ transform: `translate3d(${event.clientX}px,${event.clientY}px,0)` }, { duration: 420, fill: "forwards" });
      const target = (event.target as HTMLElement).closest(".tilt") as HTMLElement | null;
      if (target) { const box = target.getBoundingClientRect(); const rx = ((event.clientY - box.top) / box.height - .5) * -8; const ry = ((event.clientX - box.left) / box.width - .5) * 8; target.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-5px)`; }
    };
    const resetTilt = (event: PointerEvent) => { const target = (event.target as HTMLElement).closest(".tilt") as HTMLElement | null; if (target) target.style.transform = ""; };
    const scroll = () => { const max = document.documentElement.scrollHeight - innerHeight; if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`; };
    const click = (event: MouseEvent) => { const link = (event.target as HTMLElement).closest("a") as HTMLAnchorElement | null; if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || link.target === "_blank" || !link.href.startsWith(location.origin) || link.hash) return; const next = new URL(link.href); if (next.pathname === location.pathname) return; event.preventDefault(); document.body.classList.add("page-leaving"); setTimeout(() => location.assign(link.href), 360); };
    addEventListener("pointermove", move); addEventListener("pointerout", resetTilt); addEventListener("scroll", scroll, { passive: true }); document.addEventListener("click", click); scroll();
    return () => { reveal.disconnect(); removeEventListener("pointermove", move); removeEventListener("pointerout", resetTilt); removeEventListener("scroll", scroll); document.removeEventListener("click", click); document.body.classList.remove("motion-ready"); };
  }, [pathname]);

  if (pathname.startsWith("/admin")) return null;
  return <><div className="page-curtain"><span>M/H</span></div><div className="scroll-progress" ref={progress}/><div className="cursor-dot" ref={dot}/><div className="cursor-ring" ref={ring}/><div className="noise-layer"/></>;
}
