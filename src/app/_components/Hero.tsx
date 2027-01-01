import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import Button from "@/components/ui/Button";
import Pill from "@/components/ui/Pill";
import { heroNotes } from "@/app/_constants/heroNotes";
import { resume } from "@/app/_constants/contact";
import HeroStats from "./HeroStats";
import BadgeCanvas from "./BadgeCanvas";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section id="hero" className={styles.stage}>
      <div className={styles.hero}>
        <div className={styles.inner}>
          <div className={styles.text}>
            <p className={styles.status}>
              <Pill>
                <span className={styles.statusDot} />
                즉시 입사 가능
              </Pill>
            </p>
            <h1 className={styles.headline}>
              <span className={styles.line}>
                <span>정태윤,</span>
              </span>
              <span className={styles.line}>
                <span>AI와 일하기 전에</span>
              </span>
              <span className={styles.line}>
                <span className={styles.headlineAccent}>규칙부터 씁니다.</span>
              </span>
            </h1>
            <p className={styles.lead}>
              겪은 버그는 작업 규칙으로 남겨, 같은 실수를{" "}
              {/* 폰과 태블릿에서 "반복하지 / 않게"로 끊기지 않게 묶는다 */}
              {"반복하지\u00A0않게\u00A0하는"}{" "}
              <span className={styles.phrase}>프론트엔드 개발자입니다.</span>
            </p>
            <HeroStats />
            <div className={styles.ctas}>
              <Button as={Link} href="/projects" variant="primary">
                프로젝트 보기
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
              <Button
                as="a"
                href={resume.href}
                download={resume.fileName}
                variant="outline"
              >
                이력서 다운로드
                <Download size={16} aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </div>
      {/* Hero 높이는 사원증 크기를 정하므로 노트는 그 밖에 두고, 캔버스만 둘을 함께 덮는다 */}
      <div className={styles.notes}>
        <dl className={styles.noteList}>
          {heroNotes.map((note) => (
            <div key={note.label} className={styles.noteRow}>
              <dt className={styles.noteLabel}>{note.label}</dt>
              <dd className={styles.noteText}>{note.text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <BadgeCanvas />
    </section>
  );
}
