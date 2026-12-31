import Image from "next/image";
import type { Project } from "@/app/(withHeader)/projects/_types/project";
import styles from "./ProjectThumbnail.module.css";

interface ProjectThumbnailProps {
  project: Pick<Project, "thumbnailUrl">;
}

export default function ProjectThumbnail({ project }: ProjectThumbnailProps) {
  return (
    <div className={styles.wrapper}>
      <Image src={project.thumbnailUrl} alt="" fill className={styles.image} />
    </div>
  );
}
