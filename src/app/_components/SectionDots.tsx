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

  // #링크가 만든 방문 기록에는 Next의 상태가 없어서, 다른 페이지에 갔다가 뒤로 오면 주소만 바뀌고 화면은 그대로다.
  // replaceState에 주소까지 넘기면 Next가 지금 기록에 상태를 채운다. 주소를 빼면 채우지 않아 뒤로 올 때 새로고침된다
  useEffect(() => {
    const fillHistoryState = (e: PopStateEvent) => {
      if (e.state !== null) return;
      window.history.replaceState(null, "", window.location.href);
    };
    window.addEventListener("popstate", fillHistoryState);
    return () => window.removeEventListener("popstate", fillHistoryState);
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
