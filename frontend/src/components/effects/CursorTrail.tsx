"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  size: number;
  color: string;
  twinkleSpeed: number;
  phase: number;
}

const COLORS = ["#C9A84C", "#F5E6C8", "#FFFFFF", "#BFDFFF"]; // Added white for extra sparkle

export default function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number>();
  const lastMousePos = useRef({ x: 0, y: 0 });
  const isMoving = useRef(false);

  useEffect(() => {
    // Respect prefers-reduced-motion
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    // Detect touch devices to disable
    if ("ontouchstart" in window || navigator.maxTouchPoints > 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const createParticle = (x: number, y: number) => {
      // Increased density for a thicker trail
      if (Math.random() > 0.8) return; // 20% chance to skip for very thick trail

      const durationMs = 800 + Math.random() * 600; // 0.8 - 1.4 seconds
      const fps = 60;
      const totalFrames = (durationMs / 1000) * fps;
      
      particlesRef.current.push({
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * 0.8, // Slightly more horizontal drift
        vy: Math.random() * -0.8 - 0.2, // Slightly more upward drift
        life: 1,
        decay: 1 / totalFrames,
        size: 1.5 + Math.random() * 4, // 1.5px - 5.5px
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        twinkleSpeed: 0.005 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
      });
    };

    const handleMouseMove = (e: MouseEvent) => {
      lastMousePos.current = { x: e.clientX, y: e.clientY };
      isMoving.current = true;
    };

    window.addEventListener("mousemove", handleMouseMove);

    // Stop creating particles when mouse stops
    const checkMouseMovement = setInterval(() => {
      isMoving.current = false;
    }, 100);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (isMoving.current) {
        // Spawn 1-2 particles per frame when moving
        createParticle(lastMousePos.current.x, lastMousePos.current.y);
        if (Math.random() > 0.5) {
          createParticle(lastMousePos.current.x, lastMousePos.current.y);
        }
      }

      const now = Date.now();

      particlesRef.current = particlesRef.current.filter((p) => {
        p.life -= p.decay;
        if (p.life <= 0) return false;

        p.x += p.vx;
        p.y += p.vy;

        // Calculate twinkle effect
        const twinkle = 0.3 + 0.7 * Math.abs(Math.sin(now * p.twinkleSpeed + p.phase));
        
        ctx.globalAlpha = p.life * twinkle;
        ctx.fillStyle = p.color;
        
        // Soft glowing circle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
        ctx.fill();

        // Add extra glow effect for bigger particles
        ctx.shadowBlur = p.size > 3 ? 15 : 8;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.shadowBlur = 0; // Reset for performance

        return true;
      });

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", handleMouseMove);
      clearInterval(checkMouseMovement);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 9998, // Just below ClickSpark if it's 9999
      }}
    />
  );
}
