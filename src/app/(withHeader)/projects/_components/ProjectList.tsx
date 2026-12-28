"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import type { MouseEvent } from "react";
import { Award, ChevronRight } from "lucide-react";
import { projects } from "@/app/(withHeader)/projects/_constants/projects";
import type { Project } from "@/app/(withHeader)/projects/_types/project";
import { PROJECT_TYPE_LABEL } from "@/app/_constants/labels";
import Period from "@/components/common/Period";
import ProjectModal from "./ProjectModal";
import styles from "./ProjectList.module.css";

// 첫 화면에 드는 앞쪽 로고는 lazy로 늦게 뜨지 않게 바로 받는다(나머지는 기본 lazy)
const EAGER_THUMBNAIL_COUNT = 5;

// 타입 순서는 PROJECT_TYPE_LABEL, 타입 안 순서는 projects 배열 순서 그대로
const groups = Object.entries(PROJECT_TYPE_LABEL).map(([type, label]) => ({
  type,
  label,
  items: projects.filter((project) => project.type === type),
}));

const getTriggerId = (project: Project) => `project-${project.id}`;

const isProjectInUrl = (id: string) =>
  new URLSearchParams(window.location.search).get("project") === id;

const openProject = (e: MouseEvent<HTMLAnchorElement>) => {
  // 보조키를 누른 클릭은 브라우저에 맡겨 새 탭·새 창으로 열리게 한다(가운데 클릭은 click이 오지 않는다)
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  // 주소는 바로 바뀌고 모달은 조금 뒤에 뜬다. 그사이 어느 행이든 또 누르면 기록이 두 번 쌓인다
  if (projects.some((project) => isProjectInUrl(project.id))) return;
  // 표시는 새로고침이나 앞으로 가기 뒤에도 남아, 바로 앞 기록이 목록임을 알려 준다
  window.history.pushState(
    { openedFromList: true },
    "",
    e.currentTarget.href,
  );
};

const leaveProject = (id: string) => {
  // 닫히는 동안 뒤로 가기를 눌렀으면 이미 나갔으므로 또 이동하지 않는다
  if (!isProjectInUrl(id)) return;
  if (window.history.state?.openedFromList) {
    window.history.back();
  } else {
    window.history.replaceState(null, "", window.location.pathname);
  }
};

// useSearchParams를 쓰는 부분은 정적 HTML에서 빠지므로 목록과 떼어 둔다
function ProjectModalFromUrl() {
  const id = useSearchParams().get("project");
  const project = projects.find((project) => project.id === id);
  if (!project) return null;

  return (
    <ProjectModal
      key={project.id}
      project={project}
      triggerId={getTriggerId(project)}
      onClose={() => leaveProject(project.id)}
    />
  );
}

export default function ProjectList() {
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
                          <a
                            href={`?project=${project.id}`}
                            id={getTriggerId(project)}
                            className={styles.title}
                            aria-haspopup="dialog"
                            onClick={openProject}
                          >
                            {project.title}
                          </a>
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

      <Suspense fallback={null}>
        <ProjectModalFromUrl />
      </Suspense>
    </>
  );
}
