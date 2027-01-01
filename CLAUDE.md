# CLAUDE.md

이 저장소에서 AI와 함께 작업할 때 지키는 규칙입니다. 버그를 겪거나 결정이 바뀌면 여기에 더합니다.
코드만 봐서는 이유를 알기 어려운 결정과, 모르고 고치면 문제가 생기는 것을 위주로 적습니다.

## 명령어

```bash
npm run dev      # 개발 서버
npm run build    # 린트 뒤 프로덕션 빌드. NEXT_PUBLIC_SITE_URL이 없으면 멈춘다(로컬은 .env.local에 넣는다)
npm run lint     # ESLint
```

테스트 도구는 없습니다. 고친 뒤에는 lint와 build를 통과시키고, 화면이 바뀌었으면 브라우저로 확인합니다.

`vercel.json`의 `npm ci` 설정은 지우지 않습니다. 잠금 파일에 적힌 버전 그대로 배포하기 위한 것입니다. (54a1dbb)

## 겪은 버그에서 나온 규칙

괄호 안은 관련 커밋입니다.

- **`layout.tsx`의 `data-scroll-behavior="smooth"`를 지우지 않는다.**
  - 이유: 이 속성이 없으면 페이지를 옮길 때 새 화면이 맨 위까지 스르륵 스크롤된다.
  - 겪은 일: 필요 없는 속성으로 보고 지웠다가 되살렸는데, 레이아웃 작업 중에 또 빠졌다. 두 번째로 복원한 날 이 규칙을 적었다. (1def29d, e9a74fc, a43ca1e, 74aa595, 7060a5f)
- **`@keyframes`는 그것을 쓰는 `.module.css` 파일 안에 정의한다.**
  - 이유: CSS Modules는 `@keyframes` 이름을 파일별로 바꾼다. `globals.css`에 정의한 이름과 맞지 않아 애니메이션이 돌지 않는데, 빌드 오류도 나지 않아 놓치기 쉽다.
  - 겪은 일: `opacity: 0`에서 시작하는 요소가 애니메이션이 돌지 않아 화면에 나타나지 않았다. (규칙 추가 830569a)
- **`:hover` 스타일은 `@media (hover: hover)` 안에 쓴다.**
  - 이유: 터치 기기는 마지막에 누른 요소에 hover를 남긴다. 데스크톱에서 확인하면 드러나지 않는다.
  - 겪은 일: 탭한 링크와 버튼에 hover 색이 남았다. (024ac1c)
- **배경색만으로 그린 표시나 버튼은 `@media (forced-colors: active)`에서 시스템 색이나 테두리로 다시 그린다.**
  - 이유: Windows 고대비 모드는 배경색을 바탕색으로 바꿔 보이지 않게 한다. 평소 화면에서는 드러나지 않는다.
  - 겪은 일: 현재 메뉴의 밑줄, 구역 점, 채운 버튼의 면이 보이지 않았다. (ea02855, d524ffa)
- **`html`의 `scrollbar-gutter: stable`을 지우지 않고, JS로 스크롤바 너비를 보정하지 않는다.**
  - 이유: 스크롤바 자리를 늘 비워 둬야 화면 너비가 변하지 않는다. 짧은 페이지에서 오른쪽 15px가 비는 것은 감수했다.
  - 겪은 일: Windows에서 모달을 열거나 짧은 페이지로 옮기면 화면이 옆으로 밀렸다. (c975369)
- **CSS로 할 수 있는 움직임은 JS로 만들지 않는다.**
  - 겪은 일: JS로 만든 Hero 숫자 카운트업이 JS가 꺼졌거나 hydration 전이면 `0+`로 보였다. (4e24152)
- **`<Button>`은 `as={Link}`, `as="a"`, `as="button"`으로 쓴다. `<Link>`, `<a>`, `<button>`으로 감싸지 않는다.**
  - 이유: 링크나 버튼이 겹치면 잘못된 HTML이 된다.
  - 겪은 일: `as`를 빼면 누를 수 없는 `div`가 되는 구조여서 필수 prop으로 바꿨다. (1f3c6d4)

