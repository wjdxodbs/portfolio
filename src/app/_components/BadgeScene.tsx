"use client";

import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  interactionGroups,
  useAfterPhysicsStep,
  useRopeJoint,
  useSphericalJoint,
} from "@react-three/rapier";
import type { RapierRigidBody } from "@react-three/rapier";
import type { Group } from "three";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  DoubleSide,
  ExtrudeGeometry,
  MathUtils,
  PerspectiveCamera,
  SRGBColorSpace,
  Shape,
  PMREMGenerator,
  Vector3,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { badge } from "@/app/_constants/badge";
import { contact } from "@/app/_constants/contact";

// 카드를 끼우는 하드 케이스. 실제 케이스형 사원증처럼 카드(CR80)보다 조금 크고 두껍다
const CASE_W = 1.6;
const CASE_H = 2.5;
const CASE_D = 0.07;
const CASE_BEVEL = 0.012;
// 앞뒤 텍스처 평면을 몸통 면에서 띄우는 간격. 겹치면 면이 깜빡인다
const FACE_GAP = 0.002;
const TEX_W = 640;
const TEX_H = 1000;
const TEX_RADIUS = 40;
const CASE_RADIUS = (TEX_RADIUS / TEX_W) * CASE_W;
// 케이스 안에 끼운 카드가 보이는 영역(텍스처 좌표). 위쪽은 줄이 나오는 자리라 여백이 더 크다
const INSERT = { x: 34, y: 70, w: 572, h: 896, r: 20, band: 110 };

// 아이보리 케이스와 같은 계열 줄. 어두운 배경에서 케이스 윤곽이 또렷하게 읽히고, 액센트는 카드 아래 띠에만 남긴다.
// 줄은 케이스보다 한 단계 어둡게: 같은 밝기면 어두운 배경에서 흰 선처럼 튄다
const CASE_COLOR = "#d6d0c5";
const CORD_COLOR = "#b8b1a4";

// 클립 없이 줄이 케이스 윗면 양 끝(모서리 곡선 안쪽)에서 바로 나온다. 물리 고리는 윗면 가운데에 둔다
const CASE_TOP = CASE_H / 2;
const CORD_EXIT_GAP = CASE_W - 0.36;
const CORD_WIDTH = 0.045;
// 아래에서부터 곡선 길이의 이 비율만큼은 줄이 카드와 똑같이 돌고, 그 위에서 풀린다. 두 가닥 간격이 넓어
// 화면 안에서 풀리면 뒤집을 때 물방울 모양으로 오므라든다. 화면에 보이는 아래쪽(약 40%)보다 넉넉하게 잡는다
const CORD_TWIST_HOLD = 0.6;

