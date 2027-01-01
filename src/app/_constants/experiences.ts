import type { CategoryData } from "@/app/_types/experience";

// 본문의 \u00A0은 이름이나 어구가 줄 끝에서 갈리지 않게 하는 줄바꿈 없는 공백
export const categories: CategoryData[] = [
  {
    id: "career",
    label: "경력",
    items: [
      {
        title: "인피노브",
        sub: "프론트엔드 개발자",
        period: "2024.08 - 2025.06",
        projects: [
          {
            title: "화장품 산업 정보 포털 유지보수·기능 개발",
            period: "2025.01 - 2025.06",
            description: [
              "신용카드와 체크카드를 같은 로직으로 처리하던 결제 결함을 고쳐, 하루 수십 건 결제 중 몇\u00A0건씩 손으로 하던 정정을 0건으로 줄였습니다.",
              "관리자 회원 관리 페이지에 회원 데이터 엑셀 다운로드를 추가하고, API로 받은 권한 정보에 따라 지정된 관리자만 내려받게 했습니다.",
            ],
            stack: ["HTML", "CSS", "JavaScript"],
          },
          {
            title: "표시심의시스템 유지보수·기능 개발",
            period: "2024.10 - 2025.06",
            description: [
              "OCR 좌표를 이미지 위에 겹쳐 보여 주는 SVG 뷰어와 포장지 버전 비교 기능을 설계하고 구현해, 실무자가 눈으로 찾던 내용을 화면에서 바로 볼 수 있게 했습니다.",
              "사용하던 Node.js 버전의 지원 종료(EOL)를 앞두고 새 버전과 호환되지 않는 라이브러리를 찾아 업그레이드하고, 주요 기능을 직접 점검해 정상 동작을 확인했습니다.",
            ],
            stack: ["Next.js(Pages Router)", "TypeScript", "Recoil", "MUI"],
          },
          {
            title: "표시심의시스템 라이트 버전 신규 개발",
            period: "2024.12 - 2025.02",
            description: [
              "기존 표시심의시스템에서 일부 기능만 가져온 가벼운 버전의 프론트엔드를 구현했습니다.",
              "App\u00A0Router 도입과 함께 상태 관리는 업데이트가 멈춘 Recoil 대신 Zustand를, 스타일링은 Client\u00A0Component로만 동작하는 MUI 대신 Tailwind\u00A0CSS를 제안해 적용했습니다.",
            ],
            stack: [
              "Next.js(App Router)",
              "TypeScript",
              "TanStack Query",
              "Zustand",
              "Tailwind CSS",
            ],
          },
          {
            title: "보험 서비스 모바일 웹 재구축",
            period: "2024.08 - 2024.09",
            description: [
              "입사 당일 투입되어 약 5주간 디자이너 시안을 기준으로 모바일 웹을 다시 구현했습니다.",
              "처음 쓰는 Next.js와 MUI는 작업하며 익혔고, 시안에 없는 세부 동작은 고객사에 확인해 반영했습니다.",
            ],
            stack: ["Next.js(Pages Router)", "TypeScript", "Recoil", "MUI"],
          },
        ],
      },
    ],
  },
  {
    id: "education",
    label: "교육",
    items: [
      {
        title: "삼성 청년 SW 아카데미 (SSAFY)",
        organization: "삼성전자",
        sub: "수료",
        period: "2023.07 - 2024.06",
      },
      {
        title: "원광대학교 전자공학과",
        sub: "학사 졸업 · 학점 3.94 / 4.5",
        period: "2016.03 - 2022.02",
      },
    ],
  },
  {
    id: "certificate",
    label: "자격증",
    items: [
      {
        title: "ADsP",
        organization: "한국데이터산업진흥원",
        period: "2026.11",
      },
      {
        title: "정보처리기사",
        organization: "한국산업인력공단",
        period: "2024.09",
      },
      {
        title: "SQLD",
        organization: "한국데이터산업진흥원",
        period: "2022.12",
      },
    ],
  },
  {
    id: "award",
    label: "수상",
    items: [
      {
        title: "SSAFY 자율 프로젝트 우수상",
        organization: "삼성전자",
        awardedProject: { id: "throwng", title: "THROWNG" },
        period: "2024.05",
      },
      {
        title: "SSAFY 공통 프로젝트 최우수상",
        organization: "삼성전자",
        awardedProject: { id: "fishing-king", title: "오늘은 낚시왕" },
        period: "2024.02",
      },
    ],
  },
];