## 구조와 컴포넌트

- **한 페이지에서만 쓰는 파일은 그 페이지 폴더에 둔다.** 홈의 파일과 여러 페이지가 쓰는 데이터는 `src/app/_components`, `_constants`, `_types`, `_utils`에, 공용 컴포넌트는 `src/components`에, 여러 페이지와 공용 컴포넌트가 함께 쓰는 함수는 `src/utils`에 둔다. 예외로 프로젝트 상세를 여는 링크와 모달, 그 데이터는 홈에서도 쓰지만 `projects` 폴더에 둔다.
- **여러 곳에서 쓰는 값은 한 파일에서 가져온다.** 연락처와 이력서 경로는 `_constants/contact.ts`, 사이트 주소는 `_constants/site.ts`의 `SITE_URL`에 있다. `NEXT_PUBLIC_SITE_URL`을 다른 파일에서 직접 읽지 않는다. 이메일은 두 곳에, 환경 변수를 읽는 코드는 여섯 곳에 따로 적혀 있어 한쪽만 고치면 어긋날 수 있었다. (f9c4edd, 420c3f8)
- **`"use client"`는 상호작용이 필요한 부분만 떼어 붙인다.** 무겁고 브라우저에서만 도는 것은 `next/dynamic`과 `ssr: false`로 분리한다. 예: `BadgeScene`. `ProjectModal`은 약 3KB라 분리하지 않는다. 따로 받게 두면 첫 클릭이 늦고, 받지 못했을 때 페이지 전체가 오류 화면이 된다.
- **성능 문제를 측정하기 전에는 `memo`, `useCallback`, `useMemo`를 쓰지 않는다.** 이 사이트는 대부분 정적인 데이터라 코드만 복잡해진다.
- **아이콘은 `lucide-react`를 쓰고 `size`와 `aria-hidden="true"`를 넣는다.** 브랜드와 기술 로고는 이미지로 쓰고, 기술 로고는 `techIcons.ts`에 등록한다.
- **버튼 디자인은 `components/ui/Button`에, 알약 모양 라벨은 `components/ui/Pill`에만 둔다.** 쓰는 쪽은 `Button`의 `variant`와 `size`를 고르고 동작만 작성한다. 다른 모양이 필요하면 덮어쓰지 않고 `variant`를 더한다. 예외는 Hero 하나로, 320px 폰에서 두 버튼이 한 줄에 들어가도록 640px 이하에서 여백과 배치만 덮어쓴다. 모달의 원형 닫기 버튼처럼 한 곳에만 있는 특이한 모양은 그 파일에 둔다.
- **`Button`의 아이콘은 글자 뒤에 둔다.** hover에서는 아이콘만 움직이고 버튼 크기는 바꾸지 않는다. `primary`는 오른쪽, `outline`은 아래쪽(지금은 다운로드 아이콘뿐이라서)으로 움직이고 나머지는 움직이지 않는다. 모달의 GitHub·사이트 링크처럼 어디로 가는지 나타내는 아이콘은 글자 앞에 두고 움직이지 않는다.
- **새 페이지의 `metadata`에는 `title`, `description`, `alternates.canonical`, `openGraph`를 넣고, `openGraph` 안에는 `...OG_SITE`, `url`, `images: [OG_IMAGE]`를 모두 넣는다.**
  - `title`, `description`, `openGraph` 중 빠뜨린 것은 홈의 값이 나온다. canonical은 layout에 두지 않아서, 빼면 그 페이지에는 아예 없다.
  - `openGraph`는 layout의 값과 합쳐지지 않고 통째로 바뀌어, 그 안에서 뺀 값(공유 이미지, 사이트 이름 등)은 사라진다.
  - `sitemap.ts`에도 주소를 추가한다. `lastModified`는 넣지 않는다. `new Date()`로 넣었을 때는 고치지 않은 페이지도 배포할 때마다 수정된 것으로 나왔다.

