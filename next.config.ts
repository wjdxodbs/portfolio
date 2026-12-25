import type { NextConfig } from "next";
import { resume } from "./src/app/_constants/contact";

const nextConfig: NextConfig = {
  images: {
    // Vercel 이미지 최적화는 무료 한도를 넘으면 402를 반환해 이미지가 보이지 않는다
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.jsdelivr.net",
        pathname: "/gh/devicons/devicon/icons/**",
      },
    ],
  },
  // Vercel이 붙이는 filename="resume.pdf"가 링크의 download 이름보다 우선해서, 응답에도 같은 이름을 넣는다
  headers: () => [
    {
      source: resume.href,
      headers: [
        {
          key: "Content-Disposition",
          value: `inline; filename="resume.pdf"; filename*=UTF-8''${encodeURIComponent(resume.fileName)}`,
        },
      ],
    },
  ],
};

export default nextConfig;
