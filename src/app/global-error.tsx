"use client";

import "./globals.css";
import Button from "@/components/ui/Button";

// 헤더나 루트 레이아웃에서 난 오류는 (withHeader)/error.tsx가 받지 못해 여기서 받는다.
// 여기서 부르는 CSS 파일은 모든 페이지가 미리 받는다. Button의 CSS는 이미 받고 있어 괜찮지만, 배치는 인라인으로 쓴다.
// 사이트 글꼴도 루트 레이아웃에서 불러오므로 시스템 글꼴로 보여 준다
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="ko">
      <body style={{ fontFamily: "sans-serif" }}>
        <title>페이지를 표시하지 못했습니다 | 정태윤 포트폴리오</title>
        {/* 이 화면으로 바뀌면 Next가 넣은 viewport도 함께 사라진다 */}
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <main
          style={{
            minHeight: "100svh",
            display: "grid",
            placeContent: "center",
            justifyItems: "center",
            gap: 32,
            padding: 24,
            textAlign: "center",
          }}
        >
          <div role="alert">
            <h1
              style={{
                fontSize: "1.5rem",
                fontWeight: 700,
                letterSpacing: "-0.02em",
                lineHeight: 1.4,
                color: "var(--foreground-bright)",
                marginBottom: 12,
              }}
            >
              페이지를 표시하지 못했습니다
            </h1>
            <p style={{ color: "var(--foreground-secondary)" }}>
              일시적인 문제일 수 있습니다. 잠시 뒤 다시 시도해 주세요.
            </p>
          </div>
          <Button as="button" type="button" onClick={() => retry()}>
            다시 시도
          </Button>
        </main>
      </body>
    </html>
  );
}
