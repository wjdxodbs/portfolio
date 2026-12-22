"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Award, ChevronRight } from "lucide-react";
import { projects } from "@/app/(withHeader)/projects/_constants/projects";
import type { Project } from "@/app/(withHeader)/projects/_types/project";
import { PROJECT_TYPE_LABEL } from "@/app/_constants/labels";
import Period from "@/components/common/Period";
import styles from "./ProjectList.module.css";

const ProjectModal = dynamic(() => import("./ProjectModal"), { ssr: false });

// 첫 화면에 드는 앞쪽 로고는 lazy로 늦게 뜨지 않게 바로 받는다(나머지는 기본 lazy)
const EAGER_THUMBNAIL_COUNT = 5;

// 타입 순서는 PROJECT_TYPE_LABEL, 타입 안 순서는 projects 배열 순서 그대로
const groups = Object.entries(PROJECT_TYPE_LABEL).map(([type, label]) => ({
  type,
  label,
  items: projects.filter((project) => project.type === type),
}));

export default function ProjectList() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [triggerElement, setTriggerElement] = useState<HTMLElement | null>(
    null,
  );

  const openModal = (project: Project, trigger: HTMLElement) => {
    setTriggerElement(trigger);
    setSelectedProject(project);
  };

  const handleClose = () => {
    setSelectedProject(null);
    setTriggerElement(null);
  };

  return (
    <>
      <div>
        {groups.map((group) => (
          <div key={group.type} className={styles.group}>
            <h2 className={styles.groupLabel}>{group.label}</h2>
            <ul>
              {group.items.map((project) => (
                <li key={project.id} className={styles.item}>
                  <div className={styles.project}>
                    <div className={styles.thumb}>
                      {/* 로고마다 비율이 달라 보이는 크기는 CSS 한계(.image)로 정한다. width·height는 받을 크기 */}
                      <Image
                        src={project.thumbnailUrl}
                        alt=""
                        width={168}
                        height={105}
                        loading={
                          projects.indexOf(project) < EAGER_THUMBNAIL_COUNT
                            ? "eager"
                            : undefined
                        }
                        className={styles.image}
                      />
                    </div>
                    <div className={styles.text}>
                      <div className={styles.heading}>
                        <h3>
                          <button
                            type="button"
                            className={styles.title}
                            aria-haspopup="dialog"
                            onClick={(e) => openModal(project, e.currentTarget)}
                          >
                            {project.title}
                          </button>
                        </h3>
                        {project.award && (
                          <p className={styles.award}>
                            <Award size={16} aria-hidden="true" />
                            {project.award}
                          </p>
                        )}
                      </div>
                      <p className={styles.description}>
                        {project.description}
                      </p>
                    </div>
                    <Period
                      period={project.period}
                      className={styles.period}
                    />
                    <ul className={styles.stack}>
                      {project.techStack.map((tech) => (
                        <li key={tech}>{tech}</li>
                      ))}
                    </ul>
                    <ChevronRight
                      size={16}
                      aria-hidden="true"
                      className={styles.arrow}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <ProjectModal
        project={selectedProject}
        triggerElement={triggerElement}
        onClose={handleClose}
      />
    </>
  );
}
