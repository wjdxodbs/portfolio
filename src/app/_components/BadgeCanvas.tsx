"use client";

import {
  Component,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import { getImageProps } from "next/image";
import { CLICK_SLOP } from "@/app/_constants/badge";
import styles from "./BadgeCanvas.module.css";

// three.js와 물리 엔진은 무거워서 첫 번들에서 빼고, 페이지가 뜬 뒤 커서가 처음 움직이거나 사원증을 누를 때 불러온다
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

// WebGL 컨텍스트 생성 실패, 물리 엔진 WASM·청크 로드 실패가 페이지 전체를 깨지 않고 멈춘 사원증 이미지로 남게 한다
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

type BadgeStatus = "idle" | "loading" | "ready" | "failed";

export default function BadgeCanvas() {
  const isWide = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WEBGL_QUERY).matches,
    () => false,
  );
  const [status, setStatus] = useState<BadgeStatus>("idle");
  const [startsFlipped, setStartsFlipped] = useState(false);
  const pressAt = useRef({ x: 0, y: 0 });
  // 폰 폭으로 줄었다 돌아오면 BadgeScene을 새로 띄우므로, 그동안 자리채움 이미지가 다시 보이게 처음 상태로 돌린다
  const [prevWide, setPrevWide] = useState(isWide);
  if (isWide !== prevWide) {
    setPrevWide(isWide);
    if (!isWide) {
      setStatus("idle");
      setStartsFlipped(false);
    }
  }

  // 사원증에 닿은 뒤에 불러오면 1초쯤 기다리게 되므로, 페이지에서 커서가 처음 움직일 때 미리 띄운다.
  // 터치는 스크롤만 해도 이 이벤트가 와서 빼고, 사원증을 누를 때 불러온다
  useEffect(() => {
    if (!isWide || status !== "idle") return;
    const loadOnMouse = (e: PointerEvent) => {
      if (e.pointerType !== "touch") setStatus("loading");
    };
    window.addEventListener("pointermove", loadOnMouse);
    return () => window.removeEventListener("pointermove", loadOnMouse);
  }, [isWide, status]);

  return (
    <>
      {/* 이미지는 lazy(getImageProps 기본값)라 레이아웃이 끝나야 요청을 시작한다.
          3D를 띄우는 폭에서만 HTML 머리에서 미리 받아 첫 화면과 함께 보이게 한다(React가 head로 옮긴다) */}
      <link
        rel="preload"
        as="image"
        href="/badge-poster.webp"
        media={WEBGL_QUERY}
      />
      {/* 끌어온 카드가 글을 덮도록 캔버스보다 앞에(아래에) 둔다. 사원증은 키보드로 뒤집을 수 없어 스크린 리더에는 읽히지 않게 한다 */}
      {status !== "failed" && (
        <p className={styles.hint} aria-hidden="true">
          눌러서 뒤집기
        </p>
      )}
      {isWide && (status === "loading" || status === "ready") && (
        <FallbackBoundary onError={() => setStatus("failed")}>
          <div className={styles.canvas} aria-hidden="true">
            <BadgeScene
              startsFlipped={startsFlipped}
              onReady={() => setStatus("ready")}
              onContextLost={() => setStatus("failed")}
            />
          </div>
        </FallbackBoundary>
      )}
      {/* 멈춰 있는 3D 사원증을 줄까지 찍어 둔 이미지. 3D도 같은 자세로 멈춘 채 시작하므로, 약 1MB의 3D는
          나중에 받고 그려지면 이 이미지를 걷는다. 3D가 실패하면 그대로 남는다.
          받는 동안 누른 것도 이 이미지가 받도록 캔버스보다 뒤에(위에) 둔다. 사원증 내용·모양을 바꾸면 다시 찍어야 한다(CLAUDE.md) */}
      <picture>
        <source media={WEBGL_QUERY} srcSet={posterProps.src} />
        <img
          {...posterProps}
          alt=""
          src={EMPTY_IMAGE}
          draggable={false}
          className={`${styles.poster} ${styles[status] ?? ""}`}
          onPointerDown={(e) => {
            pressAt.current = { x: e.clientX, y: e.clientY };
          }}
          onClick={(e) => {
            setStatus((s) => (s === "idle" ? "loading" : s));
            const { x, y } = pressAt.current;
            if (Math.hypot(e.clientX - x, e.clientY - y) >= CLICK_SLOP) return;
            setStartsFlipped((f) => !f);
          }}
        />
      </picture>
    </>
  );
}
