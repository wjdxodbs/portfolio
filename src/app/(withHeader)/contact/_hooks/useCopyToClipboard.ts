"use client";

import { useState, useEffect, useRef } from "react";

// globals.css의 --transition-loop(2s)와 맞춘다. 토스트 애니메이션 길이와 같다
const TOAST_DURATION_MS = 2000;

type CopyStatus = "idle" | "copied" | "failed";

export function useCopyToClipboard() {
  const [status, setStatus] = useState<CopyStatus>("idle");
  // 같은 상태가 연달아 나와도 토스트·안내를 다시 띄우도록 시도마다 바꾸는 key
  const [attempt, setAttempt] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const showStatus = (next: Exclude<CopyStatus, "idle">) => {
    setStatus(next);
    setAttempt((n) => n + 1);
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }
    // 실패는 직접 복사하라는 안내라, 읽기 전에 사라지지 않게 다시 누를 때까지 남긴다
    if (next === "failed") return;
    timerRef.current = setTimeout(() => setStatus("idle"), TOAST_DURATION_MS);
  };

  const copyToClipboard = async (value: string) => {
    try {
      // HTTP 미리보기·권한 거부·일부 인앱 브라우저에서는 clipboard가 없거나 거부된다
      await navigator.clipboard.writeText(value);
      showStatus("copied");
    } catch (err) {
      // 실패를 삼키지 않고 화면과 스크린 리더에 알린다
      showStatus("failed");
      if (process.env.NODE_ENV !== "production") {
        console.error("복사 실패:", err);
      }
    }
  };

  return { status, attempt, copyToClipboard };
}
