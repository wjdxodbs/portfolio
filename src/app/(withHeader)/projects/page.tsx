import type { Metadata } from "next";
import { Suspense } from "react";
import ProjectList from "./_components/ProjectList";
import ProjectModalFromUrl from "./_components/ProjectModalFromUrl";
import SectionHeader from "@/components/common/SectionHeader";
import { OG_IMAGE, OG_SITE, SITE_URL } from "@/app/_constants/site";

export const metadata: Metadata = {
  title: "Projects | 정태윤 포트폴리오",
  description: "정태윤이 진행한 개인 프로젝트와 팀 프로젝트를 소개합니다.",
  alternates: { canonical: `${SITE_URL}/projects` },
  openGraph: {
    ...OG_SITE,
    url: `${SITE_URL}/projects`,
    images: [OG_IMAGE],
  },
};

export default function ProjectsPage() {
  return (
    <div className="page-layout">
      <div className="container">
        <SectionHeader label="Projects" as="h1" />

        <ProjectList />
        <Suspense fallback={null}>
          <ProjectModalFromUrl />
        </Suspense>
      </div>
    </div>
  );
}
