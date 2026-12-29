"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Project } from "@/app/(withHeader)/projects/_types/project";
import { X } from "lucide-react";
import ProjectThumbnail from "./ProjectThumbnail";
import ProjectModalHeader from "./ProjectModalHeader";
import ProjectModalInfoGrid from "./ProjectModalInfoGrid";
import ProjectModalSection from "./ProjectModalSection";
import ProjectModalRetrospect from "./ProjectModalRetrospect";
import styles from "./ProjectModal.module.css";

const MODAL_CLOSE_DURATION_MS = 300;

interface ProjectModalProps {
  project: Project;
  /** 닫힌 뒤 포커스를 돌려줄 목록 링크의 id */
  triggerId: string;
  onClose: () => void;
}

export default function ProjectModal({
  project,
  triggerId,
  onClose,
}: ProjectModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const pressedOverlayRef = useRef(false);
  const [isClosing, setIsClosing] = useState(false);

  // 정리할 때 dialog가 아직 문서에 있어야 포커스가 돌아가므로 useLayoutEffect를 쓴다
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.showModal();
    // 첫 포커스를 스크롤 영역에 둬야 화살표와 PageDown이 바로 듣는다
    scrollAreaRef.current?.focus();
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
      dialog.close();
      // 연 링크로는 브라우저가 스크롤 없이 돌려준다. 주소로 바로 들어왔거나 Safari에서 눌러 열었을 때만 직접 옮긴다
      const trigger = document.getElementById(triggerId);
      if (!trigger || document.activeElement === trigger) return;
      trigger.focus({ preventScroll: true });
      // focus의 부드러운 스크롤은 React가 이전 스크롤 위치를 되돌리며 취소하므로 행까지 바로 옮긴다
      trigger
        .closest("li")
        ?.scrollIntoView({ block: "nearest", behavior: "instant" });
    };
  }, [triggerId]);

  useEffect(() => {
    if (!isClosing) return;

    const isMotionReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timeout = setTimeout(
      () => dialogRef.current?.close(),
      isMotionReduced ? 0 : MODAL_CLOSE_DURATION_MS,
    );
    return () => clearTimeout(timeout);
  }, [isClosing]);

  const startClosing = () => setIsClosing(true);

  return (
    <dialog
      ref={dialogRef}
      className={`${styles.overlay} ${isClosing ? styles.overlayClosing : ""}`}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        startClosing();
      }}
      // 연속 Esc는 cancel 없이 바로 닫히므로 주소는 여기서만 되돌린다.
      // 개발 모드는 effect를 두 번 돌려, 다시 열린 뒤에 앞선 close 이벤트가 온다
      onClose={(e) => {
        if (!e.currentTarget.open) onClose();
      }}
      // 본문에서 글자를 끌다 바깥에서 떼어도 click은 바깥에서 난다
      onMouseDown={(e) => {
        pressedOverlayRef.current = e.target === e.currentTarget;
        // 바깥을 눌러도 포커스가 스크롤 영역에 남아야 화살표 키가 계속 듣는다
        if (pressedOverlayRef.current) e.preventDefault();
      }}
      onClick={(e) => {
        // 행을 더블클릭하면 두 번째 클릭이 막 열린 모달 바깥에 닿는다
        if (
          pressedOverlayRef.current &&
          e.target === e.currentTarget &&
          e.detail <= 1
        ) {
          startClosing();
        }
      }}
    >
      <div className={`${styles.modal} ${isClosing ? styles.modalClosing : ""}`}>
        <button
          type="button"
          className={styles.closeButton}
          onClick={startClosing}
          aria-label="닫기"
        >
          <X size={20} aria-hidden="true" />
        </button>

        <div
          ref={scrollAreaRef}
          className={styles.scrollArea}
          tabIndex={0}
          role="region"
          aria-label="프로젝트 상세 내용"
        >
          <ProjectThumbnail
            project={project}
            sizes="(max-width: 480px) 100vw, (max-width: 640px) calc(100vw - 48px), 800px"
          />

          <div className={styles.body}>
            <ProjectModalHeader project={project} />
            <ProjectModalInfoGrid project={project} />
            <ProjectModalSection
              label="프로젝트 개요"
              items={project.overview}
            />
            <ProjectModalSection label="담당 업무" items={project.tasks} />
            <ProjectModalSection label="고민했던 점" items={project.concerns} />

            <ProjectModalRetrospect items={project.retrospect} />
          </div>
        </div>
      </div>
    </dialog>
  );
}
