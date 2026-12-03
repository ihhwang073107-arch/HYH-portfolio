# 황이현 아카이브 · 독립 배포 안내

이 폴더 하나가 사이트 두 개예요. Claude 구독이나 계정과 상관없이 계속 돌아가요.

| 파일 | 역할 | 누가 보나 |
|---|---|---|
| `admin.html` | 관리 사이트 | 나만 (데이터는 내 브라우저에만 있음) |
| `index.html` | 포트폴리오 | 링크를 받은 누구나 |

---

## 0. 준비물 (모두 무료)

- GitHub 계정: github.com 에서 가입
- Vercel 계정: vercel.com 에서 **"Continue with GitHub"** 로 가입하면 GitHub와 바로 연결돼요
- 이 압축 파일을 풀어 둔 폴더

> 둘 중 하나만 써도 돼요. GitHub Pages만 써도 충분하고, Vercel은 주소가 더 깔끔하고(예: `hwangyihyun.vercel.app`) 반영이 빨라요. 아래는 **GitHub에 올린 뒤 Vercel로 연결**하는 순서예요.

---

## 1단계. GitHub에 파일 올리기

1. github.com 로그인 → 오른쪽 위 **+** → **New repository**
2. Repository name: `portfolio` (원하는 이름 가능, 영어 소문자 추천)
3. **Public** 선택 → **Create repository**
4. 만들어진 화면에서 **uploading an existing file** 링크 클릭
5. 압축 푼 폴더 **안의** 것들을 전부 끌어다 놓기
   - `index.html`, `admin.html`, `README.md`, `css`, `js`, `fonts`, `assets` 폴더
   - 폴더째로 끌어다 놓으면 안의 파일까지 같이 올라가요
   - ⚠️ 바깥 폴더(예: `career-archive`)째 올리면 주소가 꼬여요. **안의 내용물**만 올리세요
6. 아래 **Commit changes** 클릭

## 2단계-A. GitHub Pages로 공개하기 (가장 간단)

1. 저장소 → **Settings** → 왼쪽 **Pages**
2. Source: **Deploy from a branch** / Branch: **main**, 폴더 **/(root)** → **Save**
3. 1~2분 뒤 위쪽에 주소가 떠요
   - 포트폴리오: `https://내아이디.github.io/portfolio/`
   - 관리 사이트: `https://내아이디.github.io/portfolio/admin.html` ← 북마크

## 2단계-B. Vercel로 공개하기 (주소를 더 예쁘게)

1. vercel.com 로그인 → **Add New… → Project**
2. **Import Git Repository** 목록에서 `portfolio` 옆 **Import**
   - 목록에 안 보이면 **Adjust GitHub App Permissions** → 저장소 접근 허용
3. 설정 화면
   - Project Name: `hwangyihyun` 처럼 원하는 이름 → 주소가 `hwangyihyun.vercel.app` 이 돼요
   - Framework Preset: **Other**
   - Build Command, Output Directory: **비워두기** (빌드할 게 없는 사이트예요)
4. **Deploy** → 30초쯤 뒤 완료
   - 포트폴리오: `https://hwangyihyun.vercel.app`
   - 관리 사이트: `https://hwangyihyun.vercel.app/admin.html`
5. (선택) 내 도메인 연결: Project → **Settings → Domains** 에서 도메인 입력 후 안내대로 DNS 설정

> Vercel은 GitHub 저장소가 바뀔 때마다 **자동으로 다시 배포**해요. 그래서 아래 "포트폴리오 발행" 버튼이 GitHub에 올리면 Vercel 사이트도 저절로 바뀌어요.

---

## 3단계. 관리 사이트에서 "포트폴리오 발행" 연결 (처음 한 번)

발행 버튼은 공개로 켠 항목만 골라 GitHub 저장소의 `data/portfolio.json`과 사진 파일로 올려요.

