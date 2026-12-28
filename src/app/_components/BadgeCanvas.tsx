"use client";

import { Component, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import { getImageProps } from "next/image";
import BadgeCard from "./BadgeCard";
import styles from "./BadgeCanvas.module.css";

// three.js와 물리 엔진은 무거워서 첫 번들에서 빼고, 텍스트가 뜬 뒤에 불러온다
const BadgeScene = dynamic(() => import("./BadgeScene"), { ssr: false });

// 태블릿 이상에서만 사원증을 띄운다. 폰은 작은 화면에서 약 1MB를 받을 이유가 없고 글만으로 충분하다.
// Hero.module.css·BadgeCanvas.module.css의 (max-width: 768px)와 정확히 반대 조건이어야 한다
const WEBGL_QUERY = "not all and (max-width: 768px)";

// 폰에서는 숨겨진 lazy 이미지도 받아 가서(Chromium 측정), <picture>로 폰에서는 요청 없는 빈 이미지를 고르게 한다
const { props: posterProps } = getImageProps({
  src: "/badge-poster.webp",
  alt: "",
  width: 300,
  height: 666,
  unoptimized: true,
});
const EMPTY_IMAGE =
  "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(WEBGL_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

interface FallbackBoundaryProps {
  onError: () => void;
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

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type BadgeStatus = "loading" | "ready" | "failed";

export default function BadgeCanvas() {
  const isWide = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WEBGL_QUERY).matches,
    () => false,
  );
  const [status, setStatus] = useState<BadgeStatus>("loading");
  // 폰 폭으로 줄었다 돌아오면 BadgeScene을 새로 띄우므로, 그동안 자리채움 이미지가 다시 보이게 처음 상태로 돌린다
  const [prevWide, setPrevWide] = useState(isWide);
  if (isWide !== prevWide) {
    setPrevWide(isWide);
    if (!isWide) setStatus("loading");
  }

  return (
    <>
      {/* 멈춰 있는 3D 사원증을 줄까지 찍어 둔 이미지. 서버 HTML에 들어 있어 약 1MB의 3D가 뜨기 전부터
          같은 모습으로 자리를 채우고, 3D가 그려지면 걷힌다. 사원증 내용·모양을 바꾸면 다시 찍어야 한다(CLAUDE.md) */}
      {/* 이미지는 lazy(getImageProps 기본값)라 레이아웃이 끝나야 요청을 시작한다.
          3D를 띄우는 폭에서만 HTML 머리에서 미리 받아 첫 화면과 함께 보이게 한다(React가 head로 옮긴다) */}
      <link
        rel="preload"
        as="image"
        href="/badge-poster.webp"
        media={WEBGL_QUERY}
      />
      {status !== "failed" && (
        <picture>
          <source media={WEBGL_QUERY} srcSet={posterProps.src} />
          <img
            {...posterProps}
            alt=""
            src={EMPTY_IMAGE}
            className={`${styles.poster} ${status === "ready" ? styles.posterHidden : ""}`}
          />
        </picture>
      )}
      {isWide && status !== "failed" && (
        <FallbackBoundary onError={() => setStatus("failed")}>
          <div className={styles.canvas} aria-hidden="true">
            <BadgeScene
              onReady={() => setStatus("ready")}
              onContextLost={() => setStatus("failed")}
            />
          </div>
        </FallbackBoundary>
      )}
      {status === "failed" && (
        <div className={styles.fallback}>
          <BadgeCard />
        </div>
      )}
    </>
  );
}
