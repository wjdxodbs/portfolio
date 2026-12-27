import Image from "next/image";
import { Globe } from "lucide-react";
import type { Project } from "@/app/(withHeader)/projects/_types/project";
import { PROJECT_TYPE_LABEL } from "@/app/_constants/labels";
import Period from "@/components/common/Period";
import TechBadge from "./TechBadge";
import styles from "./ProjectModalHeader.module.css";

interface ProjectModalHeaderProps {
  project: Project;
}

export default function ProjectModalHeader({ project }: ProjectModalHeaderProps) {
  return (
    <div className={styles.header}>
      <div className={styles.headerMeta}>
        <span className={styles.typeBadge}>
          {PROJECT_TYPE_LABEL[project.type]}
        </span>
        <Period period={project.period} className={styles.period} />
        <span className={styles.duration}>{project.duration}</span>
      </div>
      <div className={styles.titleRow}>
        <h2 id="modal-title" className={styles.title}>{project.title}</h2>
        {(project.githubUrl || project.liveUrl) && (
          <div className={styles.links}>
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
              >
                <Image src="/icons/github.svg" alt="" width={18} height={18} />
                GitHub
                <span className={styles.srOnly}>(새 탭)</span>
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
              >
                <Globe size={18} aria-hidden="true" />
                사이트
                <span className={styles.srOnly}>(새 탭)</span>
              </a>
            )}
          </div>
        )}
      </div>
      <p className={styles.description}>{project.description}</p>
      <TechBadge techStack={project.techStack} />
    </div>
  );
}
