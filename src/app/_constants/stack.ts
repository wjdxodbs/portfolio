import type { StackGroup } from "@/app/_types/stack";

// 배열 순서가 화면 순서. 이름 표기는 projects.ts·experiences.ts의 stack과 맞춘다
export const stackGroups: StackGroup[] = [
  {
    label: "언어",
    names: ["TypeScript", "JavaScript", "HTML", "CSS", "Python"],
  },
  { label: "프레임워크", names: ["React", "Next.js"] },
  { label: "상태·데이터", names: ["TanStack Query", "Zustand", "Recoil"] },
  {
    label: "스타일·UI",
    names: ["Tailwind CSS", "SCSS", "shadcn/ui", "MUI"],
  },
];
