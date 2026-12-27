import type { Metadata } from "next";
import Link from "next/link";
import styles from "./not-found.module.css";
import CtaButton from "@/components/ui/CtaButton";

// layout에서 물려받는 홈 주소와 공유 정보를 비운다. robots는 Next가 404에 noindex를 직접 넣으므로 여기서 쓰면 두 개가 된다
export const metadata: Metadata = {
  title: "페이지를 찾을 수 없습니다 | 정태윤 포트폴리오",
  description: "요청하신 페이지가 존재하지 않거나 이동되었을 수 있습니다.",
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
  robots: null,
};

export default function NotFound() {
  return (
    <main className={styles.wrapper}>
      <div className={styles.content}>
        <span className={styles.code}>404</span>
        <h1 className={styles.title}>페이지를 찾을 수 없습니다</h1>
        <p className={styles.description}>
          요청하신 페이지가 존재하지 않거나 이동되었을 수 있습니다.
        </p>
        <CtaButton as={Link} href="/" variant="primary" size="lg">
          홈으로 돌아가기
        </CtaButton>
      </div>
    </main>
  );
}
