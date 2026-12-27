"use client";

import CtaButton from "@/components/ui/CtaButton";
import { Copy } from "lucide-react";
import { useCopyToClipboard } from "../_hooks/useCopyToClipboard";
import styles from "./CopyButton.module.css";

interface CopyButtonProps {
  value: string;
  /** 무엇을 복사하는지. 버튼 이름이 "{label} 복사"가 되어 스크린 리더에서 버튼끼리 구분된다 */
  label: string;
}

const STATUS_MESSAGE = {
  copied: "복사됨!",
  failed: "직접 복사해 주세요",
} as const;

export default function CopyButton({ value, label }: CopyButtonProps) {
  const { status, attempt, copyToClipboard } = useCopyToClipboard();

  return (
    <div className={styles.copyWrapper}>
      <CtaButton
        as="button"
        type="button"
        variant="secondary"
        size="icon"
        className={styles.iconButton}
        onClick={() => copyToClipboard(value)}
        aria-label={`${label} 복사`}
      >
        <Copy size={16} aria-hidden="true" />
      </CtaButton>
      {/* 토스트가 곧 안내: role="status"(암묵적 aria-live="polite")는 항상 DOM에 있어야 변경을 감지한다.
          key로 다시 붙여야 같은 결과가 연달아 나와도 애니메이션과 낭독이 다시 일어난다 */}
      <span role="status">
        {status !== "idle" && (
          <span
            key={attempt}
            className={`${styles.toast} ${status === "failed" ? styles.toastFailed : ""}`}
          >
            {STATUS_MESSAGE[status]}
          </span>
        )}
      </span>
    </div>
  );
}