## 스타일

### 값과 색

- **한 컴포넌트에서만 쓰는 값은 `:root`에 넣지 않고 그 `.module.css`에 쓴다.** z-index 순서, 라운드와 전환 시간의 단계처럼 사이트 전체에서 의미가 있는 값은 한 곳에서만 써도 `:root`에 둔다. 이미 있는 토큰은 값을 다시 적지 않는다.
- **`--container-width`와 `--hero-min-height`는 px로만 쓴다.** `BadgeScene`이 숫자로 읽어 사원증 크기와 위치를 정한다.
- **강조색 `--accent`는 면, 선, 글자에만 쓴다. 빛 번짐은 넣지 않는다.** offset이 0인 색 `box-shadow`·`text-shadow`와 강조색 `radial-gradient`가 빛 번짐이다. 흔한 AI 템플릿처럼 보여서 모두 걷어냈다.
- **강조색이나 배경색을 반투명하게 쓸 때는 `color-mix(in srgb, var(--accent) N%, transparent)`로 만든다.** rgba로 옮겨 적으면 토큰을 바꿔도 따라 바뀌지 않는다.

### 글자와 라운드

- **20px 이하 글자는 12, 14, 16, 20px만 쓴다.** 12px은 영문 라벨, 14px은 보조 글, 16px은 본문과 본문 크기의 제목, 20px은 Projects 목록의 이름, Stack의 기술 이름, 모달의 구역 제목, Hero 소개문에 쓴다. 폰에서 큰 글자를 20px 이하로 줄일 때도 이 중에서 고른다. 13px과 18px은 바로 옆 크기와 구분되지 않아 없앴다. 로고와 장식 기호는 예외다.
- **글자 크기는 `rem`, 여백·테두리·라운드는 `px`로 쓴다.** 글자를 키웠을 때 모자라는 간격, 열 너비, 글의 최대 너비(`34em`, Experience의 설명과 프로젝트 모달은 `38em`)만 `em`이나 `rem`으로 쓴다.
- **줄 간격은 `body`의 1.6을 물려받고 본문에 따로 적지 않는다.** 예외는 `Ledger.module.css`의 `.description`(Experience와 Projects 목록의 설명) 하나로, 여러 줄로 이어지는 글이라 1.7로 둔다. 제목에 줄 간격을 적을 때는 Hero와 Contact의 큰 제목은 1.2, 나머지는 1.4로 한다. 20px 이상 제목의 자간은 -0.02em이다.
- **제목과 강조한 값은 `--foreground-bright`로 쓴다.** `--foreground`와 거의 같아 보여 섞이기 쉽다. 예외는 섹션 제목(12px 영문 라벨, `--foreground-secondary`), 목록의 분류 이름과 Hero 제목의 마지막 줄(`--accent`)이다.
- **라운드는 버튼, 기술 배지, 잠깐 뜨는 안내(복사 결과, 구역 점의 이름표)에 `--radius-sm`, 상자, 이미지, 모달에 `--radius-md`, 알약 라벨에 `--radius-full`을 쓴다.** 모달 모서리에 닿는 로고 영역에는 라운드를 따로 주지 않는다. 스크롤바만큼 어긋나 모서리가 두 겹으로 보였다.

### 반응형

- **`max-width` 640, 768, 1024px만 쓴다.** 480px은 640px에서 배치를 바꾸면 오히려 보기 나쁠 때만 쓴다. 지금은 모달의 두 파일(`ProjectModalInfoGrid`, `ProjectModalSection`)뿐이다.
- **크기는 `@media`에서 단계별로 바꾸고 새 `clamp()`를 쓰지 않는다.** 예외는 `--section-padding` 하나다.
- **본문과 링크의 글자 크기(14~16px)는 모바일에서 줄이지 않는다.** 그보다 큰 글자만 줄인다. `html`의 `font-size`도 바꾸지 않는다.
- **누르는 영역은 44px 이상으로 둔다.** 작게 보여야 하면 `::after`로 누르는 영역만 넓힌다.
- **헤더 높이는 `--header-height`만 쓴다.** Hero 여백과 앵커 위치가 이 값을 따른다. 내비 링크를 늘리면 320px 폭에서 한 줄에 들어가는지 확인한다.

