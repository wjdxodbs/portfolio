export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const OG_SITE = {
  siteName: "정태윤 포트폴리오",
  locale: "ko_KR",
  type: "website",
} as const;

// 페이지가 openGraph를 다시 선언하면 layout 값이 통째로 바뀌므로 openGraph를 쓰는 페이지는 OG_SITE와 이 값을 넣는다
export const OG_IMAGE = {
  url: "/og-image-v2.png",
  width: 1200,
  height: 630,
  alt: "정태윤, Frontend Developer. React · TypeScript · Next.js를 다루는 프론트엔드 개발자 포트폴리오",
} as const;
