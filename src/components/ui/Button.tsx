import type { ElementType, ComponentPropsWithoutRef, ReactNode } from "react";
import styles from "./Button.module.css";

// 버튼 디자인은 여기에만 둔다. 쓰는 쪽에서 덮어쓰지 못하게 className은 받지 않는다
type ButtonProps<T extends ElementType> = {
  as: T;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "icon";
  children: ReactNode;
} & Omit<
  ComponentPropsWithoutRef<T>,
  "as" | "children" | "variant" | "size" | "className"
>;

export default function Button<T extends ElementType>({
  as,
  variant = "primary",
  size,
  children,
  ...rest
}: ButtonProps<T>) {
  const Tag = as as ElementType;
  return (
    <Tag
      className={[styles.button, styles[variant], size && styles[size]]
        .filter(Boolean)
        .join(" ")}
      {...(rest as ComponentPropsWithoutRef<T>)}
    >
      {children}
    </Tag>
  );
}
