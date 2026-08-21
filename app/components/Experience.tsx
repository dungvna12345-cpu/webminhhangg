"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Synthesized audio oscillator sound effects
let audioCtx: AudioContext | null = null;

export function playMicroSound(type: "click" | "tick" | "hover" | "success") {
  if (typeof window === "undefined") return;
  if (localStorage.getItem("mh-sound") !== "on") return;
  
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    const now = audioCtx.currentTime;
    
    if (type === "click") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(780, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.08);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === "tick") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1100, now);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
      osc.start(now);
      osc.stop(now + 0.025);
    } else if (type === "hover") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(380, now + 0.1);
      gain.gain.setValueAtTime(0.012, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === "success") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.07);
      osc.frequency.setValueAtTime(783.99, now + 0.14);
      osc.frequency.setValueAtTime(1046.50, now + 0.21);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.start(now);
      osc.stop(now + 0.38);
    }
  } catch (e) {
    // browser audio policies blocked
  }
}

export default function Experience() {
  const pathname = usePathname();
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const lastHoveredRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    document.body.classList.add("motion-ready");
    document.body.classList.remove("page-leaving");
    const reveal = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("is-revealed"); reveal.unobserve(entry.target); } }), { threshold: .12 });
    document.querySelectorAll("[data-reveal]").forEach(el => reveal.observe(el));
    
    const move = (event: PointerEvent) => {
      const x = event.clientX;
      const y = event.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (ring.current) ring.current.animate({ transform: `translate3d(${x}px,${y}px,0)` }, { duration: 420, fill: "forwards" });
      
      const target = (event.target as HTMLElement).closest(".tilt") as HTMLElement | null;
      if (target) { 
        const box = target.getBoundingClientRect(); 
        const rx = ((event.clientY - box.top) / box.height - .5) * -8; 
        const ry = ((event.clientX - box.left) / box.width - .5) * 8; 
        target.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-5px)`; 
      }

      // Premium agency-style context cursor logic
      const ringEl = ring.current;
      if (ringEl) {
        const label = ringEl.querySelector(".cursor-label") as HTMLElement | null;
        const hoverEl = event.target as HTMLElement;
        let hoverText = "";

        const matchProduct = hoverEl.closest(".product-image, .related-img-link, .hero-poster") as HTMLElement | null;
        const matchWall = hoverEl.closest(".wall-art") as HTMLElement | null;
        const matchAdd = hoverEl.closest(".add-bag") as HTMLElement | null;
        const matchTheme = hoverEl.closest(".theme-toggle") as HTMLElement | null;
        const matchBag = hoverEl.closest(".bag-action") as HTMLElement | null;
        const matchInteract = hoverEl.closest("a, button, [role='button']") as HTMLElement | null;

        if (matchProduct) {
          hoverText = "VIEW";
          if (lastHoveredRef.current !== matchProduct) {
            playMicroSound("hover");
            lastHoveredRef.current = matchProduct;
          }
        } else if (matchWall) {
          hoverText = "DRAG";
          if (lastHoveredRef.current !== matchWall) {
            playMicroSound("hover");
            lastHoveredRef.current = matchWall;
          }
        } else if (matchAdd) {
          hoverText = "ADD";
          if (lastHoveredRef.current !== matchAdd) {
            playMicroSound("hover");
            lastHoveredRef.current = matchAdd;
          }
        } else if (matchTheme) {
          hoverText = "THEME";
          if (lastHoveredRef.current !== matchTheme) {
            playMicroSound("hover");
            lastHoveredRef.current = matchTheme;
          }
        } else if (matchBag) {
          hoverText = "BAG";
          if (lastHoveredRef.current !== matchBag) {
            playMicroSound("hover");
            lastHoveredRef.current = matchBag;
          }
        } else if (matchInteract) {
          const custom = matchInteract.getAttribute("data-cursor");
          hoverText = custom || "LINK";
          if (lastHoveredRef.current !== matchInteract) {
            playMicroSound("tick");
            lastHoveredRef.current = matchInteract;
          }
        } else {
          lastHoveredRef.current = null;
        }

        if (hoverText) {
          ringEl.classList.add("cursor-active");
          if (label) label.innerText = hoverText === "LINK" ? "" : hoverText;
        } else {
          ringEl.classList.remove("cursor-active");
          if (label) label.innerText = "";
        }
      }
    };
    
    const resetTilt = (event: PointerEvent) => { const target = (event.target as HTMLElement).closest(".tilt") as HTMLElement | null; if (target) target.style.transform = ""; };
    const scroll = () => { const max = document.documentElement.scrollHeight - innerHeight; if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`; };
    
    const click = (event: MouseEvent) => {
      // Play a click sound on any active interaction
      const target = event.target as HTMLElement;
      if (target.closest("a, button, [role='button']")) {
        playMicroSound("click");
      }

      const link = target.closest("a") as HTMLAnchorElement | null; 
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || link.target === "_blank" || !link.href.startsWith(location.origin) || link.hash) return; 
      const next = new URL(link.href); 
      if (next.pathname === location.pathname) return; 
      event.preventDefault(); 
      document.body.classList.add("page-leaving"); 
      setTimeout(() => location.assign(link.href), 380); 
    };
    
    addEventListener("pointermove", move); addEventListener("pointerout", resetTilt); addEventListener("scroll", scroll, { passive: true }); document.addEventListener("click", click); scroll();
    return () => { reveal.disconnect(); removeEventListener("pointermove", move); removeEventListener("pointerout", resetTilt); removeEventListener("scroll", scroll); document.removeEventListener("click", click); document.body.classList.remove("motion-ready"); };
  }, [pathname]);

  if (pathname.startsWith("/admin")) return null;
  
  return (
    <>
      {/* Typographic Split Curtain */}
      <div className="page-curtain">
        <div className="curtain-panel curtain-left" />
        <div className="curtain-panel curtain-right" />
        <div className="curtain-logo">MINH HẰNG STUDIO</div>
      </div>
      
      <div className="scroll-progress" ref={progress} />
      <div className="cursor-dot" ref={dot} />
      <div className="cursor-ring" ref={ring}>
        <span className="cursor-label" />
      </div>
      <div className="noise-layer" />
    </>
  );
}
