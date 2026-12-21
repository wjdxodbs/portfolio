"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./SectionHeader.module.css";

// 섹션 헤더 오른쪽 선. 화면에 들어오면 왼쪽부터 한 번 그려진다.
// 이 선만 클라이언트로 두어 SectionHeader(제목)는 서버 컴포넌트로 남고 첫 화면부터 보인다
export default function SectionRule() {
  const ref = useRef<HTMLDivElement>(null);
  const [isDrawn, setIsDrawn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // 선이 화면 아래 10% 선을 넘는 순간 그린다
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsDrawn(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${styles.rule} ${isDrawn ? styles.drawn : ""}`}
    />
  );
}
