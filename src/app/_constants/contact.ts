import type { ContactItem, SocialItem } from "@/app/_types/contact";

export const contact = {
  email: {
    value: "wjdxodbs52@naver.com",
    href: "mailto:wjdxodbs52@naver.com",
  },
  phone: {
    value: "010-6255-4002",
    href: "tel:010-6255-4002",
  },
} satisfies Record<"email" | "phone", ContactItem>;

export const residence = { value: "서울 관악구" } as const;

export const socials = {
  github: {
    href: "https://github.com/wjdxodbs",
    description: "프로젝트 코드",
    displayLabel: "github.com/wjdxodbs",
  },
  blog: {
    href: "https://exultant-dish-a7c.notion.site/fbc464f7f2454acb89e173cdc6222fea",
    description: "개발하며 정리한 글",
    displayLabel: "Notion",
  },
} satisfies Record<"github" | "blog", SocialItem>;

// 홈 Hero와 Contact가 같은 파일을 같은 이름으로 내려받게 한다
export const resume = {
  href: "/resume.pdf",
  fileName: "프론트엔드 개발자 정태윤 이력서.pdf",
} as const;
