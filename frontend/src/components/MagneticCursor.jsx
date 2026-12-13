import { useEffect, useRef, useState } from 'react';

export default function MagneticCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReducedMotion) return;

    setEnabled(true);

    const mouse = { x: -100, y: -100 };
    const ring = { x: -100, y: -100, scale: 1 };
    let targetScale = 1;
    let visible = false;
    let rafId;

    const handleMouseMove = (e) => {
      visible = true;
      mouse.x = e.clientX;
      mouse.y = e.clientY;

      const interactive = e.target.closest('a, button, [role="button"]');
      if (interactive) {
        const rect = interactive.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        // Subtle magnetic pull toward element center
        mouse.x = e.clientX + (centerX - e.clientX) * 0.28;
        mouse.y = e.clientY + (centerY - e.clientY) * 0.28;
        targetScale = 1.45;
      } else {
        targetScale = 1;
      }

      if (dotRef.current) {
        dotRef.current.style.opacity = '1';
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      }
    };

    const handleMouseLeave = () => {
      visible = false;
      if (dotRef.current) dotRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
    };

    const animate = () => {
      ring.x += (mouse.x - ring.x) * 0.18;
      ring.y += (mouse.y - ring.y) * 0.18;
      ring.scale += (targetScale - ring.scale) * 0.18;

      if (ringRef.current && visible) {
        ringRef.current.style.opacity = '1';
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%) scale(${ring.scale})`;
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      {/* Outer Magnetic Pink Ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-9 w-9 rounded-full border-2 border-[#ec4899]/80 bg-[#d91b8f]/10 opacity-0 shadow-[0_0_24px_rgba(236,72,153,0.45)] transition-opacity duration-200"
      />
      {/* Inner Pink Core Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-2.5 w-2.5 rounded-full bg-[#ec4899] opacity-0 shadow-[0_0_12px_#ec4899] transition-opacity duration-200"
      />
    </>
  );
}
