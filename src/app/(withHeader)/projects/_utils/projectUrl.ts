import type { MouseEvent } from "react";
import { projects } from "@/app/(withHeader)/projects/_constants/projects";

/** 모달이 닫힌 뒤 포커스를 돌려받을, 상세를 연 링크의 id */
export const getTriggerId = (id: string) => `project-${id}`;

const isProjectInUrl = (id: string) =>
  new URLSearchParams(window.location.search).get("project") === id;

export const openProject = (e: MouseEvent<HTMLAnchorElement>) => {
  // 보조키를 누른 클릭은 브라우저에 맡겨 새 탭·새 창으로 열리게 한다(가운데 클릭은 click이 오지 않는다)
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  // 주소는 바로 바뀌고 모달은 조금 뒤에 뜬다. 그사이 어느 링크든 또 누르면 기록이 두 번 쌓인다
  if (projects.some((project) => isProjectInUrl(project.id))) return;
  // 홈의 구역 점을 눌러 주소에 #이 남아 있으면, 닫고 돌아올 때 브라우저가 보던 자리 대신 그 구역의 맨 위로 옮긴다
  if (window.location.hash) {
    window.history.replaceState(null, "", window.location.pathname);
  }
  // 표시는 새로고침이나 앞으로 가기 뒤에도 남아, 바로 앞 기록이 링크를 누른 페이지임을 알려 준다
  window.history.pushState(
    { openedFromLink: true },
    "",
    e.currentTarget.href,
  );
};

export const leaveProject = (id: string) => {
  // 닫히는 동안 뒤로 가기를 눌렀으면 이미 나갔으므로 또 이동하지 않는다
  if (!isProjectInUrl(id)) return;
  if (window.history.state?.openedFromLink) {
    window.history.back();
  } else {
    window.history.replaceState(null, "", window.location.pathname);
  }
};
