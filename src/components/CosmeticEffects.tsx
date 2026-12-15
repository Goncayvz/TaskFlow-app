import { useEffect, useRef, useState } from "react";
import { useProgression } from "../context/ProgressionContext";
import { STORE_ITEMS } from "../data/storeItems";
import "../styles/cosmetic-effects.css";

type PointerSpot = { x: number; y: number; stamp: number };

export function CursorEffectLayer() {
  const { activeStoreItems } = useProgression();
  const activeEffect = STORE_ITEMS.find((item) => item.id === activeStoreItems["cursor-effects"]);
  const [spot, setSpot] = useState<PointerSpot | null>(null);
  const [motionReduced, setMotionReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const lastUpdate = useRef(Number.NEGATIVE_INFINITY);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotionReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!activeEffect || motionReduced || !window.matchMedia("(pointer: fine)").matches) {
      setSpot(null);
      return;
    }
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const now = performance.now();
      if (now - lastUpdate.current < 70) return;
      lastUpdate.current = now;
      setSpot({ x: event.clientX, y: event.clientY, stamp: now });
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [activeEffect, motionReduced]);

  if (!activeEffect || !spot) return null;
  return <div key={spot.stamp} aria-hidden="true" className={`cursor-effect-layer cursor-effect--${activeEffect.visualKey}`} style={{ left: spot.x, top: spot.y }}>
    <i /><i /><i /><i />
  </div>;
}

export function XpRewardEffect() {
  const { totalEarnedXp, activeStoreItems } = useProgression();
  const activeEffect = STORE_ITEMS.find((item) => item.id === activeStoreItems["xp-effects"]);
  const lastXp = useRef<number | null>(null);
  const [burst, setBurst] = useState<{ id: number; levelUp: boolean } | null>(null);

  useEffect(() => {
    if (lastXp.current === null) {
      lastXp.current = totalEarnedXp;
      return;
    }
    const previous = lastXp.current;
    lastXp.current = totalEarnedXp;
    if (totalEarnedXp <= previous || !activeEffect || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setBurst({ id: Date.now(), levelUp: Math.floor(totalEarnedXp / 500) > Math.floor(previous / 500) });
    const timer = window.setTimeout(() => setBurst(null), 1600);
    return () => window.clearTimeout(timer);
  }, [activeEffect, totalEarnedXp]);

  if (!activeEffect || !burst) return null;
  return <div key={burst.id} aria-hidden="true" className={`xp-effect-layer xp-effect--${activeEffect.visualKey}`}>
    <span className="xp-effect__ring" /><span className="xp-effect__star">✦</span>
    {burst.levelUp && <span className="xp-effect__level">LEVEL UP</span>}
  </div>;
}
