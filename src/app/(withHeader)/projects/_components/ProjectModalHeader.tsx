import Image from "next/image";
import { Globe } from "lucide-react";
import type { Project } from "@/app/(withHeader)/projects/_types/project";
import { PROJECT_TYPE_LABEL } from "@/app/(withHeader)/projects/_constants/labels";
import Period from "@/components/common/Period";
import Button from "@/components/ui/Button";
import Pill from "@/components/ui/Pill";
import TechBadge from "./TechBadge";
import styles from "./ProjectModalHeader.module.css";

interface ProjectModalHeaderProps {
  project: Project;
}

export default function ProjectModalHeader({ project }: ProjectModalHeaderProps) {
  return (
    <div className={styles.header}>
      <div className={styles.headerMeta}>
        <Pill>{PROJECT_TYPE_LABEL[project.type]}</Pill>
        <span className={styles.dates}>
          <Period period={project.period} className={styles.period} />
          <span className={styles.duration}>{project.duration}</span>
        </span>
      </div>
      <div className={styles.titleRow}>
        <h2 id="modal-title" className={styles.title}>{project.title}</h2>
        {(project.githubUrl || project.liveUrl) && (
          <div className={styles.links}>
            {project.githubUrl && (
              <Button
                as="a"
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="sm"
              >
                <Image src="/icons/github.svg" alt="" width={16} height={16} />
                GitHub
                <span className={styles.srOnly}>(새 탭)</span>
              </Button>
            )}
            {project.liveUrl && (
              <Button
                as="a"
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="sm"
              >
                <Globe size={16} aria-hidden="true" />
                사이트
                <span className={styles.srOnly}>(새 탭)</span>
              </Button>
            )}
          </div>
        )}
      </div>
      <p className={styles.description}>{project.description}</p>
      <TechBadge techStack={project.techStack} />
    </div>
  );
}
