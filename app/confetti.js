"use client";

import { useEffect, useState } from "react";

export default function ConfettiOnLoad() {
  const [Confetti, setConfetti] = useState(null);
  const [size, setSize] = useState(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    // Import sob demanda: a biblioteca sai do bundle inicial e nem é baixada
    // por quem prefere movimento reduzido.
    let cancelled = false;
    import("react-confetti").then((module) => {
      if (!cancelled) setConfetti(() => module.default);
    });

    function updateSize() {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    }

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  if (!Confetti || !size) {
    return null;
  }

  return (
    <Confetti
      width={size.width}
      height={size.height}
      recycle={false}
      onConfettiComplete={() => setConfetti(null)}
      style={{ position: "fixed", inset: 0, pointerEvents: "none" }}
    />
  );
}
