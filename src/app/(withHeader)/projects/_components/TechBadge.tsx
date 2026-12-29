import Image from "next/image";
import { TECH_ICONS } from "@/app/(withHeader)/projects/_utils/techIcons";
import type { TechName } from "@/app/(withHeader)/projects/_utils/techIcons";
import styles from "./TechBadge.module.css";

interface TechBadgeProps {
  techStack: TechName[];
}

export default function TechBadge({ techStack }: TechBadgeProps) {
  return (
    <ul className={styles.techStack}>
      {techStack.map((tech) => (
        <li key={tech} className={styles.techItem}>
          <Image
            src={TECH_ICONS[tech]}
            alt=""
            width={16}
            height={16}
            className={styles.techIcon}
          />
          <span className={styles.label}>{tech}</span>
        </li>
      ))}
    </ul>
  );
}