// 줄 한 마디 길이. 마디 3개로 천장에서 고리까지 이어진다
const SEGMENT = 1;
// 처음에는 줄을 곧게 늘어뜨려 카드가 멈춰 있는 자세로 건다. 그 자리에 멈춘 모습을 찍은 이미지(badge-poster.webp)가
// 먼저 떠 있어서, 바뀌는 순간 카드가 움직이면 위치가 튄 것처럼 보인다. 마디 간격은 줄이 카드 무게로 늘어난 길이(실측)라
// 중력·마디 길이·감쇠·물리 단계를 바꾸면 다시 재야 한다
const START_DROP = SEGMENT * 1.047;
const JOINT_RADIUS = 0.1;
// 천장 고정점. 카메라 시야 위쪽 밖이라 줄이 화면 위에서 내려오는 것처럼 보인다
const ANCHOR_Y = 4;
// 카드 고리(윗변 가운데)가 마지막 마디에 닿도록 그 아래에 둔다
const CARD_START_Y = ANCHOR_Y - 3 * START_DROP - CASE_TOP;
// 캔버스가 화면 폭 전체를 덮으므로, 카드를 화면 폭의 이 비율만큼 오른쪽으로 옮겨 텍스트 옆에 건다
const ANCHOR_X_RATIO = 0.22;
// 넓은 모니터에서 카드가 글과 멀어지지 않게, 중심에서의 거리를 콘텐츠 폭(--container-width)의 이 비율로 제한한다.
// 1200px 기준 420px라 카드 오른쪽 끝이 콘텐츠 영역 안에 남는다
const ANCHOR_X_MAX_RATIO = 0.35;
// 목에 거는 줄처럼 두 가닥이 위로 갈수록 벌어지는 폭
const CORD_SPREAD = 0.45;
const CORD_ROWS = 32;
// 끝 단면을 케이스 윗변에 맞출 때 허용하는 최소 직각 성분. 0.5면 끝 너비가 최대 2배까지 늘어난다
const MITER_MIN = 0.5;
// 카드가 보여야 할 면(앞 또는 뒤)을 향하도록 되돌리는 힘
const FACE_GAIN = 0.12;
// 목표 각도와 이만큼(rad) 이상 어긋나 있으면 카드를 깨워 둔다. 물리 엔진은 느려진 물체를 재우는데,
// 그대로 두면 정면에서 20도쯤 틀어진 채 잠든다
const FACE_TOLERANCE = 0.01;
// 누른 자리에서 이만큼(px)도 안 움직이고 떼면 드래그가 아니라 클릭으로 본다
const CLICK_SLOP = 6;
// fov가 고정이라 카드의 화면 크기는 Hero 높이(--hero-min-height)에 비례한다. 태블릿은 Hero를 낮춰 카드를 줄인다
const CAMERA_Z = 10;
const CAMERA_FOV = 25;
// Hero 영역 높이만큼의 화면이 보여 주는 z=0 평면의 세로 길이
const HERO_VIEW_H = 2 * Math.tan(MathUtils.degToRad(CAMERA_FOV / 2)) * CAMERA_Z;
const GRAVITY_Y = -40;
const PHYSICS_STEP = 1 / 60;
const MAX_DPR = 1.5;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const SEGMENT_PROPS = {
  canSleep: true,
  colliders: false,
  angularDamping: 2,
  linearDamping: 2,
  // 충돌체는 무게를 주려고만 둔다. 서로 부딪히게 두면 고리와 카드가 겹쳐 가만히 있어도 튕긴다
  collisionGroups: interactionGroups(0, []),
} as const;

interface BadgeAssets {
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

// 모서리가 둥근 케이스 몸통. 앞뒤 면은 같은 윤곽의 텍스처 평면이 덮는다
function createCaseGeometry() {
  const w = CASE_W / 2 - CASE_BEVEL;
  const h = CASE_H / 2 - CASE_BEVEL;
  const r = CASE_RADIUS - CASE_BEVEL;
  const shape = new Shape()
    .moveTo(-w + r, -h)
    .lineTo(w - r, -h)
    .quadraticCurveTo(w, -h, w, -h + r)
    .lineTo(w, h - r)
    .quadraticCurveTo(w, h, w - r, h)
    .lineTo(-w + r, h)
    .quadraticCurveTo(-w, h, -w, h - r)
    .lineTo(-w, -h + r)
    .quadraticCurveTo(-w, -h, -w + r, -h);
  const depth = CASE_D - CASE_BEVEL * 2;
  return new ExtrudeGeometry(shape, {
    depth,
    bevelSize: CASE_BEVEL,
    bevelThickness: CASE_BEVEL,
    bevelSegments: 3,
  }).translate(0, 0, -depth / 2);
}

function useBadgeAssets() {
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

  // 렌더 중에 던져야 BadgeCanvas의 FallbackBoundary가 받아 CSS 사원증으로 바꾼다
  if (error) throw error;
  return assets;
}

// 가는 줄 한 가닥. 꼭짓점 버퍼를 한 번 만들고 매 프레임 위치만 덮어쓴다
function createStrap() {
  const rows = CORD_ROWS + 1;
  const index: number[] = [];
  for (let i = 0; i < CORD_ROWS; i++) {
    const a = i * 2;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(rows * 6), 3),
  );
  geometry.setIndex(index);
  return {
    geometry,
    centers: Array.from({ length: rows }, () => new Vector3()),
  };
}

