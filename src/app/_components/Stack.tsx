import styles from "./Stack.module.css";
import { stackGroups } from "@/app/_constants/stack";
import SectionHeader from "@/components/common/SectionHeader";
import AnimateOnScroll from "@/components/common/AnimateOnScroll";

export default function Stack() {
  return (
    <section id="stack" className={styles.stack}>
      <div className="container">
        <SectionHeader label="Stack" index="01" />

        <div>
          {stackGroups.map((group, idx) => (
            <AnimateOnScroll
              key={group.label}
              className={styles.group}
              delay={idx * 100}
            >
              <h3 className={styles.groupLabel}>{group.label}</h3>
              <ul className={styles.names}>
                {group.names.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </AnimateOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
