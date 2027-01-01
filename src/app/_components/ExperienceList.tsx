import ProjectLink from "@/app/(withHeader)/projects/_components/ProjectLink";
import Period from "@/components/common/Period";
import type { CategoryData, ExperienceItem } from "@/app/_types/experience";
import styles from "./ExperienceList.module.css";

function Company({ item }: { item: ExperienceItem }) {
  return (
    <>
      <div className={styles.company}>
        <Period period={item.period} className={styles.period} />
        <div>
          <span className={styles.name}>{item.title}</span>{" "}
          {item.sub && <span className={styles.role}>{item.sub}</span>}
        </div>
      </div>
      {item.projects && (
        <ol className={styles.projects}>
          {item.projects.map((project) => (
            <li key={project.title} className={styles.project}>
              <Period period={project.period} className={styles.period} />
              <div>
                <h4 className={styles.projectTitle}>{project.title}</h4>
                <ul className={styles.description}>
                  {project.description.map((task) => (
                    <li key={task}>{task}</li>
                  ))}
                </ul>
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

// DOM 순서는 이름(과 수상작 링크) → 기관 → 부가. 폰에서 order로 "기간 · 기관 · 부가" 한 줄을 만든다
function Row({ item }: { item: ExperienceItem }) {
  return (
    <li className={styles.row}>
      <Period period={item.period} className={styles.period} />
      <div className={styles.line}>
        <div className={styles.title}>
          <span className={styles.name}>{item.title}</span>
          {item.awardedProject && (
            <ProjectLink
              id={item.awardedProject.id}
              className={styles.projectLink}
            >
              {item.awardedProject.title}
            </ProjectLink>
          )}
        </div>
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
      {categories.map((category) => {
        const isCareer = category.id === "career";
        return (
          <div
            key={category.id}
            className={`${styles.group} ${isCareer ? styles.career : ""}`}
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
          </div>
        );
      })}
    </div>
  );
}