type Strap = ReturnType<typeof createStrap>;

// useFrame 안에서 매 프레임 새 객체를 만들지 않도록 재사용하는 계산용 벡터
const pointerWorld = new Vector3();
const pointerDir = new Vector3();
const strapSide = new Vector3();
const strapEndFix = new Vector3();
const caseEdge = new Vector3();
const TOWARD_CAMERA = new Vector3(0, 0, 1);

// 곡선(고리 → 천장)을 따라 가닥을 놓는다. 케이스 윗면에서는 두 가닥이 CORD_EXIT_GAP만큼 떨어져 있고
// 위로 갈수록 벌어진다. end는 이 가닥이 실제로 붙어야 할 케이스 위 월드 좌표, edge는 케이스 윗변 방향
function layStrap(
  strap: Strap,
  curve: CatmullRomCurve3,
  side: 1 | -1,
  yaw: number,
  end: Vector3,
  edge: Vector3,
) {
  const { centers, geometry } = strap;
  centers.forEach((center, i) => {
    const t = i / CORD_ROWS;
    curve.getPoint(t, center);
    // 아래 끝은 카드와 같이 돌고 위로 갈수록 풀린다. 카드를 뒤집으면 줄이 한 번 꼬인다
    const twist = yaw * Math.min(1, (1 - t) / (1 - CORD_TWIST_HOLD));
    const reach = side * (CORD_EXIT_GAP / 2 + CORD_SPREAD * t);
    center.x += Math.cos(twist) * reach;
    center.z -= Math.sin(twist) * reach;
  });
  // 위 계산은 카드가 Y축으로만 돈다고 본다. 간격이 넓어 카드가 기울면 끝이 케이스에서 떨어지므로
  // 실제 끝점과의 차이를 아래쪽일수록 크게 더해 맞춘다
  strapEndFix.subVectors(end, centers[0]);
  centers.forEach((center, i) => {
    const fade = (1 - i / CORD_ROWS) ** 2;
    center.addScaledVector(strapEndFix, fade);
  });

  const position = geometry.getAttribute("position");
  centers.forEach((center, i) => {
    const next = centers[Math.min(i + 1, CORD_ROWS)];
    const prev = centers[Math.max(i - 1, 0)];
    strapSide
      .subVectors(next, prev)
      .cross(TOWARD_CAMERA)
      .normalize()
      .multiplyScalar(CORD_WIDTH / 2);
    // 끝은 줄에 직각으로 자르면 카드가 줄과 다른 각도로 기울 때 한쪽 모서리가 케이스 윗변에서 떠 틈이 보인다.
    // 끝 단면을 케이스 윗변에 눕혀(마이터) 두 꼭짓점이 모두 윗변에 닿게 한다. 너비는 줄에 직각인 성분으로 맞추고,
    // 윗변이 줄과 거의 나란해지면 끝이 길게 늘어나므로 배율을 제한한다
    if (i === 0) {
      const along = edge.dot(strapSide) / (CORD_WIDTH / 2);
      const scale =
        CORD_WIDTH /
        2 /
        (Math.sign(along || 1) * Math.max(Math.abs(along), MITER_MIN));
      strapSide.copy(edge).multiplyScalar(scale);
    }
    position.setXYZ(
      i * 2,
      center.x - strapSide.x,
      center.y - strapSide.y,
      center.z - strapSide.z,
    );
    position.setXYZ(
      i * 2 + 1,
      center.x + strapSide.x,
      center.y + strapSide.y,
      center.z + strapSide.z,
    );
  });
  position.needsUpdate = true;
}

