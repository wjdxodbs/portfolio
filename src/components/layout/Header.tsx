import Image from "next/image";
import Link from "next/link";
import NavLinks from "./NavLinks";
import styles from "./Header.module.css";

export default function Header() {
  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="메인">
        <Link href="/" className={styles.logo}>
          {/* JetBrains Mono SemiBold를 윤곽선으로 바꾼 정적 SVG라 글꼴 로드와 무관하게 모양이 같고, 최적화할 게 없다 */}
          <Image
            src="/logo.svg"
            alt="Portfolio 홈"
            width={682}
            height={94}
            className={styles.logoImage}
            preload
            unoptimized
          />
        </Link>

        <NavLinks />
      </nav>
    </header>
  );
}
