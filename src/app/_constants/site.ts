const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

// 없는 채로 배포되면 화면은 멀쩡해 보이는데 canonical·sitemap·공유 이미지 주소와 Portfolio의 사이트 링크가 localhost가 되므로 빌드를 멈춘다
if (!siteUrl && process.env.NODE_ENV === "production") {
  throw new Error(
    "NEXT_PUBLIC_SITE_URL이 없습니다. 빌드 환경에 사이트 주소를 넣어 주세요.",
  );
}

export const SITE_URL = siteUrl || "http://localhost:3000";

// globals.css의 --background와 같은 값. metadata와 manifest는 CSS 변수를 읽지 못해 따로 적는다
export const THEME_COLOR = "#0e0e0f";

export const SITE_DESCRIPTION = "프론트엔드 개발자 정태윤의 포트폴리오입니다.";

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
