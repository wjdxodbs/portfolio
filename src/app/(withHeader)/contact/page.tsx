import styles from "./page.module.css";
import { contact, residence, socials, resume } from "@/app/_constants/contact";
import type { Metadata } from "next";
import CopyButton from "./_components/CopyButton";
import { ArrowUpRight, Download } from "lucide-react";
import SectionHeader from "@/components/common/SectionHeader";
import { OG_IMAGE, OG_SITE, SITE_URL } from "@/app/_constants/site";

export const metadata: Metadata = {
  title: "Contact | 정태윤 포트폴리오",
  description: "프론트엔드 개발자 정태윤의 연락처와 이력서를 안내합니다.",
  alternates: { canonical: `${SITE_URL}/contact` },
  openGraph: {
    ...OG_SITE,
    title: "Contact | 정태윤 포트폴리오",
    description: "프론트엔드 개발자 정태윤의 연락처와 이력서를 안내합니다.",
    url: `${SITE_URL}/contact`,
    images: [OG_IMAGE],
  },
};

const { email, phone } = contact;
const { github, blog } = socials;

export default function ContactPage() {
  return (
    <div className="page-layout">
      <div className="container">
        <SectionHeader label="Contact" as="h1" />

        <div className={styles.intro}>
          <h2 className={styles.headline}>편하게 연락 주세요.</h2>
          <p className={styles.lead}>
            프론트엔드 개발자로 합류할 팀을 찾고 있습니다.
          </p>
          <p className={styles.meta}>
            거주지 <b>{residence.value}</b>
          </p>
        </div>

        <div className={styles.ledger}>
          <div className={styles.group}>
            <h3 className={styles.groupLabel}>연락</h3>
            <dl>
              <div className={`${styles.row} ${styles.main}`}>
                <dt>이메일</dt>
                <dd>
                  <a href={email.href} className={styles.link}>
                    {email.value}
                  </a>
                  <CopyButton value={email.value} label="이메일 주소" />
                </dd>
              </div>
              <div className={styles.row}>
                <dt>전화</dt>
                <dd>
                  <a href={phone.href} className={styles.link}>
                    {phone.value}
                  </a>
                  <CopyButton value={phone.value} label="전화번호" />
                </dd>
              </div>
            </dl>
          </div>

          <div className={styles.group}>
            <h3 className={styles.groupLabel}>기록</h3>
            <dl>
              <div className={styles.row}>
                <dt>이력서</dt>
                <dd>
                  <a
                    href={resume.href}
                    download={resume.fileName}
                    className={`${styles.link} ${styles.download}`}
                  >
                    PDF 다운로드
                    <Download size={16} aria-hidden="true" />
                  </a>
                </dd>
              </div>
              <div className={styles.row}>
                <dt>GitHub</dt>
                <dd>
                  <a
                    href={github.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.link}
                  >
                    {github.displayLabel}
                    <ArrowUpRight size={16} aria-hidden="true" />
                    <span className={styles.srOnly}>(새 탭)</span>
                  </a>
                  <span className={styles.desc}>{github.description}</span>
                </dd>
              </div>
              <div className={styles.row}>
                <dt>블로그</dt>
                <dd>
                  <a
                    href={blog.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.link}
                  >
                    {blog.displayLabel}
                    <ArrowUpRight size={16} aria-hidden="true" />
                    <span className={styles.srOnly}>(새 탭)</span>
                  </a>
                  <span className={styles.desc}>{blog.description}</span>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
