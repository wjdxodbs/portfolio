import type { CSSProperties } from "react";
import styles from "./Hero.module.css";

const STATS = [
  { label: "Projects", value: 6 },
  { label: "Awards", value: 2 },
];

// 카운트업은 CSS(@property 정수 애니메이션)가 맡는다. JS가 없어도 돌고, 모션 줄이기면 최종값이 바로 보인다.
// 세는 숫자는 CSS가 만든 글자라 aria-hidden으로 감추고, 화면 낭독기는 숨긴 최종값을 읽는다
export default function HeroStats() {
  return (
    <dl className={styles.stats}>
      {STATS.map(({ label, value }) => (
        <div key={label}>
          <dt className={styles.statLabel}>{label}</dt>
          <dd className={styles.statNum}>
            <span
              className={styles.statCount}
              style={{ "--stat-end": value } as CSSProperties}
              aria-hidden="true"
            />
            <span className={styles.statFinal}>{`${value}+`}</span>
          </dd>
        </div>
      ))}
      <div>
        <dt className={styles.statLabel}>Curiosity</dt>
        <dd className={styles.statNum}>∞</dd>
      </div>
    </dl>
  );
}
