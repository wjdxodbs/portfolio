"use client";

import styles from "@/app/not-found.module.css";
import CtaButton from "@/components/ui/CtaButton";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.content} role="alert">
        <h1 className={styles.title}>페이지를 표시하지 못했습니다</h1>
        <p className={styles.description}>
          일시적인 문제일 수 있습니다. 다시 시도하거나 홈으로 이동해 주세요.
        </p>
        <div className={styles.actions}>
          <CtaButton
            as="button"
            type="button"
            size="lg"
            onClick={() => retry()}
          >
            다시 시도
          </CtaButton>
          {/* 오류 화면은 주소가 바뀔 때만 사라져, 홈에서 난 오류는 Link로 풀리지 않으므로 새로 불러온다 */}
          <CtaButton as="a" href="/" variant="outline" size="lg">
            홈으로 돌아가기
          </CtaButton>
        </div>
      </div>
    </div>
  );
}