// 광택 재질이 비출 주변 환경. three에 들어 있는 RoomEnvironment를 미리 걸러(PMREM) 장면 환경으로 쓴다.
// 앞뒤 면은 meshBasicMaterial이라 영향을 받지 않아 사진 색은 그대로다
function StudioEnvironment() {
  const gl = useThree((state) => state.gl);
  // 따로 지우지 않는다: 이 컴포넌트는 Canvas와 함께만 사라지고, 그때 r3f가 렌더러를 dispose하고
  // 컨텍스트를 해제해 GPU 자원이 모두 풀린다. 이펙트 cleanup으로 지우면 개발 모드 StrictMode가
  // cleanup 뒤 다시 마운트할 때 이미 지운 텍스처를 써서 반사가 사라진다
  const [env] = useState(() => {
    const pmrem = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const texture = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();
    return texture;
  });

  // attach로 장면의 environment에 걸고, 언마운트되면 r3f가 원래 값으로 되돌린다
  return <primitive object={env} attach="environment" />;
}

// 카드 앞 투명 커버: 텍스처 안의 카드 영역(INSERT)과 같은 크기·위치
const COVER_W = (INSERT.w / TEX_W) * CASE_W;
const COVER_H = (INSERT.h / TEX_H) * CASE_H;
const COVER_Y = -((INSERT.y + INSERT.h / 2 - TEX_H / 2) / TEX_H) * CASE_H;

// 캔버스는 Hero 아래 노트 띠까지 덮지만, 카드 크기와 위치는 Hero 높이만 보고 정한다.
// 크기가 바뀔 때(브레이크포인트 전환) 스토어가 갱신되며 다시 읽힌다
function useHeroHeight() {
  return useThree((state) =>
    parseFloat(
      getComputedStyle(state.gl.domElement).getPropertyValue(
        "--hero-min-height",
      ),
    ),
  );
}

// 캔버스가 화면 밖으로 나가면 그리기와 물리 계산(useFrame으로 돈다)을 멈추고, 돌아오면 다시 돌린다.
// setFrameloop가 시계를 새로 시작하므로 멈춘 동안의 시간이 한 프레임에 몰리지 않는다
function PauseWhenOffscreen() {
  const canvas = useThree((state) => state.gl.domElement);
  const setFrameloop = useThree((state) => state.setFrameloop);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setFrameloop(entry.isIntersecting ? "always" : "never");
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [canvas, setFrameloop]);

  return null;
}

interface ContextLossWatcherProps {
  onContextLost: () => void;
}

// 뜬 뒤에 GPU가 재설정되면 캔버스가 흰색으로 남는다. 렌더 오류가 아니라 FallbackBoundary가 잡지 못하므로 직접 듣는다.
// r3f도 언마운트 뒤 컨텍스트를 일부러 해제하므로, 그 이벤트는 듣지 않게 cleanup에서 뗀다
function ContextLossWatcher({ onContextLost }: ContextLossWatcherProps) {
  const canvas = useThree((state) => state.gl.domElement);

  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onContextLost);
    return () => canvas.removeEventListener("webglcontextlost", onContextLost);
  }, [canvas, onContextLost]);

  return null;
}

// Hero 높이짜리 화면을 기준 시야로 두고, 캔버스의 나머지(노트 띠)는 그 아래로 이어 보여 준다.
// 그래서 캔버스가 길어져도 카드가 커지거나 내려가지 않고, 아래로 끌면 노트 위까지 따라온다
function HeroCamera() {
  // 카메라는 R3F 스토어가 가진 three 객체라 effect 안에서 꺼내 직접 설정한다
  const get = useThree((state) => state.get);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  const heroHeight = useHeroHeight();

  useLayoutEffect(() => {
    const { camera } = get();
    if (!(camera instanceof PerspectiveCamera)) return;
    // R3F가 크기 변경 때 aspect를 캔버스 비율로 덮어쓰지 않게 한다
    camera.manual = true;
    camera.aspect = width / heroHeight;
    camera.setViewOffset(width, heroHeight, 0, 0, width, height);
  }, [get, width, height, heroHeight]);

  return null;
}

interface BadgeProps {
  assets: BadgeAssets;
  onReady: () => void;
}

