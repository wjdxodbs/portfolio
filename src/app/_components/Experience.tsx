import styles from "./Experience.module.css";
import SectionHeader from "@/components/common/SectionHeader";
import ExperienceList from "./ExperienceList";
import { PRESENT, splitPeriod } from "@/components/common/Period";
import type { PeriodText } from "@/components/common/Period";
import { categories } from "@/app/_constants/experiences";

function parseYearMonth(value: string): number {
  const [year, month] = value.split(".");
  return parseInt(year) * 100 + parseInt(month);
}

// 진행 중("현재")은 가장 최신으로 취급
function parsePeriod(period: PeriodText) {
  const { start, end } = splitPeriod(period);
  return {
    start: parseYearMonth(start),
    end: end === PRESENT ? Number.MAX_SAFE_INTEGER : parseYearMonth(end),
  };
}

function comparePeriodDesc(a: PeriodText, b: PeriodText): number {
  const pa = parsePeriod(a);
  const pb = parsePeriod(b);
  return pb.end - pa.end || pb.start - pa.start;
}

// 분류 순서는 배열 순서 그대로, 정렬은 분류 안과 회사 안 프로젝트에만 적용
const sortedCategories = categories.map((cat) => ({
  ...cat,
  items: cat.items
    .toSorted((a, b) => comparePeriodDesc(a.period, b.period))
    .map((item) => ({
      ...item,
      projects: item.projects
        ? item.projects.toSorted((a, b) =>
            comparePeriodDesc(a.period, b.period),
          )
        : undefined,
    })),
}));

export default function Experience() {
  return (
    <section id="experience" className={styles.experience}>
      <div className="container">
        <SectionHeader label="Experience" index="02" />
        <ExperienceList categories={sortedCategories} />
      </div>
    </section>
  );
}
