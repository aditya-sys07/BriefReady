import { useReducedMotion } from 'motion/react';
import { RefObject, useEffect, useRef } from 'react';
import {
  DEFAULT_MESH_CONFIG,
  MeshCursor,
  renderMeshBuffer,
  stepMeshCursor,
} from '../utils/meshField';

interface HeroMeshCanvasProps {
  containerRef: RefObject<HTMLElement | null>;
}

export function HeroMeshCanvas({ containerRef }: HeroMeshCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Smooth offscreen fluid shader buffer upscaled with high-quality bilinear filtering
    // (produces velvety Stripe-style liquid silk light folds at effortless 60fps on any device)
    const bufW = DEFAULT_MESH_CONFIG.bufferWidth;
    const bufH = DEFAULT_MESH_CONFIG.bufferHeight;
    const offscreen = document.createElement('canvas');
    offscreen.width = bufW;
    offscreen.height = bufH;
    const offCtx = offscreen.getContext('2d');
    if (!offCtx) return;

    const imageData = offCtx.createImageData(bufW, bufH);

    let width = container.clientWidth;
    let height = container.clientHeight;

    const rawCursor = { u: 0.5, v: 0.35, active: false };
    const smoothCursor: MeshCursor = { u: 0.5, v: 0.35, active: false, strength: 0 };

    let isVisible = true;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsedSec = 1.6; // Start mid-swell for an immediate lush editorial first paint
    let lastCursorState = 'idle';

    const resize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      if (width <= 0 || height <= 0) return;
      // Display canvas uses CSS-pixel resolution since the silk mesh is soft atmospheric light
      canvas.width = Math.max(1, Math.round(width * 0.5));
      canvas.height = Math.max(1, Math.round(height * 0.5));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    const drawFrame = (now: number) => {
      const dtMs = Math.min(48, Math.max(8, now - lastTime));
      lastTime = now;
      const dtScale = dtMs / 16.67;

      if (!prefersReducedMotion) {
        elapsedSec += dtMs * 0.001;
        stepMeshCursor(smoothCursor, rawCursor, dtScale);
      }

      const nextCursorState = smoothCursor.strength > 0.12 ? 'active' : 'idle';
      if (nextCursorState !== lastCursorState) {
        lastCursorState = nextCursorState;
        canvas.setAttribute('data-mesh-cursor', nextCursorState);
      }

      renderMeshBuffer(
        imageData.data,
        bufW,
        bufH,
        elapsedSec,
        smoothCursor,
        DEFAULT_MESH_CONFIG
      );
      offCtx.putImageData(imageData, 0, 0);

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(offscreen, 0, 0, canvas.width, canvas.height);

      // Subtle architectural light-caustic diagonal sheen gliding across the silk folds
      const causticX =
        canvas.width * (0.28 + 0.44 * (0.5 + 0.5 * Math.sin(elapsedSec * 0.24)));
      const causticGrad = ctx.createRadialGradient(
        causticX,
        canvas.height * 0.18,
        0,
        causticX,
        canvas.height * 0.18,
        canvas.width * 0.52
      );
      causticGrad.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
      causticGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.08)');
      causticGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = causticGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    const tick = (now: number) => {
      if (!isVisible) return;
      drawFrame(now);
      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const updatePointerFromClient = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      const inside =
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom;

      if (inside && rect.width > 0 && rect.height > 0) {
        rawCursor.u = (clientX - rect.left) / rect.width;
        rawCursor.v = (clientY - rect.top) / rect.height;
        rawCursor.active = true;
      } else {
        rawCursor.active = false;
      }

      if (prefersReducedMotion && isVisible) {
        drawFrame(performance.now());
      }
    };

    const handlePointerMove = (e: PointerEvent | MouseEvent) => {
      if ('pointerType' in e && e.pointerType === 'touch') return;
      updatePointerFromClient(e.clientX, e.clientY);
    };

    const handleDocLeave = () => {
      rawCursor.active = false;
    };

    resize();

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (prefersReducedMotion) {
        drawFrame(performance.now());
      }
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries[0]?.isIntersecting ?? true;
        if (nextVisible && !isVisible) {
          isVisible = true;
          lastTime = performance.now();
          if (!prefersReducedMotion) {
            rafId = window.requestAnimationFrame(tick);
          } else {
            drawFrame(performance.now());
          }
        } else if (!nextVisible && isVisible) {
          isVisible = false;
          window.cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleDocLeave);

    if (prefersReducedMotion) {
      drawFrame(performance.now());
    } else {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('mousemove', handlePointerMove);
      document.removeEventListener('mouseleave', handleDocLeave);
    };
  }, [containerRef, prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="hero-mesh-canvas"
      data-mesh-cursor="idle"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
