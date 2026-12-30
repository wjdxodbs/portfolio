import type { NextConfig } from "next";
import { resume } from "./src/app/_constants/contact";

const nextConfig: NextConfig = {
  // next dev가 실행할 때마다 AGENTS.md를 만들지 않게 한다. 작업 규칙은 CLAUDE.md에 직접 쓴다
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    // Vercel 이미지 최적화는 무료 한도를 넘으면 402를 반환해 이미지가 보이지 않는다
    unoptimized: true,
  },
  headers: () => [
    {
      source: "/:path*",
      headers: [
        // 다른 사이트가 iframe으로 끼워 넣지 못하게 한다
        { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        { key: "X-Content-Type-Options", value: "nosniff" },
      ],
    },
    // Vercel이 붙이는 filename="resume.pdf"가 링크의 download 이름보다 우선해서, 응답에도 같은 이름을 넣는다
    {
      source: resume.href,
      headers: [
        // 링크로는 열리지만 검색 결과에는 나오지 않게 한다
        { key: "X-Robots-Tag", value: "noindex" },
        {
          key: "Content-Disposition",
          value: `inline; filename="resume.pdf"; filename*=UTF-8''${encodeURIComponent(resume.fileName)}`,
        },
      ],
    },
  ],
};

export default nextConfig;