### 움직임

- **목록의 글자와 행에 스크롤 등장 효과를 넣지 않는다.** 훑어보거나 링크로 바로 들어온 사람에게 키워드가 가려져서 뺐다. 스크롤에 맞춰 나타나는 것은 섹션 제목 옆의 선뿐이다.
- **새 움직임은 `prefers-reduced-motion`에서 끈다.**
- **JS 타이머와 CSS 시간은 함께 바꾼다.** 어긋나면 애니메이션이 끝나기 전에 사라지거나 끝난 뒤에도 남는다.
  - `MODAL_CLOSE_DURATION_MS` 300ms와 `--transition-normal`
  - `TOAST_DURATION_MS` 2000ms와 `--transition-loop`

## 모달

새 모달은 `ProjectModal`을 본보기로 만듭니다. `<dialog>`, 배경 스크롤 막기, 첫 포커스, Safari에서 연 요소로 포커스를 돌려주는 것은 모달마다 직접 넣고, 주소와 목록에 관한 규칙은 프로젝트 모달에만 해당합니다.

- **네이티브 `<dialog>`를 `showModal()`로 연다.** 포커스를 가두는 것과 닫은 뒤 연 링크로 돌려주는 것은 브라우저가 한다. 배경 스크롤을 막는 것과, 주소로 바로 들어왔거나 Safari에서 열었을 때 그 프로젝트의 링크로 포커스를 옮기는 것은 `ProjectModal`이 한다.
- **프로젝트 상세는 지금은 모달로 두고, 필요해지면 프로젝트별 페이지로 바꾼다.**
- **목록의 프로젝트 이름은 `<button>`이 아니라 상세 주소로 가는 `<a>`로 둔다.** 보조키 없는 클릭만 가로채 모달로 연다. 버튼으로 두면 새 탭으로 열거나 주소를 복사할 수 없다.
- **첫 포커스는 스크롤 영역에 둔다.** 닫기 버튼에 두면 화살표와 PageDown으로 본문을 내릴 수 없다.
- **열린 프로젝트는 state가 아니라 주소(`/projects?project=<id>`)가 정한다.** 그래서 링크로 공유되고, 사이트 안에서 눌러 열었으면 뒤로 가기로 닫힌다. `projects.ts`의 `id`가 곧 공유 주소이므로 바꾸지 않는다.
- **홈의 수상작 링크는 `/projects`로 보내지 않고 홈 위에 모달을 연다(`/?project=<id>`).** `/projects`로 보냈을 때는 목록이 먼저 보이고 그 위에 모달이 겹쳐 화면이 두 번 바뀌었고, 닫으면 보던 자리를 잃었다. 홈도 `projects` 폴더의 `ProjectLink`와 `ProjectModalFromUrl`을 그대로 쓴다.
- **`useSearchParams`는 `ProjectModalFromUrl`에서만 쓴다.** 목록에서 쓰면 목록이 정적 HTML에서 빠진다.

## 목록(ledger)

Stack, Experience, Projects, Contact는 같은 표 모양을 씁니다. 왼쪽에 분류 이름, 오른쪽에 내용이 있고, 분류마다 1px 가로선으로 나눕니다.

