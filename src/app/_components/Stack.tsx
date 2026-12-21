import styles from "./Stack.module.css";
import { stackGroups } from "@/app/_constants/stack";
import SectionHeader from "@/components/common/SectionHeader";

export default function Stack() {
  return (
    <section id="stack" className={styles.stack}>
      <div className="container">
        <SectionHeader label="Stack" index="01" />

        <div>
          {stackGroups.map((group) => (
            <div key={group.label} className={styles.group}>
              <h3 className={styles.groupLabel}>{group.label}</h3>
              <ul className={styles.names}>
                {group.names.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
