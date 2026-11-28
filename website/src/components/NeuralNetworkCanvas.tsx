import { useEffect, useRef } from 'react';

interface NeuralNetworkCanvasProps {
  theme: 'dark' | 'light';
}

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  layer: number;
  phase: number;
}

export function NeuralNetworkCanvas({ theme }: NeuralNetworkCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = { x: -9999, y: -9999, active: false };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes: NodePoint[] = [];
    let rafId = 0;
    let isVisible = true;
    let isTabVisible = !document.hidden;

    const getNodeCount = (w: number): number => {
      const cores = navigator.hardwareConcurrency || 4;
      const lowPower = cores <= 4 || w < 640;
      if (w < 480) return 18;
      if (lowPower) return 26;
      if (w < 1024) return 34;
      return 48;
    };

    const seedNodes = (w: number, h: number) => {
      const count = getNodeCount(w);
      const next: NodePoint[] = [];
      // Deterministic pseudo-random distribution so initial paint is balanced
      let seed = 4219;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      const layers = 4;
      for (let i = 0; i < count; i++) {
        const layer = i % layers;
        // Bias gently toward right & periphery on wide screens so headline stays open
        const bandX = ((layer + 0.5) / layers) * w;
        const jitterX = (rand() - 0.5) * (w / layers) * 0.9;
        const x = Math.max(24, Math.min(w - 24, bandX + jitterX));
        const y = 32 + rand() * Math.max(80, h - 64);
        const speed = 0.14 + rand() * 0.18;
        const angle = rand() * Math.PI * 2;
        next.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1.6 + rand() * 1.9,
          layer,
          phase: rand() * Math.PI * 2,
        });
      }
      nodes = next;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedNodes(width, height);
      drawFrame(0);
    };

    const drawFrame = (timeMs: number) => {
      const isDark = themeRef.current === 'dark';
      ctx.clearRect(0, 0, width, height);

      const maxLinkDist = width < 640 ? 132 : 196;
      const pointerRadius = width < 640 ? 140 : 210;

      const primaryRgb = isDark ? '45, 212, 191' : '15, 118, 110';
      const secondaryRgb = isDark ? '56, 189, 248' : '2, 132, 199';
      const neutralRgb = isDark ? '186, 204, 226' : '71, 85, 105';

      // Update positions gently when motion is allowed
      if (!reducedMotion && timeMs > 0) {
        for (const node of nodes) {
          if (pointer.active) {
            const dx = pointer.x - node.x;
            const dy = pointer.y - node.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 4 && distSq < pointerRadius * pointerRadius) {
              const dist = Math.sqrt(distSq);
              const pull = (1 - dist / pointerRadius) * 0.028;
              node.vx += (dx / dist) * pull;
              node.vy += (dy / dist) * pull;
            }
          }

          // Gentle velocity damping so drift stays calm
          const speed = Math.hypot(node.vx, node.vy);
          if (speed > 0.72) {
            node.vx *= 0.96;
            node.vy *= 0.96;
          } else if (speed < 0.16) {
            node.vx *= 1.01;
            node.vy *= 1.01;
          }

          node.x += node.vx;
          node.y += node.vy;

          if (node.x < 16) {
            node.x = 16;
            node.vx = Math.abs(node.vx);
          } else if (node.x > width - 16) {
            node.x = width - 16;
            node.vx = -Math.abs(node.vx);
          }
          if (node.y < 16) {
            node.y = 16;
            node.vy = Math.abs(node.vy);
          } else if (node.y > height - 16) {
            node.y = height - 16;
            node.vy = -Math.abs(node.vy);
          }
        }
      }

      // Draw synaptic edges
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxLinkDist) {
            const proximity = 1 - dist / maxLinkDist;
            let boost = 0;
            if (pointer.active) {
              const mx = (a.x + b.x) * 0.5;
              const my = (a.y + b.y) * 0.5;
              const pd = Math.hypot(pointer.x - mx, pointer.y - my);
              if (pd < pointerRadius) {
                boost = (1 - pd / pointerRadius) * 0.3;
              }
            }
            const baseAlpha = isDark ? 0.28 : 0.22;
            const alpha = Math.min(0.62, proximity * baseAlpha + boost);
            const useAccent = boost > 0.04 || (a.layer + b.layer) % 2 === 0;
            ctx.strokeStyle = `rgba(${useAccent ? primaryRgb : neutralRgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw pointer links subtly
      if (pointer.active) {
        for (const node of nodes) {
          const dist = Math.hypot(pointer.x - node.x, pointer.y - node.y);
          if (dist < pointerRadius * 0.85) {
            const alpha = (1 - dist / (pointerRadius * 0.85)) * (isDark ? 0.34 : 0.26);
            ctx.strokeStyle = `rgba(${secondaryRgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes with subtle soft halo
      for (const node of nodes) {
        const pulse = reducedMotion ? 0.5 : (Math.sin(timeMs * 0.0014 + node.phase) + 1) * 0.5;
        let nearBoost = 0;
        if (pointer.active) {
          const pd = Math.hypot(pointer.x - node.x, pointer.y - node.y);
          if (pd < pointerRadius) {
            nearBoost = 1 - pd / pointerRadius;
          }
        }
        const rgb = node.layer % 2 === 0 ? primaryRgb : secondaryRgb;
        const r = node.radius + nearBoost * 1.4;

        ctx.fillStyle = `rgba(${rgb}, ${((isDark ? 0.14 : 0.1) + pulse * 0.08).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r * 2.5, 0, Math.PI * 2);
        ctx.fill();

        const alpha = (isDark ? 0.48 : 0.42) + pulse * 0.24 + nearBoost * 0.3;
        ctx.fillStyle = `rgba(${rgb}, ${Math.min(0.95, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    let lastDraw = 0;
    const tick = (t: number) => {
      if (!isVisible || !isTabVisible || reducedMotion) {
        rafId = 0;
        return;
      }
      if (t - lastDraw >= 33) {
        lastDraw = t;
        drawFrame(t);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotion || rafId || !isVisible || !isTabVisible) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        pointer.x = x;
        pointer.y = y;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    resize();
    startLoop();

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(canvas);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stopLoop();
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Re-paint static frame on theme toggle when reduced motion is active
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      window.dispatchEvent(new Event('resize'));
    }
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="hero-neural-canvas"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-90"
    />
  );
}
