import { useEffect, useState } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import { badge } from "@/app/_constants/badge";
import { contact } from "@/app/_constants/contact";

// 카드를 끼우는 하드 케이스. 실제 케이스형 사원증처럼 카드(CR80)보다 조금 크고 두껍다
export const CASE_W = 1.6;
export const CASE_H = 2.5;
// 앞뒤 면 텍스처. 케이스와 가로세로 비율이 같다
export const TEX_W = 640;
export const TEX_H = 1000;
export const TEX_RADIUS = 40;
// 케이스 안에 끼운 카드가 보이는 영역(텍스처 좌표). 위쪽은 줄이 나오는 자리라 여백이 더 크다
export const INSERT = { x: 34, y: 70, w: 572, h: 896, r: 20, band: 110 };
export const CASE_COLOR = "#d6d0c5";

export interface BadgeAssets {
  front: CanvasTexture;
  back: CanvasTexture;
}

interface Palette {
  accent: string;
  card: string;
  ink: string;
  sans: string;
}

function toTexture(canvas: HTMLCanvasElement) {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  box: { x: number; y: number; w: number; h: number },
) {
  const scale = Math.max(box.w / img.naturalWidth, box.h / img.naturalHeight);
  const sw = box.w / scale;
  const sh = box.h / scale;
  ctx.drawImage(
    img,
    (img.naturalWidth - sw) / 2,
    (img.naturalHeight - sh) / 2,
    sw,
    sh,
    box.x,
    box.y,
    box.w,
    box.h,
  );
}

// 케이스 테두리 + 그 안에 끼운 카드. 앞뒤 공통 바탕
function drawFace(
  p: Palette,
  side: "front" | "back",
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context를 만들 수 없습니다");

  ctx.beginPath();
  ctx.roundRect(0, 0, TEX_W, TEX_H, TEX_RADIUS);
  ctx.fillStyle = CASE_COLOR;
  ctx.fill();

  ctx.beginPath();
  ctx.roundRect(INSERT.x, INSERT.y, INSERT.w, INSERT.h, INSERT.r);
  ctx.save();
  ctx.clip();
  ctx.fillStyle = p.card;
  ctx.fillRect(INSERT.x, INSERT.y, INSERT.w, INSERT.h);
  // 아래 띠는 직무를 찍는 자리라, 찍을 내용이 없는 뒷면에는 두지 않는다
  if (side === "front") {
    ctx.fillStyle = p.accent;
    ctx.fillRect(
      INSERT.x,
      INSERT.y + INSERT.h - INSERT.band,
      INSERT.w,
      INSERT.band,
    );
  }
  ctx.restore();
  // 케이스와 카드의 경계선. 케이스도 카드도 밝아서 진하게 둔다
  ctx.globalAlpha = 0.3;
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.textAlign = "center";
  ctx.fillStyle = p.ink;
  draw(ctx);
  return toTexture(canvas);
}

function readPalette(): Palette {
  // 색과 글꼴은 globals.css 토큰을 그대로 읽어 사이트와 어긋나지 않게 한다
  const root = getComputedStyle(document.documentElement);
  const body = getComputedStyle(document.body);
  return {
    accent: root.getPropertyValue("--accent").trim(),
    card: root.getPropertyValue("--foreground-bright").trim(),
    ink: root.getPropertyValue("--background").trim(),
    sans: body.fontFamily,
  };
}

function createAssets(
  img: HTMLImageElement,
  qr: HTMLImageElement,
  logo: HTMLImageElement,
): BadgeAssets {
  const p = readPalette();
  const center = TEX_W / 2;

  // Hero 글에 이미 있는 스택·상태는 빼고 신원(사진·이름·직무)만 둔다.
  // 텍스처 글자는 화면에서 약 0.4배로 줄어 보이므로 28px 아래로 내리지 않는다
  const front = drawFace(p, "front", (ctx) => {
    const photo = { x: 150, y: 180, w: 340, h: 436 };
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(photo.x, photo.y, photo.w, photo.h, 14);
    ctx.clip();
    drawCover(ctx, img, photo);
    ctx.restore();

    // 로고를 30px 글자 크기로 둔다: 윤곽선 상자 높이는 글자 크기의 0.94배(28), 윗끝은 기준선(INSERT.y + 70) 위 0.83배(25)
    const logoH = 28;
    const logoW = (logo.naturalWidth / logo.naturalHeight) * logoH;
    ctx.globalAlpha = 0.8;
    ctx.drawImage(logo, center - logoW / 2, INSERT.y + 45, logoW, logoH);
    ctx.globalAlpha = 1;

    // 실물 사원증처럼 이름을 크게, 그 아래 여권식 영문 이름을 작게, 직무는 아래 색 띠에 찍는다.
    // 이름 두 줄은 사진과 띠 사이의 세로 가운데에 놓는다
    ctx.font = `700 76px ${p.sans}`;
    ctx.fillText(badge.name, center, 744);
    ctx.globalAlpha = 0.75;
    ctx.font = `500 28px ${p.sans}`;
    ctx.letterSpacing = "3px";
    ctx.fillText(badge.nameEn, center, 788);
    ctx.letterSpacing = "0px";
    ctx.globalAlpha = 1;
    ctx.font = `600 32px ${p.sans}`;
    ctx.letterSpacing = "1px";
    ctx.fillText(badge.role, center, INSERT.y + INSERT.h - 44);
    ctx.letterSpacing = "0px";
  });

  // 뒷면은 연락처 용도라 로고 없이, 내용 블록을 카드 영역의 세로 가운데에 놓는다
  const back = drawFace(p, "back", (ctx) => {
    ctx.globalAlpha = 0.85;
    ctx.font = `400 30px ${p.sans}`;
    ctx.fillText(badge.noteLines[0], center, 283);
    ctx.fillText(badge.noteLines[1], center, 325);
    ctx.globalAlpha = 1;
    ctx.font = `600 32px ${p.sans}`;
    ctx.fillText(contact.email.value, center, 399);

    const qrSize = 280;
    ctx.drawImage(qr, center - qrSize / 2, 451, qrSize, qrSize);
    ctx.globalAlpha = 0.75;
    ctx.font = `500 28px ${p.sans}`;
    ctx.fillText(badge.qrCaption, center, 771);
  });

  return { front, back };
}

export function useBadgeAssets() {
  const [assets, setAssets] = useState<BadgeAssets | null>(null);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let created: BadgeAssets | null = null;
    let cancelled = false;
    const photo = new Image();
    photo.src = badge.photoSrc;
    const qr = new Image();
    qr.src = badge.qrSrc;
    const logo = new Image();
    logo.src = badge.logoSrc;

    Promise.all([
      photo.decode(),
      qr.decode(),
      logo.decode(),
      document.fonts.ready,
    ])
      .then(() => {
        if (cancelled) return;
        created = createAssets(photo, qr, logo);
        setAssets(created);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(new Error("사원증 텍스처를 만들지 못했습니다", { cause }));
      });

    return () => {
      cancelled = true;
      created?.front.dispose();
      created?.back.dispose();
    };
  }, []);

  // 렌더 중에 던져야 BadgeCanvas의 FallbackBoundary가 받아 멈춘 사원증 이미지를 남긴다
  if (error) throw error;
  return assets;
}
