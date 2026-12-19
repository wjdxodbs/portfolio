import type { HeroNote } from "@/app/_types/hero";

// Hero 바로 아래 부가 설명 띠
export const heroNotes: HeroNote[] = [
  {
    label: "운영",
    text: "결제 로직 결함, Node.js 지원 종료(EOL) 같은 운영 이슈를 해결해 서비스 안정성을 지킵니다.",
  },
  {
    label: "개발",
    text: "기존 Vanilla JS 서비스 유지보수부터 Next.js 신규 개발까지, 코드베이스가 달라도 바로 작업에 들어갑니다.",
  },
  {
    label: "협업",
    text: "기획 의도, 데이터 구조, 코드 컨벤션을 개발 전에 팀과 먼저 맞춰 재작업을 줄입니다.",
  },
];