function Badge({ assets, onReady }: BadgeProps) {
  const readySent = useRef(false);
  // rapier v2의 joint 훅 타입이 RefObject<RapierRigidBody>(null 불가)만 받아서 null!로 초기화한다
  const fixed = useRef<RapierRigidBody>(null!);
  const j1 = useRef<RapierRigidBody>(null!);
  const j2 = useRef<RapierRigidBody>(null!);
  const j3 = useRef<RapierRigidBody>(null!);
  const card = useRef<RapierRigidBody>(null!);
  // 화면에 그려진 카드. 끈 끝은 물리 몸체가 아니라 이 위치에 붙인다
  const cardView = useRef<Group>(null);
  const heroHeight = useHeroHeight();
  const pixelWidth = useThree((state) => state.size.width);
  // 화면 1px이 z=0 평면에서 차지하는 길이. 캔버스 높이가 아니라 Hero 높이로 정해진다
  const worldPerPx = HERO_VIEW_H / heroHeight;
  const [containerWidth] = useState(() =>
    parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue(
        "--container-width",
      ),
    ),
  );
  const anchorX = Math.min(
    pixelWidth * worldPerPx * ANCHOR_X_RATIO,
    containerWidth * ANCHOR_X_MAX_RATIO * worldPerPx,
  );
  // 몸체는 처음 기준점에 한 번만 놓는다. rapier는 몸체를 만들 때 부모의 월드 행렬을 한 번만 읽어서,
  // 기준점이 바뀔 때 감싼 group을 옮기면 카드 그림만 밀리고 물리 위치(끈이 따라가는 값)는 남아 둘이 어긋난다
  const [startX] = useState(anchorX);
  const startJoint = (i: number): [number, number, number] => [
    startX,
    ANCHOR_Y - i * START_DROP,
    0,
  ];
  const [dragOffset, setDragOffset] = useState<Vector3 | null>(null);
  const hovered = useRef(false);
  const flipped = useRef(false);
  const yaw = useRef(0);
  const pressAt = useRef({ x: 0, y: 0 });
  const [straps] = useState(() => [createStrap(), createStrap()] as const);
  const [curve] = useState(
    () =>
      new CatmullRomCurve3([
        new Vector3(),
        new Vector3(),
        new Vector3(),
        new Vector3(),
      ]),
  );

  const [caseGeometry] = useState(createCaseGeometry);
  const [strapEnds] = useState(() => [new Vector3(), new Vector3()] as const);

  useEffect(
    () => () => {
      straps.forEach((strap) => strap.geometry.dispose());
      caseGeometry.dispose();
    },
    [straps, caseGeometry],
  );

  // 카드 위에 커서를 둔 채 창을 줄여 캔버스가 사라지면 pointerout이 오지 않아 손 모양 커서가 남는다
  useEffect(
    () => () => {
      document.body.style.cursor = "";
    },
    [],
  );

  // 창 크기가 바뀌어 기준점이 움직이면 줄과 카드 전체를 같은 거리만큼 옮긴다. 고정점만 옮기면 카드가 크게 흔들린다
  useEffect(() => {
    const fixedBody = fixed.current;
    if (!fixedBody) return;
    const dx = anchorX - fixedBody.translation().x;
    if (dx === 0) return;
    [fixed, j1, j2, j3, card].forEach((ref) => {
      const body = ref.current;
      if (!body) return;
      const p = body.translation();
      body.setTranslation({ x: p.x + dx, y: p.y, z: p.z }, true);
    });
  }, [anchorX]);

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], SEGMENT]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], SEGMENT]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], SEGMENT]);
  useSphericalJoint(j3, card, [
    [0, 0, 0],
    [0, CASE_TOP, 0],
  ]);

  // 돌리는 힘은 화면 프레임이 아니라 물리 단계마다 준다. 프레임마다 주면 주사율이 높은 모니터에서 더 세게 돈다
  useAfterPhysicsStep(() => {
    const cardBody = card.current;
    if (!cardBody) return;
    // 카드의 Y축 회전각. -π~π에서 끊기지 않게 누적해서 쓴다: 끊기면 뒤집힌 상태(π 근처)에서
    // 줄 꼬임 방향이 프레임마다 바뀌고, 뒤집을 때마다 같은 방향으로 돌아 줄이 계속 감긴다
    const q = cardBody.rotation();
    const rawYaw = Math.atan2(
      2 * (q.w * q.y + q.x * q.z),
      1 - 2 * (q.y * q.y + q.x * q.x),
    );
    const step = rawYaw - yaw.current;
    yaw.current += Math.atan2(Math.sin(step), Math.cos(step));

    // 보여야 할 면을 향해 Y축으로 돌린다. 목표에 닿은 뒤에는 깨우지 않는다:
    // 단계마다 깨우면 멈춰야 할 때도 계속 떨린다
    const spin = cardBody.angvel();
    const error = (flipped.current ? Math.PI : 0) - yaw.current;
    cardBody.setAngvel(
      { x: spin.x, y: spin.y + error * FACE_GAIN, z: spin.z },
      Math.abs(error) > FACE_TOLERANCE,
    );
  });

  useFrame((state) => {
    const bodies = [fixed, j1, j2, j3, card].map((ref) => ref.current);
    const [fixedBody, b1, b2, b3, cardBody] = bodies;
    if (!fixedBody || !b1 || !b2 || !b3 || !cardBody) return;
    if (!readySent.current) {
      readySent.current = true;
      onReady();
    }

    if (dragOffset) {
      pointerWorld
        .set(state.pointer.x, state.pointer.y, 0.5)
        .unproject(state.camera);
      pointerDir.copy(pointerWorld).sub(state.camera.position).normalize();
      pointerWorld.add(
        pointerDir.multiplyScalar(state.camera.position.length()),
      );
      bodies.forEach((body) => body?.wakeUp());
      cardBody.setNextKinematicTranslation({
        x: pointerWorld.x - dragOffset.x,
        y: pointerWorld.y - dragOffset.y,
        z: pointerWorld.z - dragOffset.z,
      });
    }

    [b3, b2, b1, fixedBody].forEach((body, i) => {
      curve.points[i].copy(body.translation());
    });
    // 끈 끝은 그려진 카드(RigidBody가 위치를 넣는 부모 객체)에서 구한다. 카드는 물리 단계 사이를
    // 보간해 그려져 물리 위치보다 반 단계쯤 뒤처지므로, 물리 위치로 붙이면 빠르게 움직일 때 끈과 카드가 떨어져 보인다.
    // 부모가 장면 바로 아래라 position·quaternion이 곧 월드 좌표다
    const cardObject = cardView.current?.parent;
    if (cardObject) {
      caseEdge.set(1, 0, 0).applyQuaternion(cardObject.quaternion);
      straps.forEach((strap, i) => {
        const side = i === 0 ? -1 : 1;
        strapEnds[i]
          .set((side * CORD_EXIT_GAP) / 2, CASE_TOP, 0)
          .applyQuaternion(cardObject.quaternion)
          .add(cardObject.position);
        layStrap(strap, curve, side, yaw.current, strapEnds[i], caseEdge);
      });
    }
  });

  // 움직임 줄이기에서는 도는 모습과 흔들림 없이, 보여야 할 면으로 멈춘 자세에 바로 놓는다
  const settleIfReducedMotion = () => {
    const fixedBody = fixed.current;
    if (!fixedBody || !window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    const { x } = fixedBody.translation();
    const still = { x: 0, y: 0, z: 0 };
    [j1, j2, j3, card].forEach((ref, i) => {
      const body = ref.current;
      if (!body) return;
      const isCard = ref === card;
      const y = isCard ? CARD_START_Y : ANCHOR_Y - (i + 1) * START_DROP;
      const turned = isCard && flipped.current;
      body.setTranslation({ x, y, z: 0 }, true);
      body.setRotation(
        { x: 0, y: turned ? 1 : 0, z: 0, w: turned ? 0 : 1 },
        true,
      );
      body.setLinvel(still, true);
      body.setAngvel(still, true);
    });
    yaw.current = flipped.current ? Math.PI : 0;
  };

  const flip = () => {
    flipped.current = !flipped.current;
    [fixed, j1, j2, j3, card].forEach((ref) => ref.current?.wakeUp());
  };

  const movedSincePress = (e: PointerEvent) =>
    Math.hypot(e.clientX - pressAt.current.x, e.clientY - pressAt.current.y);

  // 마우스는 끌 수 있고, 누르고 바로 떼면 뒤집는다. 터치(태블릿)는 끌기가 페이지 스크롤과
  // 겹치므로 끌기 없이 탭으로 뒤집기만 한다
  // 카드 몸통과 앞면이 겹쳐 있어 이벤트가 맞은 물체 수만큼 두 번 온다. 탭이 두 번 뒤집어
  // 제자리로 돌아가지 않도록 첫 번째에서 멈춘다
  const press = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    pressAt.current = { x: e.nativeEvent.clientX, y: e.nativeEvent.clientY };
    if (e.nativeEvent.pointerType !== "mouse" || !card.current) return;
    // 끄는 동안 커서가 캔버스 위 글자나 캔버스 밖으로 가도 움직임을 캔버스가 계속 받게 붙잡는다.
    // 놓치면 커서 위치가 갱신되지 않아 카드가 그 자리에 멈춘다
    const canvas = e.nativeEvent.target;
    if (canvas instanceof Element) canvas.setPointerCapture(e.pointerId);
    document.body.style.cursor = "grabbing";
    setDragOffset(e.point.clone().sub(card.current.translation()));
  };

  const tap = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.nativeEvent.pointerType === "mouse") return;
    if (movedSincePress(e.nativeEvent) >= CLICK_SLOP) return;
    flip();
    settleIfReducedMotion();
  };

  // 손을 떼는 것은 카드가 아니라 창 전체에서 듣는다. 빠르게 끌다 떼면 카드가 아직 커서 밑에
  // 오지 못해 카드의 pointerup이 오지 않고, 그러면 카드가 커서에 붙은 채 풀리지 않는다
  useEffect(() => {
    if (!dragOffset) {
      // 놓을 때 RigidBody가 자기 effect에서 위치와 종류를 다시 쓰므로, 그 뒤에 도는 여기서 자세를 잡는다
      settleIfReducedMotion();
      return;
    }

    const release = () => {
      setDragOffset(null);
      document.body.style.cursor = hovered.current ? "grab" : "";
    };
    const releaseOrFlip = (e: PointerEvent) => {
      release();
      if (movedSincePress(e) < CLICK_SLOP) flip();
    };

    window.addEventListener("pointerup", releaseOrFlip);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointerup", releaseOrFlip);
      window.removeEventListener("pointercancel", release);
    };
  }, [dragOffset]);

  return (
    <>
      <RigidBody
        ref={fixed}
        position={startJoint(0)}
        {...SEGMENT_PROPS}
        type="fixed"
      />
      <RigidBody ref={j1} position={startJoint(1)} {...SEGMENT_PROPS}>
        <BallCollider args={[JOINT_RADIUS]} />
      </RigidBody>
      <RigidBody ref={j2} position={startJoint(2)} {...SEGMENT_PROPS}>
        <BallCollider args={[JOINT_RADIUS]} />
      </RigidBody>
      <RigidBody ref={j3} position={startJoint(3)} {...SEGMENT_PROPS}>
        <BallCollider args={[JOINT_RADIUS]} />
      </RigidBody>
      <RigidBody
        ref={card}
        position={[startX, CARD_START_Y, 0]}
        {...SEGMENT_PROPS}
        type={dragOffset ? "kinematicPosition" : "dynamic"}
      >
        <CuboidCollider args={[CASE_W / 2, CASE_H / 2, CASE_D / 2]} />
        <group
          ref={cardView}
          onPointerDown={press}
          onPointerUp={tap}
          onPointerOver={() => {
            hovered.current = true;
            if (!dragOffset) document.body.style.cursor = "grab";
          }}
          onPointerOut={() => {
            hovered.current = false;
            if (!dragOffset) document.body.style.cursor = "";
          }}
        >
          <mesh geometry={caseGeometry}>
            <meshPhysicalMaterial
              color={CASE_COLOR}
              roughness={0.4}
              clearcoat={1}
              clearcoatRoughness={0.15}
            />
          </mesh>
          {/* 카드를 케이스에 끼운 것처럼 보이게 앞뒤에 얇은 투명 광택 면을 덮는다. 색은 검정에 더하기 혼합이라
              비친 빛만 얹힌다: 흰색으로 반투명하게 덮으면 사진 전체가 뿌옇게 밝아진다 */}
          {[1, -1].map((side) => (
            <mesh
              key={side}
              position={[0, COVER_Y, side * (CASE_D / 2 + FACE_GAP * 2)]}
              rotation={[0, side === 1 ? 0 : Math.PI, 0]}
            >
              <planeGeometry args={[COVER_W, COVER_H]} />
              <meshPhysicalMaterial
                color="#000000"
                blending={AdditiveBlending}
                transparent
                opacity={0.12}
                roughness={0.05}
                clearcoat={1}
                envMapIntensity={1.5}
                depthWrite={false}
              />
            </mesh>
          ))}
          {/* 앞뒤 면. 조명과 톤 매핑을 받으면 사진이 원본보다 밝게 뜨므로 텍스처 색을 그대로 낸다 */}
          <mesh position={[0, 0, CASE_D / 2 + FACE_GAP]}>
            <planeGeometry args={[CASE_W, CASE_H]} />
            <meshBasicMaterial
              map={assets.front}
              alphaTest={0.5}
              toneMapped={false}
            />
          </mesh>
          <mesh
            position={[0, 0, -CASE_D / 2 - FACE_GAP]}
            rotation={[0, Math.PI, 0]}
          >
            <planeGeometry args={[CASE_W, CASE_H]} />
            <meshBasicMaterial
              map={assets.back}
              alphaTest={0.5}
              toneMapped={false}
            />
          </mesh>
        </group>
      </RigidBody>
      {straps.map((strap, i) => (
        <mesh key={i} geometry={strap.geometry} frustumCulled={false}>
          <meshBasicMaterial color={CORD_COLOR} side={DoubleSide} />
        </mesh>
      ))}
    </>
  );
}

