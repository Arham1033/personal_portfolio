"use client";

import { useEffect, useRef, useState } from "react";

// Drag left/right to spin the picture a full 360 degrees.
// Put your own picture at public/character.png (a transparent PNG looks best).
// Until then, the placeholder picture is shown.
const IMAGE_SRC = "/character.png";
const FALLBACK_SRC = "/about-hero.jpg";

export default function CharacterSpin({ className = "" }) {
  const spinRef = useRef(null);
  const [src, setSrc] = useState(IMAGE_SRC);

  useEffect(() => {
    const el = spinRef.current;
    if (!el) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let angle = 0;
    let velocity = reduce ? 0 : 0.35; // degrees per frame, slow idle spin
    let dragging = false;
    let lastX = 0;
    let raf = 0;
    let visible = true;

    const frame = () => {
      if (visible) {
        if (!dragging) {
          // ease back toward the idle speed after a flick
          const idle = reduce ? 0 : 0.35;
          velocity += (idle - velocity) * 0.03;
          angle += velocity;
        }
        el.style.transform = `rotateY(${angle}deg)`;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const parent = el.parentElement;
    const down = (e) => {
      dragging = true;
      lastX = e.clientX;
      parent.setPointerCapture?.(e.pointerId);
    };
    const move = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      angle += dx * 0.6;
      velocity = dx * 0.6;
    };
    const up = () => {
      dragging = false;
    };
    parent.addEventListener("pointerdown", down);
    parent.addEventListener("pointermove", move);
    parent.addEventListener("pointerup", up);
    parent.addEventListener("pointercancel", up);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(parent);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      parent.removeEventListener("pointerdown", down);
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerup", up);
      parent.removeEventListener("pointercancel", up);
    };
  }, []);

  const face =
    "absolute inset-0 h-full w-full object-contain drop-shadow-[0_25px_35px_rgba(122,31,43,0.35)]";

  return (
    <div
      className={`relative mx-auto select-none cursor-grab active:cursor-grabbing ${className}`}
      style={{ perspective: "1100px", touchAction: "pan-y" }}
    >
      <div
        ref={spinRef}
        className="relative h-full w-full"
        style={{ transformStyle: "preserve-3d" }}
      >
        <img
          src={src}
          alt="Arham's character, drag to rotate"
          draggable={false}
          onError={() => setSrc(FALLBACK_SRC)}
          className={face}
          style={{ backfaceVisibility: "hidden" }}
        />
        <img
          src={src}
          alt=""
          aria-hidden="true"
          draggable={false}
          className={`${face} brightness-75`}
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        />
      </div>
      <span className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full bg-ink/80 px-3 py-1 text-xs text-ivory">
        Drag to rotate
      </span>
    </div>
  );
}
