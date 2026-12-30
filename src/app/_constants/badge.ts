// 3D 사원증 앞뒤 면에 들어가는 내용
export const badge = {
  // 헤더 로고(public/logo.svg)와 같은 윤곽선을 카드 글자색 한 가지로 칠한 판
  logoSrc: "/logo-ink.svg",
  name: "정태윤",
  nameEn: "JEONG TAEYUN",
  role: "Frontend Developer",
  noteLines: ["이 카드를 습득하신 분은", "아래로 연락 바랍니다."],
  qrCaption: "GitHub",
  // 3D 사원증이 텍스처로 받아야 뜨므로 가벼운 WebP로 둔다(원본 JPG 263KB → 21KB, 같은 크기)
  photoSrc: "/id_photo.webp",
  // contact.ts socials.github.href를 `npx qrcode`로 한 번 만든 정적 이미지. 주소가 바뀌면 다시 생성해야 한다
  qrSrc: "/github-qr.svg",
} as const;

// 누른 자리에서 이만큼(px)도 안 움직이고 떼면 드래그가 아니라 클릭으로 본다
export const CLICK_SLOP = 6;
