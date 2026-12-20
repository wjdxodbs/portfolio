export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

// 페이지가 openGraph를 다시 선언하면 layout 값이 통째로 바뀌므로 모든 페이지가 이 값을 넣는다
export const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
} as const;