1. **토큰 만들기**: GitHub 오른쪽 위 프로필 → **Settings** → 맨 아래 **Developer settings** → **Personal access tokens → Fine-grained tokens** → **Generate new token**
   - Token name: `portfolio-publish`
   - Expiration: 원하는 기간 (만료되면 새로 만들어 다시 넣으면 돼요)
   - Repository access: **Only select repositories** → `portfolio`
   - Permissions → Repository permissions → **Contents: Read and write**
   - **Generate token** → `github_pat_…` 로 시작하는 값 복사 (이 화면을 벗어나면 다시 못 봐요)
2. 관리 사이트(내 주소/admin.html) → **관리자 → 포트폴리오 발행**
   - GitHub 사용자 이름, 저장소 이름(`portfolio`), 브랜치(`main`), 토큰 붙여넣기
   - 포트폴리오 주소: Vercel을 쓰면 `https://hwangyihyun.vercel.app`
   - **설정 저장** → **포트폴리오 발행**
3. 1~2분 뒤 포트폴리오 주소를 새로고침하면 반영돼요

토큰은 내 브라우저에만 저장되고 다른 곳으로 보내지지 않아요. 백업 파일에도 기본으로는 빠져요.

---

## 4단계. 데이터 옮겨오기 (지금 Claude 링크에서 써본 게 있다면)

Claude 링크 안에서는 파일 내려받기가 막혀 있어서 거기서 입력한 내용은 옮길 수 없어요. **진짜 데이터는 처음부터 내 주소의 admin.html에서** 입력하세요. 경력 32건과 협업 브랜드는 이미 들어 있어요.

## 5단계. 백업 · 기기 옮기기 (중요)

데이터는 **브라우저마다 따로** 저장돼요.

- 관리자 → **백업 파일 받기** → `archive-backup-날짜.json` (사진·파일 포함)
- 새 기기/새 브라우저에서 admin.html 열기 → 관리자 → **백업 가져오기**
- 2주 넘게 백업 안 하면 왼쪽 아래에 알림이 떠요. 백업 파일은 구글 드라이브 등에 같이 보관하세요
- 브라우저의 "사이트 데이터 삭제"를 하기 전에는 꼭 백업하세요

## 6단계. 사이트 파일을 고치고 싶을 때

GitHub 저장소에서 파일을 눌러 연필(✎) 아이콘으로 고치고 **Commit** → GitHub Pages/Vercel이 자동으로 다시 배포해요. 새 버전 zip을 받으면 1단계처럼 다시 끌어다 놓아 덮어쓰면 돼요 (`data` 폴더는 건드리지 마세요. 발행된 포트폴리오 내용이에요).

---

## AI 기능 켜기 (선택)

관리자 → AI 연결에 키를 넣으면 요약·자동 분류·성분 분석·인사이트 캡처 읽기가 켜져요. 키가 없어도 나머지는 다 돼요.

- **Google Gemini** (무료 한도 있음): aistudio.google.com → Get API key → Create API key
- **Claude API** (사용량만큼 요금): console.anthropic.com → API Keys

## 알아둘 점

- 표지 사진을 올리면 배경을 자동으로 지워요(브라우저 안에서 처리). 단색 배경 사진에서 가장 잘 되고, 결과 화면에서 강도를 조절하거나 원본을 그대로 쓸 수 있어요
- 인스타·틱톡 링크는 사이트 안에서 재생돼요. 막히면 "원본에서 보기" 링크가 나오니, 그럴 땐 영상 파일을 직접 올리세요
- 포트폴리오에 올라가는 파일은 1개당 24MB까지예요. 긴 영상은 링크로 연결하세요
- 그래프와 영문 글꼴은 인터넷 연결이 있어야 보여요
- 포트폴리오의 "관리자" 버튼은 누구나 누를 수 있지만, 다른 사람에겐 **그 사람 브라우저의 빈 관리 화면**이 열려요. 내 데이터는 보이지 않아요