- **공통 스타일은 `src/components/common/Ledger.module.css`에서 고친다.** 분류 열 너비와 열 간격은 `--ledger-label-col`, `--ledger-col-gap`을 쓴다.
- **공통 스타일을 덮어쓸 때는 `.group.career`처럼 선택자를 더 구체적으로 쓴다.** CSS 파일을 불러오는 순서가 보장되지 않아, 우선순위가 같으면 어느 쪽이 적용될지 알 수 없다.
- **탭이나 접기로 내용을 숨기지 않는다.** 훑어보는 사람이 놓친다.
- **목록의 구분점 `·`은 데이터나 JSX에 쓰지 않고 CSS `::after`로 넣는다.** 줄이 바뀔 때 점이 줄 앞에 오지 않는다. 한 문구 안의 `·`은 내용이므로 그대로 쓴다.
- **768px보다 넓은 화면에서 Projects의 로고 열과 Experience의 기간 열은 너비를 같게 둔다.** 두 페이지의 제목이 같은 위치에서 시작한다. 토큰이 아니라 `ProjectList.module.css`와 `ExperienceList.module.css`에 숫자로 적혀 있으므로, 1024px 이하의 값까지 함께 고친다.

## 내용을 추가할 때

- **경력** (`_constants/experiences.ts`)
  - 설명은 한 일마다 한 항목으로 나눈다. 한 문단으로 두면 두 번째 일이 줄 중간에서 시작해 놓치기 쉽다. 일부만 밝게 강조하지 않는다. 모든 항목이 같은 무게로 읽히게 한다.
  - 기간은 `"2025.01 - 2025.06"`, `"2025.06"`, `"2025.01 - 현재"` 중 하나로 쓴다. 이 문자열을 잘라 정렬하고 표시한다. 흔한 실수는 타입 검사에서 걸리지만 `"2025.06.01"`은 걸리지 않고 그대로 표시된다. `projects.ts`의 기간도 같은 형식으로 쓴다(정렬에는 쓰지 않는다).
  - 줄 끝에서 나뉘면 안 되는 이름이나 어구는 공백 대신 `\u00A0`를 쓴다. 예: `App\u00A0Router`. 줄바꿈 없는 공백 문자를 직접 넣으면 일반 공백과 구별되지 않아 고치다가 사라진다.
- **스택** (`_constants/stack.ts`)
  - 기술 이름만 적고 숙련도나 설명은 넣지 않는다. 스스로 매긴 점수가 기술 이름보다 먼저 보여서 뺐다. (aed0f7c)
  - 같은 기술은 `projects.ts`, `experiences.ts`와 표기를 맞춘다. 예: `TanStack Query`.
- **프로젝트** (`projects/_constants/projects.ts`)
  - 팀, 개인 순으로 묶이고 그 안에서는 배열 순서대로 나온다. 개인 프로젝트는 Portfolio 다음에 최신순으로 둔다.
  - 이미지는 미리 줄인 WebP로 넣는다(로고는 높이 336px, 상세 이미지는 너비 900px이면 충분하다). 이미지 최적화를 꺼 두어 원본이 그대로 전송된다. (4e3d417, 2288383)
  - 이 사이트의 구성이나 기능을 바꾸면 `portfolio` 항목의 설명과 README의 "설계 판단"도 맞는지 확인한다. 없앤 스크롤 효과가 소개에 남아 있던 적이 있다. (d2dc7e3)
- **Hero 숫자**: 프로젝트나 수상을 추가하면 `HeroStats.tsx`의 `STATS`도 직접 고친다. 데이터와 연결되어 있지 않다.
- **수상**: 프로젝트로 받은 상은 `experiences.ts`의 수상과 `projects.ts`의 `award`(목록), `achievements`(모달)에 모두 적는다. `experiences.ts`의 `awardedProject`에는 `projects.ts`의 `id`와 이름을 그대로 쓴다. `id`가 다르면 오류 없이 주소만 바뀌고 상세가 열리지 않는다.
- **홈 섹션**: 추가하거나 순서를 바꾸면 아래를 함께 맞춘다.
  - `SectionHeader`의 `index` 번호
  - `SectionDots.tsx`의 `SECTIONS`. `id`가 섹션 요소의 `id`와 다르면 오류 없이 점이 켜지지 않고, 눌러도 이동하지 않는다.
  - 번갈아 쓰는 배경색(기본 배경과 `--section-fade-alt`)
  - 위아래 여백. `--section-padding`이 아니라 `--home-section-padding`을 쓴다. 홈은 구역끼리 맞닿아 여백이 두 배로 보인다.
