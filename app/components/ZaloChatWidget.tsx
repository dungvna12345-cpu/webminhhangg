"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Floating Zalo Chat Widget
 * Premium floating chat bubble with:
 * - Pulsing glow ring animation
 * - Expand-on-hover with message preview
 * - Slide-in entrance animation
 * - Tooltip with typing indicator
 */
export default function ZaloChatWidget({ zaloNumber = "84901234567", designerName = "Hằng" }: { zaloNumber?: string; designerName?: string }) {
  const [expanded, setExpanded] = useState(false);
  const [visible, setVisible] = useState(false);
  const [typingDots, setTypingDots] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  // Slide in after 2s
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 2000);
    return () => clearTimeout(t);
  }, []);

  // Typing animation
  useEffect(() => {
    if (expanded) {
      timerRef.current = setInterval(() => setTypingDots(v => (v + 1) % 4), 400);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [expanded]);

  const openZalo = () => {
    window.open(`https://zalo.me/${zaloNumber}?text=${encodeURIComponent(`Xin chào ${designerName}, mình muốn được tư vấn về art print.`)}`, "_blank");
  };

  return (
    <div className={`zalo-widget ${visible ? "zalo-visible" : ""}`}>
      {/* Expanded card */}
      {expanded && (
        <div className="zalo-card" onClick={openZalo}>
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
              <span className="zalo-typing-dot" style={{ animationDelay: "0ms" }} />
              <span className="zalo-typing-dot" style={{ animationDelay: "150ms" }} />
              <span className="zalo-typing-dot" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
          <div className="zalo-card-footer">
            <span>Nhắn tin qua Zalo</span>
            <span>↗</span>
          </div>
        </div>
      )}

      {/* Floating button */}
      <button
        className="zalo-fab"
        onClick={() => expanded ? openZalo() : setExpanded(true)}
        aria-label="Chat qua Zalo"
      >
        <span className="zalo-pulse-ring" />
        <span className="zalo-pulse-ring zalo-pulse-ring-2" />
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        {!expanded && <span className="zalo-badge">1</span>}
      </button>
    </div>
  );
}
