import type { Metadata } from "next";
import Hero from "@/app/_components/Hero";
import Stack from "@/app/_components/Stack";
import Experience from "@/app/_components/Experience";
import SectionDots from "@/app/_components/SectionDots";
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
    </>
  );
}
