type CategoryType = "career" | "education" | "certificate" | "award";

interface ExperienceProject {
  title: string;
  period: string;
  description: string;
  stack: string[];
}

export interface ExperienceItem {
  title: string;
  period: string;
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
