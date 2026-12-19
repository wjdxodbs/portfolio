"use client";

import { useState } from "react";
import Image from "next/image";
import { contact } from "@/app/_constants/contact";
import styles from "./BadgeCard.module.css";

// 3D가 실패했을 때(WebGL 미지원, GPU 오류, 청크 로드 실패) 대신 보이는 사원증. CSS로 그리고 누르면 앞뒤가 바뀐다
export default function BadgeCard() {
  const [flipped, setFlipped] = useState(false);

  return (
    <button
      type="button"
      className={styles.badge}
      aria-pressed={flipped}
      aria-label="사원증 뒤집기"
      onClick={() => setFlipped(!flipped)}
    >
      <span
        className={`${styles.badgeCase} ${flipped ? styles.badgeFlipped : ""}`}
        aria-hidden="true"
      >
        <span className={styles.badgeFace}>
          <span className={styles.badgeLogo}>&lt;Portfolio/&gt;</span>
          <span className={styles.badgePhoto}>
            <Image src="/id_photo.jpg" alt="" fill sizes="130px" />
          </span>
          <span className={styles.badgeName}>정태윤</span>
          <span className={styles.badgeNameEn}>JEONG TAEYUN</span>
          <span className={styles.badgeBand}>Frontend Developer</span>
        </span>
        <span className={`${styles.badgeFace} ${styles.badgeBack}`}>
          <span className={styles.badgeNote}>
            이 카드를 습득하신 분은
            <br />
            아래로 연락 바랍니다.
          </span>
          <span className={styles.badgeEmail}>{contact.email.value}</span>
          <span className={styles.badgeQr}>
            {/* 정적 SVG라 최적화할 게 없다 */}
            <Image src="/github-qr.svg" alt="" fill unoptimized />
          </span>
          <span className={styles.badgeCaption}>GitHub</span>
        </span>
      </span>
    </button>
  );
}
