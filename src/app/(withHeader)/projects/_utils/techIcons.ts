export interface TechIcon {
  iconUrl: string;
  abbr?: string;
}

const TECH_ICONS = {
  React: {
    iconUrl: "/icons/react.svg",
  },
  "Next.js": {
    iconUrl: "/icons/nextjs.svg",
  },
  TypeScript: {
    iconUrl: "/icons/typescript.svg",
  },
  JavaScript: {
    iconUrl: "/icons/javascript.svg",
  },
  Vite: {
    iconUrl: "/icons/vitejs.svg",
  },
  Recoil: {
    iconUrl: "/icons/recoil.svg",
  },
  Zustand: {
    iconUrl: "/icons/zustand.webp",
    abbr: "ZS",
  },
  "TanStack Query": {
    iconUrl: "/icons/tanstack-query.webp",
  },
  SCSS: {
    iconUrl: "/icons/sass.svg",
  },
  "Tailwind CSS": {
    iconUrl: "/icons/tailwindcss.svg",
  },
  "shadcn/ui": {
    iconUrl: "/icons/shadcn.svg",
  },
  CSS: {
    iconUrl: "/icons/css3.svg",
  },
  "Three.js": {
    iconUrl: "/icons/threejs.svg",
  },
  "React Native": {
    iconUrl: "/icons/react.svg",
  },
  Expo: {
    iconUrl: "/icons/expo.svg",
  },
  "React Native Skia": {
    iconUrl: "/icons/skia.svg",
  },
};

export type TechName = keyof typeof TECH_ICONS;

export function getTechIcon(techName: TechName): TechIcon {
  return TECH_ICONS[techName];
}
