import type { Metadata } from "next";
import { Suspense } from "react";
import Hero from "@/app/_components/Hero";
import Stack from "@/app/_components/Stack";
import Experience from "@/app/_components/Experience";
import SectionDots from "@/app/_components/SectionDots";
import ProjectModalFromUrl from "@/app/(withHeader)/projects/_components/ProjectModalFromUrl";
import { SITE_URL } from "@/app/_constants/site";

export const metadata: Metadata = {
  alternates: {
    canonical: SITE_URL,
  },
};

export default function Home() {
  return (
    <>
      <Hero />
      <Stack />
      <Experience />
      {/* 화면 위치는 fixed라 그대로, DOM은 본문 뒤에 둬 Tab이 Hero CTA부터 닿게 한다 */}
      <SectionDots />
      {/* 수상작 링크로 여는 상세. Projects로 옮겨 가지 않고 홈 위에 띄워, 닫으면 보던 자리로 돌아온다 */}
      <Suspense fallback={null}>
        <ProjectModalFromUrl />
      </Suspense>
    </>
  );
}
