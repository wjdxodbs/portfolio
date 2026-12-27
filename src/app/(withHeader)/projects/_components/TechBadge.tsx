import Image from "next/image";
import { getTechIcon } from "@/app/(withHeader)/projects/_utils/techIcons";
import type { TechName } from "@/app/(withHeader)/projects/_utils/techIcons";
import styles from "./TechBadge.module.css";

interface TechBadgeProps {
  techStack: TechName[];
}

export default function TechBadge({ techStack }: TechBadgeProps) {
  return (
    <ul className={styles.techStack}>
      {techStack.map((tech) => {
        const icon = getTechIcon(tech);
        return (
          <li key={tech} className={styles.techItem}>
            {icon.iconUrl ? (
              <Image
                src={icon.iconUrl}
                alt=""
                width={16}
                height={16}
                className={styles.techIcon}
              />
            ) : (
              <span className={styles.fallback} aria-hidden="true">
                {icon.abbr ?? tech[0]}
              </span>
            )}
            <span className={styles.label}>{tech}</span>
          </li>
        );
      })}
    </ul>
  );
}
