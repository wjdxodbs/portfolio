import type { PeriodText } from "@/components/common/Period";
import type { TechName } from "@/app/(withHeader)/projects/_utils/techIcons";

export interface ProjectImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface OverviewItem {
  title: string;
  details: string[];
  images?: ProjectImage[];
}

export interface Project {
  id: string;
  title: string;
  githubUrl?: string;
  liveUrl?: string;
  description: string;
  period: PeriodText;
  duration: string;
  thumbnailUrl: string;
  techStack: TechName[];
  type: "personal" | "team";
  teamSize: string;
  role: string;
  achievements: string[];
  /** 목록에서 제목 옆에 보이는 수상 이름 */
  award?: string;
  overview: OverviewItem[];
  tasks: OverviewItem[];
  concerns: OverviewItem[];
  retrospect: string[];
}
