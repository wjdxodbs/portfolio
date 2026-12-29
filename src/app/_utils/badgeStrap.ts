import { BufferAttribute, BufferGeometry, Vector3 } from "three";
import type { CatmullRomCurve3 } from "three";
import { CASE_W } from "./badgeFaces";

// 아이보리 케이스와 같은 계열 줄. 어두운 배경에서 케이스 윤곽이 또렷하게 읽히고, 액센트는 카드 아래 띠에만 남긴다.
// 줄은 케이스보다 한 단계 어둡게: 같은 밝기면 어두운 배경에서 흰 선처럼 튄다
export const CORD_COLOR = "#b8b1a4";

// 클립 없이 줄이 케이스 윗면 양 끝(모서리 곡선 안쪽)에서 바로 나온다
export const CORD_EXIT_GAP = CASE_W - 0.36;
const CORD_WIDTH = 0.045;
// 아래에서부터 곡선 길이의 이 비율만큼은 줄이 카드와 똑같이 돌고, 그 위에서 풀린다. 두 가닥 간격이 넓어
// 화면 안에서 풀리면 뒤집을 때 물방울 모양으로 오므라든다. 화면에 보이는 아래쪽(약 40%)보다 넉넉하게 잡는다
const CORD_TWIST_HOLD = 0.6;
// 목에 거는 줄처럼 두 가닥이 위로 갈수록 벌어지는 폭
const CORD_SPREAD = 0.45;
const CORD_ROWS = 32;
// 끝 단면을 케이스 윗변에 맞출 때 허용하는 최소 직각 성분. 0.5면 끝 너비가 최대 2배까지 늘어난다
const MITER_MIN = 0.5;

// 가는 줄 한 가닥. 꼭짓점 버퍼를 한 번 만들고 매 프레임 위치만 덮어쓴다
export function createStrap() {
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

// 매 프레임 새 객체를 만들지 않도록 재사용하는 계산용 벡터
const strapSide = new Vector3();
const strapEndFix = new Vector3();
const TOWARD_CAMERA = new Vector3(0, 0, 1);

// 곡선(고리 → 천장)을 따라 가닥을 놓는다. 케이스 윗면에서는 두 가닥이 CORD_EXIT_GAP만큼 떨어져 있고
// 위로 갈수록 벌어진다. end는 이 가닥이 실제로 붙어야 할 케이스 위 월드 좌표, edge는 케이스 윗변 방향
export function layStrap(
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
