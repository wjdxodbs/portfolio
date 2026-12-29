"use client";

import { useSearchParams } from "next/navigation";
import { projects } from "@/app/(withHeader)/projects/_constants/projects";
import {
  getTriggerId,
  leaveProject,
} from "@/app/(withHeader)/projects/_utils/projectUrl";
import ProjectModal from "./ProjectModal";

// useSearchParams를 쓰는 부분은 정적 HTML에서 빠지므로 목록과 떼어 둔다
export default function ProjectModalFromUrl() {
  const id = useSearchParams().get("project");
  const project = projects.find((project) => project.id === id);
  if (!project) return null;

  return (
    <ProjectModal
      key={project.id}
      project={project}
      triggerId={getTriggerId(project.id)}
      onClose={() => leaveProject(project.id)}
    />
  );
}
