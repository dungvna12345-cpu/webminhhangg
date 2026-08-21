"use client";

import { useEffect, useRef } from "react";

export default function InteractiveCanvasBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: -1000, y: -1000, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    // Particle class
    class Particle {
      x: number;
      y: number;
      ax: number; // anchor X
      ay: number; // anchor Y
      vx: number;
      vy: number;
      size: number;
      color: string;

      constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.ax = x;
        this.ay = y;
        this.vx = 0;
        this.vy = 0;
        this.size = Math.random() * 2 + 1;
        this.color = "";
      }

      update(theme: string, mx: number, my: number, active: boolean) {
        // Force back to anchor
        const dxAnchor = this.ax - this.x;
        const dyAnchor = this.ay - this.y;
        this.vx += dxAnchor * 0.03;
        this.vy += dyAnchor * 0.03;

        // Force from mouse
        if (active) {
          const dxMouse = mx - this.x;
          const dyMouse = my - this.y;
          const dist = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
          if (dist < 130) {
            // Push away
            const force = (130 - dist) / 130;
            const angle = Math.atan2(dyMouse, dxMouse);
            this.vx -= Math.cos(angle) * force * 4;
            this.vy -= Math.sin(angle) * force * 4;
          }
        }

        // Friction & move
        this.vx *= 0.92;
        this.vy *= 0.92;
        this.x += this.vx;
        this.y += this.vy;

        // Get color based on theme
        this.color = theme === "dark" 
          ? `rgba(217, 255, 54, ${Math.max(0.08, 0.45 - Math.abs(this.vx) * 0.15)})`
          : `rgba(16, 16, 16, ${Math.max(0.06, 0.35 - Math.abs(this.vx) * 0.1)})`;
      }

      draw(c: CanvasRenderingContext2D) {
        c.beginPath();
        c.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        c.fillStyle = this.color;
        c.fill();
      }
    }

    let particles: Particle[] = [];

    const init = () => {
      width = canvas.width = canvas.clientWidth;
      height = canvas.height = canvas.clientHeight;
      particles = [];

      // Create a grid of points
      const gap = 38;
      for (let x = gap / 2; x < width; x += gap) {
        for (let y = gap / 2; y < height; y += gap) {
          // add slight randomness
          particles.push(new Particle(x + (Math.random() - 0.5) * 8, y + (Math.random() - 0.5) * 8));
        }
      }
    };

    init();

    const handleResize = () => {
      init();
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current.x = e.clientX - rect.left;
      mouse.current.y = e.clientY - rect.top;
      mouse.current.active = true;
    };

    const handlePointerLeave = () => {
      mouse.current.active = false;
    };

    window.addEventListener("resize", handleResize);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerleave", handlePointerLeave);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Get current theme from DOM
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      const theme = isDark ? "dark" : "light";

      // Draw background network lines for nearby particles
      ctx.lineWidth = 0.5;

      particles.forEach((p, idx) => {
        p.update(theme, mouse.current.x, mouse.current.y, mouse.current.active);
        p.draw(ctx);

        // draw connections to immediate next particles to create dynamic web mesh
        if (idx % 4 === 0 && idx < particles.length - 1) {
          const next = particles[idx + 1];
          const dx = next.x - p.x;
          const dy = next.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 55) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(next.x, next.y);
            ctx.strokeStyle = theme === "dark" 
              ? `rgba(217, 255, 54, ${0.05 * (1 - dist / 55)})`
              : `rgba(16, 16, 16, ${0.04 * (1 - dist / 55)})`;
            ctx.stroke();
          }
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      if (canvas) {
        canvas.removeEventListener("pointermove", handlePointerMove);
        canvas.removeEventListener("pointerleave", handlePointerLeave);
      }
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "auto",
        zIndex: 1,
        opacity: 0.85
      }}
    />
  );
}
