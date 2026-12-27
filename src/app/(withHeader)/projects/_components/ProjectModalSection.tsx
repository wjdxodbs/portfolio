import Image from "next/image";
import type { OverviewItem } from "@/app/(withHeader)/projects/_types/project";
import styles from "./ProjectModalSection.module.css";

interface ProjectModalSectionProps {
  label: string;
  items: OverviewItem[];
}

export default function ProjectModalSection({
  label,
  items,
}: ProjectModalSectionProps) {
  if (items.length === 0) return null;

  return (
    <div className={styles.overviewSection}>
      <h3 className={styles.overviewLabel}>{label}</h3>
      <div className={styles.overviewList}>
        {items.map((item, idx) => (
          <div key={idx} className={styles.overviewItem}>
            <h4 className={styles.overviewTitle}>{item.title}</h4>
            {item.images && item.images.length > 0 && (
              <div className={styles.itemImages}>
                {item.images.map((image) => (
                  <div key={image.src} className={styles.itemImageWrapper}>
                    <Image
                      src={image.src}
                      alt={image.alt}
                      width={image.width}
                      height={image.height}
                      sizes="(max-width: 480px) 100vw, (max-width: 640px) 50vw, 33vw"
                      className={styles.itemImage}
                    />
                  </div>
                ))}
              </div>
            )}
            <ul className={styles.overviewDetails}>
              {item.details.map((detail) => (
                <li key={detail} className={styles.overviewDetail}>
                  {detail}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
