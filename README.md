# 정태윤 | Frontend Developer Portfolio

프론트엔드 개발자 정태윤의 포트폴리오 사이트입니다. Next.js App Router와 Server Component 중심으로 만들었고, Hero의 3D 사원증(Three.js·Rapier)은 필요한 화면에서만 불러옵니다.

**[wjdxodbs-portfolio.vercel.app](https://wjdxodbs-portfolio.vercel.app)**

<p>
  <img src=".github/assets/home-desktop.png" alt="데스크톱 홈 화면: Hero와 3D 사원증" width="75%" />
  <img src=".github/assets/home-mobile.png" alt="모바일 홈 화면" width="22%" />
</p>

## 기술 스택

| 분류       | 기술                                |
| ---------- | ----------------------------------- |
| 프레임워크 | Next.js 16 (App Router), React 19   |
| 언어       | TypeScript 5                        |
| 스타일     | CSS Modules                         |
| 3D·물리    | Three.js, React Three Fiber, Rapier |
| 아이콘     | lucide-react                        |
| 배포       | Vercel                              |

## 설계 판단

- **3D 사원증은 필요한 곳에만 불러온다**: Three.js와 Rapier가 든 3D 청크는 `next/dynamic`으로 분리해 커서가 처음 움직이거나 사원증을 누를 때 불러오고, 768px 이하에서는 불러오지 않습니다. Hero 영역이 화면 밖으로 나가면 렌더링과 물리 연산을 멈춥니다.
- **로딩 중에도 같은 화면을 유지한다**: 3D가 준비되기 전에는 멈춘 사원증을 캡처한 poster 이미지를 띄웁니다. 3D 카드는 poster와 같은 자세에서 시작하므로 바뀌는 순간 화면이 움직이지 않습니다. 폰은 `<picture>`의 `media` 조건으로 poster도 내려받지 않습니다. WebGL이나 3D 청크 로드가 실패하면 poster를 그대로 둡니다.
- **JS 없이도 숫자가 보인다**: Hero 숫자 카운트업은 `@property`와 `counter()`로 만든 CSS 애니메이션이라 Server Component로 둡니다. JS가 꺼져 있어도 동작하고, `prefers-reduced-motion`이 켜져 있으면 최종값이 바로 나타납니다.
- **훑어보는 사람을 기준으로 정리한다**: 경력·스택·프로젝트·연락처는 탭이나 카드 대신 같은 표 형식(ledger)으로 펼쳐 둡니다. 스크롤에 맞춰 글자가 나타나는 효과는 넣었다가 뺐습니다. 빠르게 훑거나 링크로 바로 들어온 사람에게 키워드가 가려졌기 때문입니다.
- **키보드와 보조기기 사용자도 쓸 수 있게 한다**: 프로젝트 모달은 네이티브 `<dialog>`로 열어 포커스가 뒤 페이지로 나가지 않고 Esc로 닫히며, 닫으면 해당 프로젝트로 포커스가 돌아갑니다. 프로젝트마다 주소(`?project=`)가 있어 링크로 바로 열고, 사이트 안에서 눌러 열었을 때는 뒤로 가기로 닫을 수 있습니다. 복사 결과는 `role="status"`로 알립니다.

AI와 함께 작업할 때 지키는 규칙과 그렇게 정한 이유는 [CLAUDE.md](./CLAUDE.md)에 정리했습니다.

## 구조

```text
src/
├── app/
│   ├── (withHeader)/        # 헤더가 붙는 페이지 (홈, projects, contact)
│   ├── _components/         # 홈 섹션과 3D 사원증
│   ├── _constants/          # 홈 데이터와 여러 페이지가 함께 쓰는 데이터
│   ├── _types/
│   └── _utils/              # 사원증 그림과 줄 모양 계산
├── components/              # 공용 UI (layout, ui, common)
└── utils/                   # 페이지와 공용 UI가 함께 쓰는 함수
```

- Projects·Contact에서만 쓰는 컴포넌트·훅·데이터는 그 페이지 폴더 안의 `_components`, `_hooks`, `_constants` 등에 둡니다. 프로젝트 상세를 여는 링크와 모달, 프로젝트 데이터는 홈의 수상 목록에서도 쓰지만 `projects` 폴더에 둡니다.
- 홈 섹션은 `src/app/_components`에 있고, 여러 페이지가 함께 쓰는 데이터(연락처, 사이트 주소)는 `src/app/_constants`, `src/app/_types`에 둡니다.

## 실행

Node.js 22.13 이상이 필요합니다.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # ESLint 검사 후 빌드. 아래 환경 변수 필요
npm run lint
```

`npm run build`에는 사이트 주소를 담은 환경 변수 `NEXT_PUBLIC_SITE_URL`이 필요하고, 없으면 오류를 내고 멈춥니다. canonical, sitemap, robots, OG 주소와 Portfolio 프로젝트의 사이트 링크에 쓰이므로 끝에 `/`를 붙이지 않습니다.

- 로컬: `.env.local`에 `NEXT_PUBLIC_SITE_URL=http://localhost:3000`을 넣습니다.
- Vercel: Production과 Preview에 실제 사이트 주소를 넣습니다. 빌드할 때 코드에 들어가므로 바꾸면 다시 배포해야 합니다.
