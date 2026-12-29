"use client";

import { useEffect, useState } from "react";
import styles from "./SectionDots.module.css";

const SECTIONS = [
  { id: "hero", label: "Intro" },
  { id: "stack", label: "Stack" },
  { id: "experience", label: "Experience" },
];

export default function SectionDots() {
  const [activeId, setActiveId] = useState("hero");
  // 툴팁이 본문을 덮을 수 있어, 커서나 포커스를 옮기지 않고도 Esc로 닫게 한다
  const [isLabelClosed, setIsLabelClosed] = useState(false);

  useEffect(() => {
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsLabelClosed(true);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, []);

  const reopenLabel = () => setIsLabelClosed(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <nav className={styles.dots} aria-label="섹션">
      {SECTIONS.map(({ id, label }) => (
        <a
          key={id}
          href={`#${id}`}
          className={`${styles.dot} ${activeId === id ? styles.active : ""}`}
          aria-label={`${label} 섹션으로 이동`}
          aria-current={activeId === id ? "location" : undefined}
          onMouseEnter={reopenLabel}
          onFocus={reopenLabel}
        >
          {!isLabelClosed && <span className={styles.label}>{label}</span>}
        </a>
      ))}
    </nav>
  );
}
