import styles from "./Experience.module.css";
import SectionHeader from "@/components/common/SectionHeader";
import ExperienceList from "./ExperienceList";
import { categories } from "@/app/_constants/experiences";
import { comparePeriodDesc } from "@/utils/period";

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
