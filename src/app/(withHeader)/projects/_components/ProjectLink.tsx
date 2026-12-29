"use client";

import type { ReactNode } from "react";
import {
  getTriggerId,
  openProject,
} from "@/app/(withHeader)/projects/_utils/projectUrl";

interface ProjectLinkProps {
  id: string;
  className?: string;
  children: ReactNode;
}

export default function ProjectLink({
  id,
  className,
  children,
}: ProjectLinkProps) {
  return (
    <a
      href={`?project=${id}`}
      id={getTriggerId(id)}
      className={className}
      aria-haspopup="dialog"
      onClick={openProject}
    >
      {children}
    </a>
  );
}
