import styles from "./Experience.module.css";
import SectionHeader from "@/components/common/SectionHeader";
import ExperienceList from "./ExperienceList";
import { categories } from "@/app/_constants/experiences";

const PRESENT = "현재";

function parseYearMonth(value: string): number {
  const [year, month = "01"] = value.trim().split(".");
  return parseInt(year) * 100 + parseInt(month);
}

// 단일 날짜("2026.11")는 시작=끝으로 취급, 진행 중("현재")은 가장 최신으로 취급
function parsePeriod(period: string) {
  const [start, end = start] = period.split(" - ");
  return {
    start: parseYearMonth(start),
    end: end.trim() === PRESENT ? Number.MAX_SAFE_INTEGER : parseYearMonth(end),
  };
}

function comparePeriodDesc(a: string, b: string): number {
  const pa = parsePeriod(a);
  const pb = parsePeriod(b);
  return pb.end - pa.end || pb.start - pa.start;
}

const allItems = categories.flatMap((cat) =>
  [...cat.items]
    .sort((a, b) => comparePeriodDesc(a.period, b.period))
    .map((item) => ({
      ...item,
      categoryId: cat.id,
      categoryLabel: cat.label,
    })),
);

export default function Experience() {
  return (
    <section id="experience" className={styles.experience}>
      <div className="container">
        <SectionHeader label="Experience" index="02" />
        <ExperienceList items={allItems} />
      </div>
    </section>
  );
}