interface BadgeSceneProps {
  // 카드가 처음 그려질 때 한 번 부른다. BadgeCanvas가 이때 자리채움 카드를 걷는다
  onReady: () => void;
  // 뜬 뒤 WebGL 컨텍스트를 잃으면 부른다. BadgeCanvas가 이때 CSS 사원증으로 바꾼다
  onContextLost: () => void;
}

export default function BadgeScene({
  onReady,
  onContextLost,
}: BadgeSceneProps) {
  const assets = useBadgeAssets();

  return (
    <Canvas
      camera={{ position: [0, 0, CAMERA_Z], fov: CAMERA_FOV }}
      dpr={[1, MAX_DPR]}
    >
      <HeroCamera />
      <PauseWhenOffscreen />
      <ContextLossWatcher onContextLost={onContextLost} />
      {/* 환경 반사로 케이스 광택을, 뒤쪽 보조광으로 케이스 윤곽을 살린다 */}
      <StudioEnvironment />
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 5, 4]} intensity={2.5} />
      <directionalLight
        position={[-4, 2, -3]}
        intensity={1.5}
        color="#fff4e6"
      />
      {/* 물리 엔진 WASM 초기화는 텍스처를 기다리지 않고 바로 시작한다. 둘을 차례로 기다리면 첫 화면이 그만큼 늦다 */}
      <Suspense fallback={null}>
        {/* 물리 계산과 카드 보간을 다른 프레임 작업보다 먼저 끝내, Badge가 이번 프레임에 그려질 카드 위치를 읽게 한다 */}
        <Physics
          gravity={[0, GRAVITY_Y, 0]}
          timeStep={PHYSICS_STEP}
          interpolate
          updatePriority={-1}
        >
          {assets && <Badge assets={assets} onReady={onReady} />}
        </Physics>
      </Suspense>
    </Canvas>
  );
}