- **README 사진**: 홈의 첫 화면이 바뀌면 `.github/assets`의 `home-desktop.png`와 `home-mobile.png`도 다시 찍는다.

## 3D 사원증

사원증은 두 가지 모습이 있고 서로 같아 보여야 합니다.

- `BadgeScene`: 3D 사원증. 768px보다 넓은 화면에서 커서가 처음 움직일 때 불러오고, 터치 기기는 사원증을 누를 때 불러온다. 페이지를 열고 커서를 움직이기 전까지 받는 JS가 1210KB에서 173KB로 줄었다(배포본 기준). 사원증에 커서가 닿은 뒤에 불러오면 1초 넘게 기다리게 되어 앞당겼다. 앞뒤 면 그림은 `_utils/badgeFaces.ts`, 줄 모양은 `_utils/badgeStrap.ts`에 있다.
- `public/badge-poster.webp`: 3D(약 1MB)를 불러오기 전에 보여 주는 이미지. 멈춘 3D 사원증을 찍은 것이다. 3D가 실패하면 이 이미지가 그대로 남는다.

### 함께 고칠 값

- **사원증의 가로 위치는 `BadgeScene.tsx`의 `ANCHOR_X_RATIO`, `ANCHOR_X_MAX_RATIO`와 `BadgeCanvas.module.css`에 같은 값으로 적는다.** poster와 안내 글("눌러서 뒤집기")이 CSS 쪽 값을 쓴다.
- **중력, 물리 단계, 줄 마디 길이, `JOINT_RADIUS`, 카드 크기와 두께(`CASE_W`, `CASE_H`, `CASE_D`)를 바꾸면 `BadgeScene.tsx`의 `START_DROP`도 다시 잰다.** 줄이 카드 무게로 늘어난 길이를 잰 값이다. 맞지 않으면 poster가 3D로 바뀌는 순간 카드가 움직인다. 카드 아래 끝이 달라지면 `BadgeCanvas.module.css` `.hint`의 662도 고친다.

### 지킬 것

- **사원증 위치를 옮길 때 감싼 `group`을 움직이지 않고 물리 몸체를 옮긴다.** 물리 엔진은 처음 위치를 한 번만 읽는다. `group`을 옮겼을 때는 창 크기를 바꾸면 줄과 카드가 어긋났다.
- **폰에서 poster를 CSS로 숨기는 것만으로는 부족하다. `<picture>`의 `media` 조건으로 빈 이미지를 고르게 한다.** 숨긴 이미지도 브라우저가 내려받는다. 사원증이 없는 폰에서도 22KB를 받고 있었다. (5430437)

### poster 다시 찍기

- **사원증의 모습이 바뀌면 `public/badge-poster.webp`를 다시 찍는다.** 안 찍으면 3D가 뜨기 전까지 예전 사원증이 보인다. 다음을 바꿀 때 해당한다.
  - 앞면에 보이는 것: `badge.ts`의 이름·영문 이름·직무, 사진, `logo-ink.svg`
  - 색 토큰 `--accent`, `--foreground-bright`, `--background`와 본문 글꼴
  - `BadgeScene.tsx`, `badgeFaces.ts`, `badgeStrap.ts`의 모양, 재질, 조명, 카메라, 위치 비율, 물리 값
  - 뒷면(이메일, 안내 문구, QR)만 바뀌면 찍지 않아도 된다.

찍는 방법은 다음과 같습니다.

1. 창을 1440×900, DPR 2로 맞추고 커서를 움직여 3D를 띄운 뒤, 완전히 멈출 때까지 기다린다. 사원증을 누르면 뒷면이 찍힌다.
2. `#hero canvas`만 남기고 모두 `visibility: hidden`으로 숨긴다. `display: none`으로 숨기면 Hero 높이가 0이 되어 아무것도 찍히지 않는다.
   - 배경은 두 가지를 모두 투명하게 한다. `body`의 `background`를 `transparent`로 덮고, 브라우저 기본 배경은 `Emulation.setDefaultBackgroundColorOverride`(alpha 0)로 바꾼다. `--background` 토큰을 바꾸면 사원증 글자색까지 바뀐다.
