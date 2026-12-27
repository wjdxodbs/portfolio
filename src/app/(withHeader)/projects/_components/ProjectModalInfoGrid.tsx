import type { Project } from "@/app/(withHeader)/projects/_types/project";
import styles from "./ProjectModalInfoGrid.module.css";

interface ProjectModalInfoGridProps {
  project: Project;
}

export default function ProjectModalInfoGrid({ project }: ProjectModalInfoGridProps) {
  return (
    <dl className={styles.infoGrid}>
      <div className={styles.infoItem}>
        <dt className={styles.infoLabel}>개발 인원</dt>
        <dd className={styles.infoValue}>{project.teamSize}</dd>
      </div>
      <div className={styles.infoItem}>
        <dt className={styles.infoLabel}>역할</dt>
        <dd className={styles.infoValue}>{project.role}</dd>
      </div>
      {project.achievements.length > 0 && (
        <div className={`${styles.infoItem} ${styles.full}`}>
          <dt className={styles.infoLabel}>성과</dt>
          <dd>
            <ul className={styles.achievementList}>
              {project.achievements.map((item, idx) => (
                <li key={idx} className={styles.achievementItem}>
                  {item}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      )}
    </dl>
  );
}
