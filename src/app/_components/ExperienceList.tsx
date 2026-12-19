import type { CategoryData, ExperienceItem } from "@/app/_types/experience";
import AnimateOnScroll from "@/components/common/AnimateOnScroll";
import styles from "./ExperienceList.module.css";

const toDateTime = (date: string) => date.trim().replace(".", "-");

// 데이터는 "YYYY.MM - YYYY.MM"(정렬이 이 형식에 의존), 화면에는 "—"로 표시
function Period({ period }: { period: string }) {
  const [start, end] = period.split(" - ");
  if (!end) {
    return (
      <time className={styles.period} dateTime={toDateTime(start)}>
        {start}
      </time>
    );
  }
  return (
    <span className={styles.period}>
      <time dateTime={toDateTime(start)}>{start}</time>
      {" — "}
      <time dateTime={toDateTime(end)}>{end}</time>
    </span>
  );
}

function Company({ item }: { item: ExperienceItem }) {
  return (
    <>
      <div className={styles.company}>
        <Period period={item.period} />
        <div>
          <span className={styles.name}>{item.title}</span>{" "}
          {item.sub && <span className={styles.role}>{item.sub}</span>}
        </div>
      </div>
      {item.projects && (
        <ol className={styles.projects}>
          {item.projects.map((project) => (
            <li key={project.title} className={styles.project}>
              <Period period={project.period} />
              <div>
                <h4 className={styles.projectTitle}>{project.title}</h4>
                <p className={styles.description}>{project.description}</p>
                <ul className={styles.stack}>
                  {project.stack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

// DOM 순서는 이름 → 기관 → 부가. 폰에서 order로 "기간 · 기관 · 부가" 한 줄을 만든다
function Row({ item }: { item: ExperienceItem }) {
  return (
    <li className={styles.row}>
      <Period period={item.period} />
      <div className={styles.line}>
        <span className={styles.name}>{item.title}</span>
        {item.organization && (
          <span className={styles.org}>{item.organization}</span>
        )}
        {item.sub && <span className={styles.sub}>{item.sub}</span>}
      </div>
    </li>
  );
}

interface ExperienceListProps {
  categories: CategoryData[];
}

export default function ExperienceList({ categories }: ExperienceListProps) {
  return (
    <div>
      {categories.map((category, idx) => {
        const isCareer = category.id === "career";
        return (
          <AnimateOnScroll
            key={category.id}
            className={`${styles.group} ${isCareer ? styles.career : ""}`}
            delay={idx * 100}
          >
            <h3 className={styles.groupLabel}>{category.label}</h3>
            {isCareer ? (
              <div>
                {category.items.map((item) => (
                  <Company key={item.title} item={item} />
                ))}
              </div>
            ) : (
              <ul>
                {category.items.map((item) => (
                  <Row key={item.title} item={item} />
                ))}
              </ul>
            )}
          </AnimateOnScroll>
        );
      })}
    </div>
  );
}