3. 가로는 사원증 중심에서 좌우 150px, 세로는 0~666px을 찍는다. 결과는 600×1332다.
   - 사원증 중심은 창이 아니라 `#hero` 너비로 계산한다. 스크롤바 15px를 뺀 1425px 기준으로 712.5 + 0.22 × 1425 = 1026이다. 창 너비로 계산하면 약 11px 어긋난다. 0.22는 `ANCHOR_X_RATIO`이고, 가운데에서 420px(`ANCHOR_X_MAX_RATIO` × 1200)을 넘지 않는다.
   - 150과 666은 지금의 카드 크기, 줄 길이, 카메라와 Hero 높이 760px에 맞춘 값이고 여백이 몇 px뿐이다. Hero 높이만 바꿨으면 둘을 같은 비율로 바꾼다. 나머지를 바꿨으면 위쪽 0px과 좌우 대칭은 그대로 두고, 사원증이 잘리지 않게 범위를 다시 정한다.
4. WebP로 저장해 `public/badge-poster.webp`를 바꾼다.
5. 이미지 크기가 달라졌으면 `BadgeCanvas.tsx`의 `width`, `height`도 고친다. `BadgeCanvas.module.css` `.poster`의 `300 / 760`은 Hero 높이에 대한 폭의 비율이라, 찍는 폭의 비율을 바꿨을 때만 고친다. 카드 아래 끝의 위치가 달라졌으면 `.hint`의 662도 고친다. Hero 높이만 바꿨으면 비율이라 그대로 둔다.
6. 새로고침하고 커서를 움직여 poster가 3D로 바뀌는 순간 움직임이 없는지 본다.

## 로고, QR, public 파일

- **`logo.svg`와 `logo-ink.svg`는 함께 다시 만든다.** 두 파일은 모양이 같고 색만 다르다. 글자는 윤곽선으로 바꿔 둔다. 이미지로 불러온 SVG는 웹 폰트를 쓰지 못한다.
- **GitHub 주소를 바꾸면 `public/github-qr.svg`도 다시 만든다.** 선은 `--background` 색, 배경은 투명으로 한다. `npx qrcode`의 기본 흰 배경을 그대로 쓰면 사원증에 흰 사각형이 생긴다.
- **색을 옮겨 적은 곳**: 토큰을 바꿔도 따라 바뀌지 않으므로 함께 고친다.
  - `--background`: `_constants/site.ts`의 `THEME_COLOR`, `logo-ink.svg`, `github-qr.svg`
  - `--accent`, `--foreground`: `logo.svg`
  - `globals.css`의 `--accent-hover`, `--background-alt`, `--background-secondary`, `--background-tertiary`, `--foreground-bright`, `--foreground-secondary`, `--border`: 기준 색에서 계산하지 않고 따로 적은 색
  - 여러 색이 함께 든 그림: 공유 이미지 `og-image-v2.png`, 사원증 poster, README 사진
- **공유 이미지를 다시 만들면 새 이름의 파일로 추가하고 `site.ts`의 `OG_IMAGE`를 고친다.** 같은 이름으로 덮으면 메신저가 저장해 둔 예전 미리보기가 나올 수 있다. 옛 파일은 이미 공유된 링크가 쓰므로 지우지 않는다.
- **코드에서 부르지 않는 `public` 파일 중 다음은 지우지 않는다.**
  - `og-image.png`: 옛 공유 이미지 (77222df)
  - `google745123846139ab8b.html`: Google Search Console 소유 확인 파일
  - `logo.png`: 브라우저 탭과 휴대폰 바탕화면 아이콘에 쓴 J 그림의 큰 파일
