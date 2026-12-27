# 아남 배옥영 작가 서예 갤러리

서예가 **아남 배옥영(芽南 裵玉永)** 의 작품을 온라인에서 감상하고 찾아볼 수 있는 Next.js App Router 기반 작가 갤러리입니다.

- 운영 주소: [https://anam.orientalcalligraphy.org](https://anam.orientalcalligraphy.org)
- 배포 주소: [https://anam-gallery.vercel.app](https://anam-gallery.vercel.app)

## 관련 문서

| 문서 | 내용 |
| --- | --- |
| [PRODUCT.md](PRODUCT.md) | 제품 목적, 방문자, 원칙, 현재 확인된 제약 |
| [DESIGN.md](DESIGN.md) | 화면 디자인 원칙, 색, 글꼴, 여백 |
| [COPY.md](COPY.md) | 화면 문구와 표기 기준 |
| [CLAUDE.md](CLAUDE.md) | 코딩 에이전트 지침의 단일 출처(절대 규칙, 데이터 흐름, 테스트 규칙) |
| [AGENTS.md](AGENTS.md) | `CLAUDE.md`·`PRODUCT.md`·`DESIGN.md`·`COPY.md` 를 가리키는 포인터 |
| [docs/SUPABASE_MIGRATION_GUIDE.md](docs/SUPABASE_MIGRATION_GUIDE.md) | Airtable → Supabase 이관 절차 |
| [docs/AIRTABLE_WEBHOOK_SETUP.md](docs/AIRTABLE_WEBHOOK_SETUP.md) | Airtable 웹훅 동기화 설정 |

> 작품 수·테스트 수·커버리지 기준 같은 수치는 이 문서에 고정해 적지 않습니다. 최신 수치는 실제 데이터, `jest.config.js`, 저장소 파일에서 직접 확인하세요.

## 주요 페이지

| 경로 | 렌더링 방식 | 역할 |
| --- | --- | --- |
| `/` | Server (5분 ISR) | 첫 화면. 작품·작가·전시 이력을 서버에서 그려 내려주고, 재생성 시 작품 순서를 섞습니다. |
| `/gallery` | Client | 전체 작품 목록. 제목 검색, 연도·재료 필터를 지원하며 `/api/artworks` 에서 읽습니다. |
| `/gallery/[slug]` | Server (`force-dynamic`) | 작품 상세. 잘리지 않은 전체 이미지(`-full.jpg`), 메타데이터, 해설, 이전/다음 탐색, 문의 링크. |
| `/artist` | Server (5분 ISR) | 작가 소개, 주요 이력, 출판물, 논문·금석문, 강의·방송 이력 등. |
| `/contact` | Server | 문의 양식. 작품 상세에서 `?artwork=<작품명>` 으로 들어오면 제목을 미리 채웁니다. SMTP 미설정 시 작성 내용이 담긴 `mailto:` 링크를 대신 제공합니다. |
| `/exhibition` | Redirect | `/#exhibition` 으로 이동합니다. |
| `/single-page` | Redirect | `/` 로 이동합니다(예전 경로 호환). |

## 기술 스택

- **프레임워크**: Next.js 15 (App Router), React 18, TypeScript 5
- **스타일·글꼴**: Tailwind CSS 3, Radix UI, `next/font/google`(`Noto Serif KR`, `IBM Plex Sans KR`)
- **상태·검증**: Zustand, React Hook Form, Zod
- **데이터**: Airtable(작가 측 원본), Supabase(운영 사본, `@supabase/supabase-js`)
- **메일·모니터링**: Nodemailer(SMTP), Sentry
- **테스트·품질**: Jest, Testing Library, jest-axe, Playwright, Lighthouse CI, ESLint, Prettier
- **배포**: Vercel

## 데이터 흐름과 이미지

1. 작품·작가 정보의 공식 원본은 **Airtable** 하나이며, 운영 화면은 그 **Supabase 사본**을 읽습니다.
   - 앱은 `NEXT_PUBLIC_SUPABASE_ANON_KEY` 로만 공개 표를 읽습니다(RLS 적용).
   - `SUPABASE_SERVICE_ROLE_KEY` 는 `scripts/` 의 이관 스크립트 전용입니다.
   - `app/api/artworks`, `app/api/artist` 는 Supabase 에서만 읽고, 실패 시 503 을 반환하며 실패 응답을 캐시하지 않습니다.
   - Airtable 수정만으로는 화면이 바뀌지 않습니다. `scripts/migrate-airtable-to-supabase.ts` 로 Supabase 사본을 갱신한 뒤 동기화 API(`/api/admin/sync`, `/api/sync/airtable`, `/api/revalidate`)로 캐시를 비워야 합니다.
2. 사실이 없는 항목은 코드에 지어 넣지 않고 비워 두거나 숨깁니다.
3. **작품 이미지**: `public/Images/Artworks/optimized/` 의 정적 파일을 그대로 제공합니다(`next.config.mjs` 에서 `images.unoptimized: true`). 상세 보기에는 잘리지 않은 `NN-full.jpg`, 작은 칸에는 `NN-preview.jpg` 를 사용합니다(`lib/artwork-full-image.ts`, `lib/artwork-full-sizes.json`).
4. **공유 미리보기 이미지**: `public/Images/Artist/share.jpg`(1200×630)를 `lib/constants/site-config.ts` 의 `SHARE_IMAGE` 로 공통 참조합니다.
5. **서비스 워커 미사용**: `public/sw.js` 와 `components/service-worker-registration.tsx` 는 예전 워커가 남은 브라우저에서 스스로 해제·캐시 삭제하는 역할을 합니다.

## 디렉터리 구조

```text
app/
  page.tsx                 # 첫 화면 (5분 ISR)
  gallery/                 # 전체 작품 목록, 작품 상세([slug])
  artist/                  # 작가 소개 (5분 ISR)
  contact/                 # 문의
  exhibition/              # /#exhibition 리다이렉트
  single-page/             # / 리다이렉트
  offline/                 # 오프라인 안내
  api/                     # artworks, artist, contact, health, revalidate, admin/sync, sync/airtable 등
components/
  home/ artist/ gallery/ artwork-detail/ exhibition/
  layout/ sections/ single-page/ common/ error-boundary/ ui/
hooks/                     # use-api-request.ts, use-artwork-api.ts
lib/                       # artworks, artist, artist-bio, airtable, supabase/, cache, contact,
                           # home-loader, home-data, refresh-pages, artwork-full-image,
                           # constants/site-config, site-links, content-text, exhibition-history 등
scripts/                   # Airtable→Supabase 이관, full/preview 이미지 생성, 점검 스크립트
public/Images/             # Artworks/optimized/, Artist/(artist.png, share.jpg 등)
__tests__/                 # Jest 테스트 (_quarantine/ 은 격리된 테스트)
docs/                      # 이관·웹훅 등 운영 문서
```

## 로컬 개발 시작하기

요구 사양: Node.js `>=20.9.0`, npm `>=8.0.0`

```bash
npm install
cp .env.example .env.local   # 필요한 환경 변수를 채웁니다
npm run dev                  # http://localhost:3000
```

### 주요 환경 변수

| 변수 | 용도 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 운영 데이터 읽기(앱 전용, anon 키) |
| `SUPABASE_SERVICE_ROLE_KEY` | `scripts/` 이관 스크립트 전용(앱 코드에서는 사용하지 않음) |
| `AIRTABLE_API_KEY`, `AIRTABLE_BASE_ID` | 원본 Airtable 연동(이관 및 서버 fallback) |
| `REVALIDATE_SECRET`, `ADMIN_SYNC_TOKEN`, `AIRTABLE_WEBHOOK_SECRET` | 캐시 갱신·동기화 엔드포인트 인증 |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_EMAIL` | 문의 메일 전송(`CONTACT_EMAIL` 미설정 시 기본값은 `lib/contact.ts`) |
| `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN` | 오류 수집 |
| `ENABLE_DEBUG_ROUTES` | 운영에서 debug 라우트 허용(기본 꺼짐) |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Search Console 소유권 확인 |

> `.env.local` 은 `.gitignore` 에 포함되어 저장소에 커밋되지 않습니다.

## 주요 명령어

```bash
npm run dev              # 개발 서버 (localhost:3000)
npm run type-check       # TypeScript 타입 검사 (tsc --noEmit)
npm run lint:check       # ESLint 확인만
npm run lint             # ESLint 자동 수정 (파일 변경 주의)
npm test                 # Jest 단위·통합·접근성 테스트
npm run test:coverage    # 커버리지 리포트 (하한은 jest.config.js 의 coverageThreshold)
npm run test:e2e         # Playwright E2E 테스트
npm run build            # 프로덕션 빌드
npm start                # 프로덕션 서버 실행
```

## CI 및 접근성

- `.github/workflows/accessibility.yml` 에서 **jest-axe**(구조)와 **Lighthouse CI**(실제 빌드 색 대비 등)를 실행하며 실패 시 머지를 막습니다. Pa11y 는 참고용입니다.
- CI 환경에는 데이터 키가 없으므로 Lighthouse 는 데이터가 빈 상태를 기준으로 검사합니다. 실제 작품이 그려진 화면의 색 대비는 별도로 확인합니다.

## 배포

`main` 브랜치에 머지하면 Vercel 에 자동 배포됩니다.

- 운영 도메인: `anam.orientalcalligraphy.org`
- Vercel 도메인: `anam-gallery.vercel.app`
- 데이터를 수정한 뒤에는 Supabase 사본을 갱신하고 `/api/admin/sync` 또는 `/api/revalidate` 로 캐시를 비웁니다.

## 저작권

작품 이미지와 작가 관련 콘텐츠의 저작권은 아남 배옥영 작가에게 있습니다.
