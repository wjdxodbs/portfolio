"use client";

import { Component, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import BadgeCard from "./BadgeCard";
import styles from "./BadgeCanvas.module.css";

// three.js와 물리 엔진은 무거워서 첫 번들에서 빼고, 텍스트가 뜬 뒤에 불러온다
const BadgeScene = dynamic(() => import("./BadgeScene"), { ssr: false });

// 태블릿 이상에서만 사원증을 띄운다. 폰은 작은 화면에서 약 1MB를 받을 이유가 없고 글만으로 충분하다.
// Hero.module.css의 (max-width: 768px)와 정확히 반대 조건이어야 한다
const WEBGL_QUERY = "not all and (max-width: 768px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(WEBGL_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

interface FallbackBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

// WebGL 컨텍스트 생성 실패, 물리 엔진 WASM·청크 로드 실패가 페이지 전체를 깨지 않고 CSS 사원증으로 바뀌게 한다
class FallbackBoundary extends Component<
  FallbackBoundaryProps,
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function BadgeCanvas() {
  const isWide = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WEBGL_QUERY).matches,
    () => false,
  );

  if (!isWide) return null;

  return (
    <FallbackBoundary
      fallback={
        <div className={styles.fallback}>
          <BadgeCard />
        </div>
      }
    >
      <div className={styles.canvas} aria-hidden="true">
        <BadgeScene />
      </div>
    </FallbackBoundary>
  );
}
