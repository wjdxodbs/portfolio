"use client";

import { useEffect, useState } from "react";
import styles from "./Hero.module.css";

// Hero.module.css 헤드라인 줄 올림(var(--transition-slower) = 0.9s)과 같이 끝나게 맞춘다
const DURATION = 900;

export default function HeroStats() {
  const [counts, setCounts] = useState([0, 0]);

  useEffect(() => {
    // 모션 줄이기 설정이면 세지 않고 최종 값을 바로 보인다
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCounts([6, 2]);
      return;
    }

    const start = performance.now();

    let frameId = requestAnimationFrame(function tick(now: number) {
      const progress = Math.min((now - start) / DURATION, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      setCounts([Math.round(eased * 6), Math.round(eased * 2)]);

      if (progress < 1) frameId = requestAnimationFrame(tick);
    });

    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <dl className={styles.stats}>
      <div>
        <dt className={styles.statLabel}>Projects</dt>
        <dd className={styles.statNum}>{counts[0]}+</dd>
      </div>
      <div>
        <dt className={styles.statLabel}>Awards</dt>
        <dd className={styles.statNum}>{counts[1]}+</dd>
      </div>
      <div>
        <dt className={styles.statLabel}>Curiosity</dt>
        <dd className={styles.statNum}>∞</dd>
      </div>
    </dl>
  );
}
