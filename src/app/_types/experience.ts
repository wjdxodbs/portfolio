import type { PeriodText } from "@/utils/period";

type CategoryType = "career" | "education" | "certificate" | "award";

interface ExperienceProject {
  title: string;
  period: PeriodText;
  // 한 일마다 한 항목
  description: string[];
  stack: string[];
}

export interface ExperienceItem {
  title: string;
  period: PeriodText;
  organization?: string;
  // 이름 옆에 붙는 부가 정보 (수료, 학점, 직무 등)
  sub?: string;
  projects?: ExperienceProject[];
}

export interface CategoryData {
  id: CategoryType;
  label: string;
  items: ExperienceItem[];
}
