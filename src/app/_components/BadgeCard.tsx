"use client";

import { useState } from "react";
import Image from "next/image";
import { badge } from "@/app/_constants/badge";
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
          <span className={styles.badgeLogo}>
            <Image
              src={badge.logoSrc}
              alt=""
              width={682}
              height={94}
              unoptimized
            />
          </span>
          <span className={styles.badgePhoto}>
            <Image src={badge.photoSrc} alt="" fill sizes="130px" />
          </span>
          <span className={styles.badgeName}>{badge.name}</span>
          <span className={styles.badgeNameEn}>{badge.nameEn}</span>
          <span className={styles.badgeBand}>{badge.role}</span>
        </span>
        <span className={`${styles.badgeFace} ${styles.badgeBack}`}>
          <span className={styles.badgeNote}>
            {badge.noteLines[0]}
            <br />
            {badge.noteLines[1]}
          </span>
          <span className={styles.badgeEmail}>{contact.email.value}</span>
          <span className={styles.badgeQr}>
            {/* 정적 SVG라 최적화할 게 없다 */}
            <Image src={badge.qrSrc} alt="" fill unoptimized />
          </span>
          <span className={styles.badgeCaption}>{badge.qrCaption}</span>
        </span>
      </span>
    </button>
  );
}
