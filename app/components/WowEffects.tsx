"use client";

import { useEffect, useRef, useState, useCallback } from "react";

/**
 * Floating Zalo Chat Widget
 * - Pulsing glow ring animation
 * - Expand on click with chat preview
 * - Slide-in entrance animation  
 * - Typing indicator dots
 * - Auto-greeting after delay
 */
export default function ZaloChatWidget({ zaloNumber = "84901234567", designerName = "Hằng" }: { zaloNumber?: string; designerName?: string }) {
  const [expanded, setExpanded] = useState(false);
  const [visible, setVisible] = useState(false);
  const [greeted, setGreeted] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setVisible(true), 2500);
    const t2 = setTimeout(() => setGreeted(true), 6000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const openZalo = () => {
    window.open(`https://zalo.me/${zaloNumber}?text=${encodeURIComponent(`Xin chào ${designerName}, mình muốn được tư vấn về art print.`)}`, "_blank");
  };

  return (
    <div className={`zalo-widget ${visible ? "zalo-visible" : ""}`}>
      {expanded && (
        <div className="zalo-card">
          <div className="zalo-card-header">
            <div className="zalo-avatar">MH</div>
            <div>
              <strong>M/H Studio</strong>
              <span className="zalo-online">● Online now</span>
            </div>
            <button className="zalo-close" onClick={(e) => { e.stopPropagation(); setExpanded(false); }}>×</button>
          </div>
          <div className="zalo-card-body">
            <div className="zalo-msg zalo-msg-them">
              <p>Chào bạn! Mình là {designerName} từ M/H Studio 👋</p>
            </div>
            <div className="zalo-msg zalo-msg-them">
              <p>Bạn đang tìm art print cho không gian nào?</p>
            </div>
            <div className="zalo-typing">
              <span className="zalo-typing-dot" />
              <span className="zalo-typing-dot" />
              <span className="zalo-typing-dot" />
            </div>
          </div>
          <button className="zalo-card-footer" onClick={openZalo}>
            <span>Nhắn tin qua Zalo</span>
            <span>↗</span>
          </button>
        </div>
      )}

      <button
        className="zalo-fab"
        onClick={() => expanded ? openZalo() : setExpanded(true)}
        aria-label="Chat qua Zalo"
      >
        <span className="zalo-pulse-ring" />
        <span className="zalo-pulse-ring zalo-pulse-ring-2" />
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        {!expanded && greeted && <span className="zalo-badge">1</span>}
      </button>
    </div>
  );
}

/**
 * Scroll-Triggered Counter Animation
 * Numbers count up from 0 when scrolled into view
 */
export function AnimatedCounter({ target, suffix = "", duration = 2000 }: { target: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !started) {
        setStarted(true);
        obs.disconnect();
      }
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    const startTime = performance.now();
    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [started, target, duration]);

  return <span ref={ref}>{value}{suffix}</span>;
}

/**
 * Magnetic Button — attracts toward cursor on hover
 */
export function MagneticButton({ children, className = "", onClick, href, target: linkTarget, style, "aria-label": ariaLabel, "data-cursor": dataCursor }: {
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
  href?: string;
  target?: string;
  style?: React.CSSProperties;
  "aria-label"?: string;
  "data-cursor"?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  
  const handleMove = useCallback((e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
  }, []);

  const handleLeave = useCallback(() => {
    const el = ref.current;
    if (el) el.style.transform = "";
  }, []);

  const Tag = href ? "a" : "button";
  const props: any = {
    ref,
    className: `magnetic-btn ${className}`,
    onMouseMove: handleMove,
    onMouseLeave: handleLeave,
    style: { ...style, transition: "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)" },
    "aria-label": ariaLabel,
    "data-cursor": dataCursor,
  };
  if (href) { props.href = href; props.target = linkTarget; }
  else { props.onClick = onClick; }

  return <Tag {...props}>{children}</Tag>;
}

/**
 * Smooth Scroll-To-Top Button
 * Appears after scrolling down, with smooth circular progress ring
 */
export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? window.scrollY / max : 0;
      setProgress(pct);
      setVisible(window.scrollY > 600);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const circumference = 2 * Math.PI * 18;
  const offset = circumference - progress * circumference;

  return (
    <button
      className={`scroll-top-btn ${visible ? "scroll-top-visible" : ""}`}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Scroll to top"
    >
      <svg width="44" height="44" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="2" />
        <circle
          cx="22" cy="22" r="18" fill="none" stroke="var(--accent)" strokeWidth="2.5"
          strokeDasharray={circumference} strokeDashoffset={offset}
          transform="rotate(-90 22 22)" strokeLinecap="round"
        />
      </svg>
      <span className="scroll-top-arrow">↑</span>
    </button>
  );
}

/**
 * Image Comparison Slider — Before/After artwork views
 */
export function ImageCompareSlider({ before, after, height = 400 }: { before: React.ReactNode; after: React.ReactNode; height?: number }) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const handleMove = useCallback((clientX: number) => {
    if (!dragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setPosition(pct);
  }, []);

  useEffect(() => {
    const up = () => { dragging.current = false; };
    const move = (e: MouseEvent) => handleMove(e.clientX);
    const touchMove = (e: TouchEvent) => handleMove(e.touches[0].clientX);
    window.addEventListener("mouseup", up);
    window.addEventListener("mousemove", move);
    window.addEventListener("touchend", up);
    window.addEventListener("touchmove", touchMove);
    return () => {
      window.removeEventListener("mouseup", up);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("touchend", up);
      window.removeEventListener("touchmove", touchMove);
    };
  }, [handleMove]);

  return (
    <div
      ref={containerRef}
      className="img-compare"
      style={{ height, position: "relative", overflow: "hidden", cursor: "col-resize" }}
      onMouseDown={() => { dragging.current = true; }}
      onTouchStart={() => { dragging.current = true; }}
    >
      <div className="img-compare-layer" style={{ position: "absolute", inset: 0 }}>{after}</div>
      <div className="img-compare-layer" style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - position}% 0 0)` }}>{before}</div>
      <div className="img-compare-handle" style={{ position: "absolute", left: `${position}%`, top: 0, bottom: 0, width: "3px", background: "var(--accent)", transform: "translateX(-50%)", zIndex: 5 }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: "36px", height: "36px", borderRadius: "50%", background: "var(--accent)", display: "grid", placeContent: "center", fontSize: "14px", fontWeight: 900, boxShadow: "0 4px 15px rgba(0,0,0,0.3)" }}>⇔</div>
      </div>
    </div>
  );
}

/**
 * Parallax Section — content moves at different speed during scroll
 */
export function ParallaxSection({ children, speed = 0.3, className = "" }: { children: React.ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handleScroll = () => {
      const rect = el.getBoundingClientRect();
      const visible = rect.top < window.innerHeight && rect.bottom > 0;
      if (visible) {
        const offset = (window.innerHeight / 2 - rect.top - rect.height / 2) * speed;
        el.style.transform = `translateY(${offset}px)`;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [speed]);

  return <div ref={ref} className={`parallax-section ${className}`} style={{ willChange: "transform" }}>{children}</div>;
}

/**
 * Text Scramble Effect — text scrambles before resolving
 */
export function TextScramble({ text, className = "" }: { text: string; className?: string }) {
  const [display, setDisplay] = useState("");
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const chars = "▓░▒█▀▄▐▌■□●○";

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !started) {
        setStarted(true);
        obs.disconnect();
      }
    }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    let frame = 0;
    const totalFrames = 25;
    const interval = setInterval(() => {
      frame++;
      const progress = frame / totalFrames;
      const resolved = Math.floor(progress * text.length);
      let result = text.slice(0, resolved);
      for (let i = resolved; i < text.length; i++) {
        if (text[i] === " ") result += " ";
        else result += chars[Math.floor(Math.random() * chars.length)];
      }
      setDisplay(result);
      if (frame >= totalFrames) { clearInterval(interval); setDisplay(text); }
    }, 35);
    return () => clearInterval(interval);
  }, [started, text]);

  return <span ref={ref} className={`text-scramble ${className}`}>{display || text}</span>;
}

/**
 * Staggered Reveal — children animate in one by one
 */
export function StaggerReveal({ children, className = "", stagger = 120 }: { children: React.ReactNode; className?: string; stagger?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        setRevealed(true);
        obs.disconnect();
      }
    }, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className={`stagger-reveal ${revealed ? "stagger-active" : ""} ${className}`} style={{ "--stagger-delay": `${stagger}ms` } as React.CSSProperties}>
      {children}
    </div>
  );
}

/**
 * Premium Loading Screen — shows on first visit
 */
export function LoadingScreen() {
  const [done, setDone] = useState(false);
  const [hide, setHide] = useState(false);

  useEffect(() => {
    // Check if already shown this session
    if (sessionStorage.getItem("mh-loaded")) {
      setDone(true);
      setHide(true);
      return;
    }
    const t1 = setTimeout(() => setDone(true), 2200);
    const t2 = setTimeout(() => {
      setHide(true);
      sessionStorage.setItem("mh-loaded", "1");
    }, 2800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (hide) return null;

  return (
    <div className={`loading-screen ${done ? "loading-done" : ""}`}>
      <div className="loading-content">
        <div className="loading-logo">M/H</div>
        <div className="loading-bar">
          <div className="loading-bar-fill" />
        </div>
        <div className="loading-text">MINH HẰNG STUDIO</div>
      </div>
    </div>
  );
}
