window.DEVLOG0="# 이 사이트, 왜 만들었을까?\n> 이력서 칸이 모자라서 직접 만들었습니다. 기획부터 배포까지, AI와 함께한 7일간의 바이브 코딩 기록이에요.\n\n:: 7일 | 작업 기간 :: 90건+ | 반영한 요구사항 :: 60회 | 배포 :: 52만 자 | 코드\n\n## 왜 만들었나요\n초등학생 때부터 이어 온 대외활동, 공모전, 콘텐츠 제작, 브랜드 협업이 어느새 수십 개가 됐어요. 이력서 한 장에는 다 들어가지 않았고, 엑셀로 정리해도 \"무엇을 했고 무엇을 남겼는지\"가 보이지 않았어요.\n그래서 **기록은 한곳에 모으고, 보여 줄 것만 골라 바로 포트폴리오가 되는 사이트**를 직접 만들기로 했어요.\n\n=> 흩어진 이력 → 관리 사이트에 기록 → 공개할 것만 선택 → 발행 버튼 → 포트폴리오 완성\n\n## 어떻게 만들었나요\n코드는 AI가 쓰고, 저는 **무엇을 왜 만들지 정하고, 써 보고, 고치라고 판단하는 역할**을 맡았어요. 이런 방식을 바이브 코딩이라고 해요.\n\n=> 불편함 발견 → 요구사항 정리 → 구조 먼저 합의 → AI 구현 → 직접 써 보며 검수 → 배포\n\n| 단계 | 내가 한 일 | AI가 한 일 |\n| 기획 | 목적, 대상(채용 담당자), 핵심 기능 정의 | 기능 구성 제안 |\n| 요구사항 | 불편한 점과 원하는 결과를 구체적으로 전달 | 구현 방식 정리 |\n| 설계 | 정보 구조를 먼저 합의한 뒤 구현 승인 | 구조 대안 제시 |\n| 검수 | PC·휴대폰 실사용 점검, 오류와 어색한 표현 지적 | 원인 분석과 수정 |\n| 배포 | GitHub 업로드, Vercel 배포 확인 | 바뀐 파일만 묶어 전달 |\n\n## 7일의 기록\n### 1일차 · 12월 3일 · 뼈대와 디자인\n- **결정:** 다크 모드 시안 대신, 큰 세리프 글자 앞에 인물 사진이 서는 밝은 에디토리얼 스타일\n- **구조:** 특정 서비스에 묶이지 않도록 관리 사이트와 포트폴리오를 나누고 GitHub + Vercel로 독립 배포\n- **결과:** 경력 엑셀 이관, 사진 배경 자동 제거, PIN 잠금이 들어간 첫 버전\n\n### 2일차 · 12월 4일 · 앱처럼 쓰기\n- 휴대폰 홈 화면에 설치되는 앱(PWA)으로 만들고, 모바일 포트폴리오 바로가기 추가\n- **고비:** 다시 설치했더니 입력한 내용이 전부 사라짐 → 데이터가 기기 안에만 있다는 한계를 발견\n\n### 3일차 · 12월 6일 · 가볍고 빠르게\n- **원인:** 한글 글꼴 1만 1천 자를 매번 내려받고, 발행할 때 안 바뀐 파일까지 다시 올리고 있었음\n- **해결:** 자주 쓰는 글자만 먼저 받기, 바뀐 파일만 골라 한 번에 올리기\n- 기능은 하나도 빼지 않고 속도만 끌어올림\n\n### 4일차 · 12월 8일 · 어디서 고쳐도 같은 화면\n- 비공개 저장소를 보관함으로 써서 PC와 휴대폰이 60초마다 서로 맞춰지는 동기화\n- **고비:** 영상 파일이 저장소 용량 한도에 막힘 → 파일을 쪼개 보다가 **링크 임베드 방식으로 구조 자체를 바꿔** 해결\n- **고비:** 휴대폰에서 인증 토큰이 계속 초기화 → 기기에 따로 보관하고 자동 복원\n- PPT 자동 생성, 3D \"H.\" 심볼 아이콘\n\n### 5일차 · 12월 8~9일 · 콘텐츠가 보이게\n- **고비:** 인스타 임베드 썸네일이 회색으로 비거나 잘림. 고해상도 화면에서 머리글 높이를 두 배로 잘못 잰 것이 원인 → 카드뉴스 3:4, 릴스 9:16에 딱 맞게 보정\n- 여러 제작물을 한 번에 활동에 연결, CSV·북마클릿으로 링크와 인사이트 일괄 등록\n- 반복 제작 템플릿은 게시물마다가 아니라 운영 기록(횟수·합계·평균·최고)으로 성과 측정\n\n### 6일차 · 12월 10일 새벽 · 담당자 눈으로 다시 짜기\n- **문제:** 대표 케이스, 명예의 전당, 수상, 경력 칸이 겹쳐 같은 활동이 여러 번 나옴\n- **과정:** 만들기 전에 \"말로 먼저\" 구조를 합의. 칸을 나누는 대신 모든 이력을 내가 정한 순서의 **프로젝트 하나의 흐름**으로 통합\n\n=> 나열형 → 대표 케이스형 (중복 발생) → 프로젝트 흐름형\n\n- 활동–수상 연결과 🏆 배지, 항목별 기여도 막대, 직접 만들진 않았지만 기획에 참여한 결과물 칸, 툴 숙련도 원그래프\n\n### 7일차 · 12월 10일 · 보는 사람을 위한 마무리\n- 미리보기에서 카드를 **끌어서 옮기고 모서리로 크기를 조절**하는 배치 편집\n- **고비:** 미리보기에서 바꾼 배치가 발행에 안 들어감. 열려 있던 관리 탭이 예전 배치를 기억하고 있었던 것 → 탭으로 돌아오거나 발행할 때 최신 배치를 다시 읽게 수정\n- **실험:** 출렁이는 젤리, 흐르는 액체 모양까지 시도 → 읽기 편한 게 먼저라 **유리 질감의 반듯한 카드**로 정리\n- 브랜드 설명이 잘리던 문제, 한글 세 단어 글씨체 정리\n- 버튼을 **글래스모피즘** 질감으로, 색은 그대로 두고 유리처럼 비치게\n- 스크롤하면 사진·글자·툴이 서로 다른 속도로 움직이는 **패럴랙스**로 첫 장에 깊이감\n- 넓은 화면에서 읽기 힘들던 폭을 줄여 **가독성** 개선\n- **사진을 누르면 소개 글**이 유리 카드로 뜨게, 섹션 설명 문장은 **미리보기에서 바로 수정**되게\n\n=> 피드백 → 바로 수정 → 미리보기 확인 → 발행 → 다시 피드백\n\n## 배운 점\n- 기능을 더하는 것보다 **보는 사람 입장에서 덜어 내는 판단**이 더 어려웠고 더 중요했어요.\n- 문제가 생기면 증상이 아니라 원인을 찾아 구조를 바꿨어요. 영상 업로드를 링크 임베드로 바꾼 게 대표적이에요.\n- 시도해 보고 아니면 돌아가는 것도 결정이에요. 젤리 실험이 그랬어요.\n- 다음에는 화면 흐름을 먼저 설계해서 재작업을 줄이겠습니다.";window.DEVLOG_V=3;
window.DEVLOG_OLD="# H. Archive 개발 과정\n> AI 바이브 코딩으로 설계·구현한 개인 커리어 관리 플랫폼 · 2026년 12월 3일 ~ 10일 (작업일 6일)\n\n## 개요\n이 사이트는 10년간 이어 온 대외활동, 공모전, 콘텐츠 제작, 브랜드 협업 이력을 한곳에서 관리하고, 공개할 항목만 골라 포트폴리오로 바로 발행하는 개인 커리어 플랫폼입니다.\n코드는 AI가 작성하고, 저는 서비스 기획, 요구사항 정의, 화면 구조 결정, 검수, 배포를 맡는 **바이브 코딩** 방식으로 직접 만들었습니다.\n\n| 항목 | 결과 |\n| 개발 기간 | 작업일 기준 6일 |\n| 반영한 요구사항 | 약 60건 |\n| 코드 규모 | 약 51만 자 (JavaScript 14개, CSS 3개 파일) |\n| 배포 | 미리보기 44회, 정식 배포 8회 |\n\n## 내가 한 일과 AI가 한 일\n| 단계 | 내가 한 일 | AI가 한 일 |\n| 기획 | 서비스 목적, 대상(채용 담당자), 핵심 기능 정의 | 기능 구성 제안 |\n| 요구사항 정의 | 불편한 점과 원하는 결과를 구체적으로 전달 | 구현 방식 정리 |\n| 설계 검토 | 정보 구조를 먼저 합의한 뒤 구현 승인 | 구조 대안 제시 |\n| 검수 | PC·모바일 실사용 점검, 오류와 표현 지적 | 원인 분석과 수정 |\n| 배포 | GitHub 업로드, Vercel 배포 확인 | 수정 파일 묶음 제공 |\n\n## 개발 일지\n### 1일차 · 12월 3일 · 기본 구조와 디자인 시스템\n- **요구사항:** 흩어진 이력의 분류·필터, 제작물 아카이브, 성과 그래프, 마감 역산 일정을 한곳에서 관리\n- **디자인:** 다크 모드 시안 대신 큰 세리프 타이포 앞에 인물 사진을 둔 밝은 에디토리얼 스타일로 결정\n- **구조:** 특정 AI 서비스에 묶이지 않도록 관리 사이트와 포트폴리오를 분리하고 GitHub + Vercel로 독립 배포\n- **결과:** 경력 엑셀 이관, 사진 배경 자동 제거, PIN 잠금까지 갖춘 첫 버전 배포\n\n### 2일차 · 12월 4일 · 모바일 사용성\n- **요구사항:** 휴대폰 홈 화면에서 앱처럼 실행\n- **작업:** PWA 설치 지원, 모바일 포트폴리오 바로가기\n- **발견:** 재설치 시 데이터가 사라지는 문제를 확인하고 동기화 설계의 근거로 삼음\n\n### 3일차 · 12월 6일 · 성능 최적화\n- **원인 분석:** 한글 글꼴 전체를 매번 내려받고, 발행 때 바뀌지 않은 파일까지 다시 올리는 것이 병목\n- **해결:** 글꼴 분할 로딩, 바뀐 파일만 올리는 증분 발행 (발행 1회 = 커밋 1개)\n- **결과:** 기능 손실 없이 로딩과 발행 시간 단축\n\n### 4일차 · 12월 8일 · 기기 간 동기화\n- **요구사항:** PC와 휴대폰 어디서 고쳐도 자동 반영\n- **설계:** 비공개 저장소를 데이터 보관소로 쓰고, 60초마다 확인하며 바뀐 내용만 전송\n- **문제 해결:** 영상 용량 한도 문제를 링크 임베드 방식으로 전환해 근본 해결\n- **추가:** 조회수 중심 지표, PPT 자동 생성, 브랜드 심볼 \"H.\" 아이콘\n\n### 5일차 · 12월 8~9일 · 콘텐츠 표현 고도화\n- **썸네일:** 임베드 상단 높이를 보정해 카드뉴스 3:4, 릴스 9:16을 잘림 없이 표시\n- **편집 효율:** 여러 제작물을 한 번에 활동에 연결하는 선택 모드, CSV·북마클릿 일괄 등록\n- **성과 측정:** 반복 제작 템플릿은 게시물별이 아닌 운영 기록(횟수·합계·평균·최고)으로 측정\n\n### 6일차 · 12월 10일 · 채용 담당자 관점의 재설계\n- **문제 정의:** 대표 케이스·수상·경력 칸이 겹쳐 같은 활동이 반복 노출\n- **과정:** 구현 전에 정보 구조를 먼저 합의하고, 모든 이력을 직접 정한 순서의 '프로젝트' 흐름으로 통합\n- **결과:** 중요도별 카드, 활동–수상 연결, 항목별 기여도, 참여 결과물, 툴 숙련도 원그래프\n\n## 배운 점\n- 기능을 더하는 것보다 **보는 사람 입장에서 덜어 내는 판단**이 더 중요했습니다.\n- 문제가 생기면 증상이 아니라 원인을 찾아 구조를 바꿨습니다.\n- 다음에는 사용자 관점의 화면 흐름을 먼저 설계해 재작업을 줄이겠습니다.";
/* 공통: 저장소 · 분류 규칙 · AI · 포트폴리오 데이터 생성
   관리 사이트(admin.html)와 포트폴리오(index.html)가 함께 씁니다. */
(function(){
const DBNAME='hyh-archive', VER=1;
const COLS=['certs','careers','works','followers','events','refs','ideas','products','trends','apps','essays','collabs','docs','school'];
const TYPES=['공모전','대외활동','교내활동','인턴/실무','크리에이터','기타'];
const HONORS=['수상','우수활동자','발탁·임명','기록 달성'];
const FIELDS=['홍보/마케팅','콘텐츠 제작','기획','미디어/취재','진행/스피치','정책/사회참여'];
const FORMATS=['POV','GRWM','비포애프터','언박싱','루틴','비교','ASMR','튜토리얼','브이로그','정보형','챌린지','하울'];
const WORK_KINDS=['릴스/숏폼','카드뉴스','롱폼 영상','포스터/디자인','기획서','기타'];
const PLATFORMS=['인스타그램','틱톡','유튜브','기타'];
const EVENT_TAGS=['뷰티계정','홍보대사','서포터즈','과제','지원','협찬','자격증','개인'];
const APP_CATS=['공모전','대외활동','교내활동','인턴','장학/기타'];
const COLLAB_ST=['제안','수락','제품 수령','제작 중','업로드','완료'];
const SCOPES=['교내','교외','개인'];
const SCORES=['발림성','흡수력','지속력','저자극','패키지'];
const DOC_KINDS=['이력서','포트폴리오','자기소개서','증명서','기타'];
const IDEA_ST=['아이디어','기획 중','일정 등록','완료'];
const APP_STAGES=['서류','면접','최종'];
const SCHOOL_KINDS=['보고서','발표 · PPT','영상','기획서 · 제안서','디자인','팀 프로젝트','기타'];
const CERT_KINDS=['어학','IT · 디지털','디자인 · 영상','마케팅 · 광고','뷰티','국가기술','기타'];
const CERT_ST=['취득','준비 중','응시 예정'];
/* 사용자가 고칠 수 있는 분류 목록. mig = 이름을 바꿀 때 함께 고칠 데이터 위치 */
const LISTS={
  TYPES:{label:'경력 · 활동 유형',arr:TYPES,mig:[['careers','type','v']]},
  HONORS:{label:'경력 · 성과·선정',arr:HONORS,mig:[['careers','honors','kind']]},
  FIELDS:{label:'경력 · 분야',arr:FIELDS,mig:[['careers','fields','a']]},
  SCOPES:{label:'경력 · 소속',arr:SCOPES,mig:[['careers','scope','v']]},
  WORK_KINDS:{label:'제작물 · 유형',arr:WORK_KINDS,mig:[['works','kind','v']]},
  PLATFORMS:{label:'플랫폼',arr:PLATFORMS,mig:[['works','platform','v'],['followers','platform','v']]},
  FORMATS:{label:'콘텐츠 형식',arr:FORMATS,mig:[['works','formats','a'],['refs','formats','a'],['ideas','formats','a']]},
  EVENT_TAGS:{label:'캘린더 · 태그',arr:EVENT_TAGS,mig:[['events','tag','v']]},
  IDEA_ST:{label:'뷰티 랩 · 아이디어 단계',arr:IDEA_ST,mig:[['ideas','status','v']]},
  SCORES:{label:'뷰티 랩 · 제품 평가 항목',arr:SCORES,mig:[['products','scores','keys']]},
  COLLAB_ST:{label:'협찬 · 진행 단계',arr:COLLAB_ST,mig:[['collabs','status','v']]},
  APP_CATS:{label:'지원 현황 · 분야',arr:APP_CATS,mig:[['apps','category','v']]},
  APP_STAGES:{label:'지원 현황 · 기본 전형 단계',arr:APP_STAGES,mig:[]},
  DOC_KINDS:{label:'문서함 · 종류',arr:DOC_KINDS,mig:[['docs','kind','v']]},
  CERT_KINDS:{label:'자격증 · 분야',arr:CERT_KINDS,mig:[['certs','kind','v']]},
  SCHOOL_KINDS:{label:'기획 프로젝트 · 유형',arr:SCHOOL_KINDS,mig:[['school','kind','v']]}
};
function L(v){const al=(S.settings&&S.settings.alias)||{};let x=v,n=0;while(al[x]!=null&&n++<20)x=al[x];return x}
function applyLists(){const sv=S.settings.lists||{};for(const k in LISTS)if(Array.isArray(sv[k])&&sv[k].length)LISTS[k].arr.splice(0,LISTS[k].arr.length,...sv[k])}
function saveLists(){S.settings.lists={};for(const k in LISTS)S.settings.lists[k]=LISTS[k].arr.slice();save('settings')}
function migrate(key,from,to){
  for(const [col,f,kind] of LISTS[key].mig){let ch=false;for(const r of S[col]){
    if(kind==='v'&&r[f]===from){r[f]=to;ch=true}
    else if(kind==='a'&&Array.isArray(r[f])&&r[f].includes(from)){r[f]=r[f].map(x=>x===from?to:x).filter((x,i,a)=>x&&a.indexOf(x)===i);ch=true}
    else if(kind==='kind'&&Array.isArray(r[f])&&r[f].some(h=>h.kind===from)){r[f]=r[f].filter(h=>to||h.kind!==from).map(h=>h.kind===from?{...h,kind:to}:h);ch=true}
    else if(kind==='keys'&&r[f]&&from in r[f]){if(to)r[f][to]=r[f][from];delete r[f][from];ch=true}}
    if(ch)save(col)}
  if(key==='PLATFORMS'){(S.profile.sns||[]).forEach(s=>{if(s.platform===from)s.platform=to||'기타'});save('profile')}
}
function renameItem(key,from,to){to=String(to).trim();const a=LISTS[key].arr;const i=a.indexOf(from);if(i<0||!to||from===to)return false;if(a.includes(to))return false;a[i]=to;S.settings.alias=S.settings.alias||{};S.settings.alias[from]=to;delete S.settings.alias[to];migrate(key,from,to);saveLists();return true}
function addItem(key,v){v=String(v).trim();const a=LISTS[key].arr;if(!v||a.includes(v))return false;a.push(v);saveLists();return true}
function removeItem(key,v,repl){const a=LISTS[key].arr;const i=a.indexOf(v);if(i<0)return;a.splice(i,1);if(repl!==undefined)migrate(key,v,repl||'');saveLists()}
function moveItem(key,i,d){const a=LISTS[key].arr;const j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];saveLists()}
function countUse(key,v){let n=0;for(const [col,f,kind] of LISTS[key].mig)for(const r of S[col]){if(kind==='v'&&r[f]===v)n++;else if(kind==='a'&&(r[f]||[]).includes(v))n++;else if(kind==='kind'&&(r[f]||[]).some(h=>h.kind===v))n++;else if(kind==='keys'&&r[f]&&r[f][v])n++}return n}
const isDone=st=>st===L('완료')||st===L('업로드');

/* ---------- 유틸 ---------- */
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const parseD=s=>{if(!s)return null;const p=String(s).split('-').map(Number);return new Date(p[0],(p[1]||1)-1,p[2]||1)};
const addDays=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return ymd(d)};
const diffDays=(a,b)=>Math.round((parseD(a)-parseD(b))/864e5);
const fmtN=n=>{n=+n||0;if(n>=1e8)return (n/1e8).toFixed(1).replace(/\.0$/,'')+'억';if(n>=1e4)return (n/1e4).toFixed(n>=1e5?0:1).replace(/\.0$/,'')+'만';return n.toLocaleString('ko-KR')};
const fmtD=s=>{if(!s)return '';if(s==='now')return '현재';const p=s.split('-');return p[0]+(p[1]?'.'+p[1]:'')+(p[2]?'.'+p[2]:'')};
const fmtPeriod=c=>c.end?fmtD(c.start)+' ~ '+fmtD(c.end):fmtD(c.start);
const yearOf=c=>(c.start||'').slice(0,4);
/* 경력 순서: 직접 바꾼 적 있으면 연도별 + 내가 정한 순서, 아니면 날짜 최신순 */
function careerOrder(arr){const man=S.settings&&S.settings.careerManual;return arr.map((c,i)=>[c,i]).sort((a,b)=>man?(yearOf(b[0]).localeCompare(yearOf(a[0]))||a[1]-b[1]):((b[0].start||'').localeCompare(a[0].start||'')||a[1]-b[1])).map(x=>x[0])}
const isOngoing=c=>c.end==='now'||(c.end&&c.end.length>=7&&c.end>=today().slice(0,c.end.length)&&c.start<=today());

/* 기간 문장 인식: "2026.7~9", "2026.08.28 ~ 2026.10.26", "2025 ~ 현재", "2023.09.02" 등 */
function parsePeriod(text){
  const t=String(text||'').replace(/년|월/g,m=>m==='년'?'.':'').replace(/\s+/g,' ');
  const D=/(\d{4})(?:[.\-/](\d{1,2}))?(?:[.\-/](\d{1,2}))?/;
  const norm=(y,m,d)=>y+(m?'-'+pad(+m):'')+(d?'-'+pad(+d):'');
  const re=new RegExp(D.source+'\\s*[~\\-–]\\s*(?:(현재|진행\\s*중|now)|'+D.source+'|(\\d{1,2})(?:[.\\-/](\\d{1,2}))?)');
  let m=t.match(re);
  if(m){
    const start=norm(m[1],m[2],m[3]);let end;
    if(m[4])end='now';else if(m[5])end=norm(m[5],m[6],m[7]);else if(m[8])end=m[9]?norm(m[1],m[8],m[9]):norm(m[1],m[8]);
    return {start,end,rest:t.replace(m[0],' ').trim()};
  }
  m=t.match(D);
  if(m)return {start:norm(m[1],m[2],m[3]),end:'',rest:t.replace(m[0],' ').trim()};
  return {start:'',end:'',rest:t};
}

/* ---------- 규칙 기반 자동 분류 (AI 없어도 작동) ---------- */
function classify(text){
  const t=String(text||'');
  let type='기타';
  if(/인턴|아르바이트|알바|스태프|근무|직원|채용/.test(t))type='인턴/실무';
  else if(/크리에이터|계정 운영|채널 운영|@\w/.test(t))type='크리에이터';
  else if(/(MC|사회자|진행)/.test(t)&&/교내|학과|대학/.test(t))type='교내활동';
  else if(/공모전|대회|경진|콘테스트|챌린지|해커톤/.test(t))type='공모전';
  else if(/교내|학과|학회|소모임|홍보대사|동아리|학생회|대학교|캠퍼스|수업|과목/.test(t))type='교내활동';
  else if(/서포터즈|앰버서더|기자단|모니터링|위원|기획단|봉사|체험|탐방|MC|단원|크루/.test(t))type='대외활동';
  const fields=[];
  const F={'홍보/마케팅':/홍보|마케팅|브랜드|서포터즈|앰버서더|IMC|광고|협찬/,'콘텐츠 제작':/릴스|숏폼|영상|카드뉴스|콘텐츠|편집|촬영|디자인|포스터|M\/V/,'기획':/기획|전략|제안|예산|역기획|총괄/,'미디어/취재':/기자|취재|방송|출연|저널|뉴스/,'진행/스피치':/MC|사회|진행|토론|스피치|발표|PT/,'정책/사회참여':/정책|위원|청소년|모니터링|봉사|인권|참여/};
  for(const k in F)if(F[k].test(t))fields.push(k);
  const honors=[];
  const g=t.match(/(대상|최우수상|우수상|장려상|금상|은상|동상|입상|특별상|[가-힣]+장관상)/);
  if(g)honors.push({kind:'수상',label:g[1]});
  if(/우수\s*활동자|우수\s*서포터즈|베스트\s*(크루|활동)|MVP/.test(t))honors.push({kind:'우수활동자',label:'우수활동자 선정'});
  const r=t.match(/(팀장|회장|부회장|대표|단장|발탁|위촉|메인 MC|공식 MC)/);
  if(r)honors.push({kind:'발탁·임명',label:r[1]});
  const rec=t.match(/(\d+(?:\.\d+)?\s*(?:만|천)?\s*(?:뷰|회|%|건))/);
  if(rec&&/조회|뷰|증액|달성|%/.test(t))honors.push({kind:'기록 달성',label:rec[1]});
  const scope=/교내|학과|대학|학회|홍보대사|캠퍼스/.test(t)?'교내':'교외';
  return {type:L(type),fields:fields.map(L),honors:honors.map(h=>({...h,kind:L(h.kind)})),scope:L(scope)};
}

/* 일정 태그 자동 분류 */
function tagEvent(text){
  const t=String(text||'');
  if(/자격증|토익|토플|오픽|GTQ|컴활|기능사|기사 시험|어학 시험/.test(t)&&EVENT_TAGS.includes(L('자격증')))return L('자격증');
  if(/지원|서류|면접|합격|발표일/.test(t))return L('지원');
  if(/과제|레포트|리포트|보고서|발표|시험|기말|중간|수업|팀플/.test(t))return L('과제');
  if(/홍보대사|건우건희|캠퍼스 투어|의전/.test(t))return L('홍보대사');
  if(/서포터즈|앰버서더|미션/.test(t))return L('서포터즈');
  if(/협찬|브랜드|원고|가이드/.test(t))return L('협찬');
  if(/릴스|영상|업로드|촬영|편집|콘티|피드|숏폼|틱톡|인스타/.test(t))return L('뷰티계정');
  return L('개인');
}

/* 역산 일정 템플릿 */
const DEFAULT_TEMPLATES={
  '영상 업로드':[['기획안·콘티',-6],['촬영',-4],['컷편집',-3],['총편집·자막',-1],['업로드',0]],
  '카드뉴스':[['기획·카피',-4],['디자인',-2],['검수',-1],['업로드',0]],
  '과제':[['자료조사',-7],['초안 작성',-4],['수정·보완',-2],['최종 점검',-1],['제출',0]],
  '지원서':[['공고 분석',-6],['초안 작성',-4],['첨삭·수정',-2],['최종 제출',0]],
  '자격증':[['원서 접수',-30],['개념 정리',-25],['기출 1회독',-14],['모의고사',-5],['최종 점검',-1],['시험',0]]
};
/* 마감까지 남은 날이 부족하면 오늘부터 비율대로 압축 */
function planStages(deadline,stages){
  const first=Math.min(...stages.map(s=>s[1]));
  const avail=diffDays(deadline,today());
  const k=(first<0&&avail<-first)?Math.max(avail,0)/(-first):1;
  return stages.map(([name,off])=>({name,date:addDays(deadline,Math.round(off*k))}));
}

/* ---------- IndexedDB ---------- */
let idb=null;const mem={data:{},files:{}};
function openDB(){return new Promise(res=>{try{const rq=indexedDB.open(DBNAME,VER);rq.onupgradeneeded=()=>{const d=rq.result;if(!d.objectStoreNames.contains('data'))d.createObjectStore('data');if(!d.objectStoreNames.contains('files'))d.createObjectStore('files')};rq.onsuccess=()=>{idb=rq.result;res(true)};rq.onerror=()=>res(false)}catch(e){res(false)}})}
function tx(store,mode,fn){return new Promise((res,rej)=>{if(!idb){try{res(fn(null))}catch(e){rej(e)}return}const t=idb.transaction(store,mode);const s=t.objectStore(store);const r=fn(s);t.oncomplete=()=>res(r&&r.result!==undefined?r.result:r);t.onerror=()=>rej(t.error)})}
const rawGet=(store,k)=>idb?tx(store,'readonly',s=>s.get(k)).then(r=>r&&r.result!==undefined?r.result:r):Promise.resolve(mem[store][k]);
async function get(store,k){if(!idb)return mem[store][k];return new Promise(res=>{const r=idb.transaction(store).objectStore(store).get(k);r.onsuccess=()=>res(r.result);r.onerror=()=>res(undefined)})}
async function put(store,k,v){if(!idb){mem[store][k]=v;return}return new Promise((res,rej)=>{const t=idb.transaction(store,'readwrite');t.objectStore(store).put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}
async function del(store,k){if(!idb){delete mem[store][k];return}return new Promise(res=>{const t=idb.transaction(store,'readwrite');t.objectStore(store).delete(k);t.oncomplete=()=>res();t.onerror=()=>res()})}
async function keys(store){if(!idb)return Object.keys(mem[store]);return new Promise(res=>{const r=idb.transaction(store).objectStore(store).getAllKeys();r.onsuccess=()=>res(r.result);r.onerror=()=>res([])})}

const S={profile:null,settings:null};COLS.forEach(c=>S[c]=[]);
let persistent=false;

/* 예전 '글 속 사진 줄' → 미리보기에서 옮기는 사진(figs)으로 옮김 */
function migrateImgTok(){let n=0;const RE=/^!\[([^\]]*)\]\((f_[\w-]+)\)(?:\{([^}]*)\})?$/;
  for(const c of S.careers||[]){const x=c.cs;if(!x)continue;for(const k of Object.keys(x)){if(typeof x[k]!=='string'||!x[k].includes('](f_'))continue;
    const keep=[];x[k].split('\n').forEach(l=>{const m=l.trim().match(RE);if(!m){keep.push(l);return}const A={w:100,a:'c'};String(m[3]||'').split(',').forEach(kv=>{const [q,v]=kv.split('=');if(q==='w'&&+v)A.w=+v;if(q==='a')A.a=v});
      (x.figs=x.figs||[]).push({id:m[2],sec:k,side:A.a==='l'?'l':A.a==='r'?'r':'c',w:A.w===100?60:A.w,cap:m[1]||''});n++});x[k]=keep.join('\n').replace(/\n{3,}/g,'\n\n').trim()}}
  return n}
async function load(){
  persistent=await openDB();
  const first=!(await get('data','profile'));
  S.profile=(await get('data','profile'))||{name:'황이현',nameEn:'',tagline:'',bio:'',intro:'',education:[],sns:[{platform:'인스타그램',handle:'@olhyiioh',url:'https://www.instagram.com/olhyiioh/'}],photo:'',accent:'',onboarded:false,email:''};
  S.settings=Object.assign({ai:{provider:'none',key:'',model:''},gh:{owner:'',repo:'',branch:'main',token:'',uploaded:{}},templates:DEFAULT_TEMPLATES,certAlert:60,layout:{x:0,y:0,scale:1,front:true,focus:25,btnAlign:'center',buttons:[{k:'intro',label:'자기소개',show:true},{k:'edu',label:'학력',show:true},{k:'contact',label:'연락하기',show:true},{k:'mediakit',label:'미디어킷',show:false}],order:['projects','works','data','certs','collabs','products','trends','apps','essays','docs','refs','ideas','events']},nav:null,music:{portfolio:true,admin:false,vol:.6,file:'',title:''},pfSections:{certs:true,apps:true,essays:true,docs:true,refs:true,ideas:true,events:true,careers:true,honors:true,fame:true,works:true,formats:true,growth:true,collabs:true,products:true,trends:true,mediakit:true}},(await get('data','settings'))||{});
  for(const c of COLS)S[c]=(await get('data',c))||[];
  applyLists();
  if(!S.settings.fix1){const h=S.careers.find(c=>/하와이 국외역사체험/.test(c.title)&&c.type==='대외활동');if(h){h.type=L('기타');save('careers')}S.settings.fix1=true;save('settings')}
  if(first){const sd=seed();for(const k in sd){S[k]=sd[k];await put('data',k,S[k])}await put('data','profile',S.profile);await put('data','settings',S.settings)}
  try{if(migrateImgTok())await put('data','careers',S.careers)}catch(e){}
  return S;
}
const timers={};let changeHook=null;const onChange=fn=>{changeHook=fn};const ping=n=>{try{changeHook&&changeHook(n)}catch(e){}};
function save(name){ping(name);clearTimeout(timers[name]);timers[name]=setTimeout(()=>put('data',name,S[name]).catch(e=>console.error(e)),150)}
function saveNow(name){ping(name);return put('data',name,S[name])}

/* 파일 */
const urlCache={};
async function putFile(file){const id='f_'+uid();ping('files');await put('files',id,{id,name:file.name||'file',type:file.type||'application/octet-stream',size:file.size,date:today(),blob:file});return id}
async function getFile(id){return get('files',id)}
async function fileURL(id){if(!id)return '';if(urlCache[id])return urlCache[id];const f=await getFile(id);if(!f)return '';return urlCache[id]=URL.createObjectURL(f.blob)}
async function delFile(id){ping('files');if(urlCache[id]){URL.revokeObjectURL(urlCache[id]);delete urlCache[id]}await del('files',id)}

/* 백업 */
const b64=blob=>new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result).split(',')[1]);fr.readAsDataURL(blob)});
const unb64=(s,type)=>{const bin=atob(s);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type})};
async function exportAll(includeKeys){
  const out={app:'hyh-archive',version:1,exported:new Date().toISOString(),profile:S.profile,settings:Object.assign({},S.settings,includeKeys?{}:{ai:Object.assign({},S.settings.ai,{key:''}),gh:Object.assign({},S.settings.gh,{token:''})}),data:{},files:[]};
  for(const c of COLS)out.data[c]=S[c];
  for(const k of await keys('files')){const f=await getFile(k);if(f)out.files.push({id:f.id,name:f.name,type:f.type,size:f.size,date:f.date,b64:await b64(f.blob)})}
  return new Blob([JSON.stringify(out)],{type:'application/json'});
}
async function importAll(json){
  if(json.app!=='hyh-archive')throw new Error('이 사이트의 백업 파일이 아니에요');
  for(const k of await keys('files'))await del('files',k);
  for(const f of json.files||[])await put('files',f.id,{id:f.id,name:f.name,type:f.type,size:f.size,date:f.date,blob:unb64(f.b64,f.type)});
  S.profile=json.profile;const keep=S.settings;S.settings=json.settings;
  if(!S.settings.ai.key&&keep.ai.key)S.settings.ai.key=keep.ai.key;
  if(!S.settings.gh.token&&keep.gh.token)S.settings.gh.token=keep.gh.token;
  await put('data','profile',S.profile);await put('data','settings',S.settings);
  for(const c of COLS){S[c]=json.data[c]||[];await put('data',c,S[c])}
}
async function resetAll(){for(const k of await keys('files'))await del('files',k);for(const k of await keys('data'))await del('data',k)}

/* ---------- AI ---------- */
const blobToB64=b64;
/* AI에 보내는 사진은 긴 변 1600px JPEG로 줄여서 보냄 (업로드가 훨씬 빨라짐) */
async function shrink(b,max=1600){try{if(!b||!/^image\/(png|jpe?g|webp|heic|heif)/i.test(b.type||'')||b.size<350*1024)return b;
  const bm=await createImageBitmap(b);const k=Math.min(1,max/Math.max(bm.width,bm.height));const w=Math.round(bm.width*k),h=Math.round(bm.height*k);
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(bm,0,0,w,h);
  const o=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));return o&&o.size<b.size?o:b}catch(e){return b}}
function aiReady(){const a=S.settings&&S.settings.ai;return !!(a&&((a.provider==='gemini'||a.provider==='anthropic')&&a.key))}
async function claudeSample(){try{if(window.claude&&typeof window.claude.use==='function'){return await window.claude.use('sample')}}catch(e){}return null}
async function ai(prompt,{images=[],json=false}={}){
  const a=S.settings.ai;images=await Promise.all(images.map(im=>shrink(im)));
  const sys='당신은 뷰티 콘텐츠 크리에이터이자 미디어커뮤니케이션 전공 대학생의 커리어 비서입니다. 한국어로 간결하고 구체적으로 답합니다.'+(json?' 반드시 JSON만 출력하고 다른 말은 하지 마세요.':'');
  let text='';
  if(a.provider==='gemini'&&a.key){
    /* 모델 이름이 바뀌어도 알아서 지금 쓸 수 있는 Flash 모델을 찾아 씀 */
    const pickModel=async()=>{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key='+encodeURIComponent(a.key));const j=await r.json();if(!r.ok)throw new Error((j.error&&j.error.message)||'Gemini 모델 목록을 못 불러왔어요');
      const ok=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace('models/',''));
      const score=n=>{const v=parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/)||[])[1]||0);const fast=a.speed!=='quality';return v*10+(/flash/.test(n)?5:0)+(/lite/.test(n)?(fast?8:-3):0)-(/pro/.test(n)?6:0)-(/preview|exp|tts|image|live|audio|embedding|thinking/.test(n)?20:0)};
      ok.sort((x,y)=>score(y)-score(x));if(!ok.length)throw new Error('쓸 수 있는 Gemini 모델이 없어요');a.cands=ok.filter(n=>score(n)>0).slice(0,5);a.model=ok[0];a.auto=true;save('settings');return a.model};
    const model=a.model||await pickModel();
    const parts=[{text:sys+'\n\n'+prompt}];
    for(const im of images)parts.push({inline_data:{mime_type:im.type||'image/png',data:await blobToB64(im)}});
    const call=m=>fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(m)+':generateContent?key='+encodeURIComponent(a.key),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts}],generationConfig:Object.assign(json?{responseMimeType:'application/json'}:{},a.noThinkCfg?{}:{thinkingConfig:a.speed==='quality'?{thinkingLevel:'low'}:{thinkingBudget:0}})})});
    const msg=j=>(j&&j.error&&j.error.message)||'';
    const busy=(r,j)=>r.status===503||r.status===429||r.status===500||/high demand|overloaded|unavailable|try again|resource.?exhausted/i.test(msg(j));
    const wait=ms=>new Promise(z=>setTimeout(z,ms));
    let r=await call(model);let j=await r.json().catch(()=>({}));
    if(!r.ok&&r.status===400&&/think/i.test(msg(j))){a.noThinkCfg=true;save('settings');r=await call(model);j=await r.json().catch(()=>({}))}
    if(!r.ok&&(r.status===404||/not found|not supported|deprecated|no longer/i.test(msg(j)))){a.model='';const m2=await pickModel();r=await call(m2);j=await r.json().catch(()=>({}))}
    /* 사용량이 몰리면: 잠깐 기다렸다 다시 → 그래도 안 되면 다른 무료 모델로 */
    if(!r.ok&&busy(r,j)){await wait(1500);r=await call(a.model||model);j=await r.json().catch(()=>({}))}
    if(!r.ok&&busy(r,j)){if(!a.cands||!a.cands.length){try{const keep=a.model;await pickModel();a.model=keep}catch(e){}}
      for(const m of (a.cands||[]).filter(m=>m!==(a.model||model))){r=await call(m);j=await r.json().catch(()=>({}));if(r.ok)break;if(!busy(r,j))break;await wait(800)}}
    if(!r.ok){if(busy(r,j))throw new Error('지금 AI 사용량이 많아서 잠깐 막혔어요. 1~2분 뒤 다시 눌러주세요.');if(r.status===400&&/api key/i.test(msg(j)))throw new Error('API 키가 맞지 않아요. 관리자 › AI 연결에서 키를 다시 붙여넣어 주세요.');throw new Error(msg(j)||'AI 요청 실패')}
    text=((j.candidates||[])[0]?.content?.parts||[]).map(p=>p.text||'').join('');
  }else if(a.provider==='anthropic'&&a.key){
    const content=[];
    for(const im of images)content.push({type:'image',source:{type:'base64',media_type:im.type||'image/png',data:await blobToB64(im)}});
    content.push({type:'text',text:prompt});
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':a.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:a.model||'claude-haiku-5-5',max_tokens:2500,system:sys,messages:[{role:'user',content}]})});
    const j=await r.json();if(!r.ok)throw new Error((j.error&&j.error.message)||'AI 요청 실패');
    text=(j.content||[]).map(c=>c.text||'').join('');
  }else{
    const sm=await claudeSample();
    if(!sm)throw Object.assign(new Error('AI 키가 없어요. 설정 > AI 연결에서 키를 넣으면 이 기능이 켜져요.'),{code:'noai'});
    const res=await sm(sys+'\n\n'+prompt,images.length?{images}:{});text=res.text;
  }
  if(!json)return text.trim();
  const m=text.match(/[\[{][\s\S]*[\]}]/);if(!m)throw new Error('AI 응답을 읽지 못했어요');
  return JSON.parse(m[0]);
}

/* ---------- 성과 계산 ---------- */
/* 유형마다 맞는 성과 항목 */
const METRICS={views:'조회수',impressions:'노출',reach:'도달',likes:'좋아요',comments:'댓글',saves:'저장',shares:'공유',reposts:'리포스트',follows:'팔로우 유입',profile:'프로필 방문',watch:'시청 시간(시간)',avgView:'평균 시청(초)',ctr:'노출 클릭률(%)',subs:'구독자 증가',completion:'끝까지 본 비율(%)',swipe:'끝까지 넘긴 비율(%)'};
const KIND_METRICS={'릴스/숏폼':['views','likes','comments','saves','shares','reposts','follows','avgView','completion'],'카드뉴스':['views','likes','comments','saves','shares','reposts','profile','follows','swipe'],'롱폼 영상':['views','watch','avgView','ctr','subs','likes','comments','shares'],'포스터/디자인':['views','likes','comments','saves','shares','reposts'],'기획서':['views','likes','comments'],'기타':['views','likes','comments','saves','shares','reposts']};
function metricsFor(kind){for(const k in KIND_METRICS)if(L(k)===kind)return KIND_METRICS[k];return KIND_METRICS['기타']}
const mainLabel=kind=>{const k=metricsFor(kind)[0];return k==='views'?'조회수':k==='impressions'?'노출':METRICS[k]};
/* 경력 케이스(공모전/대외활동 상세) — 비어 있으면 null */
/* 글 속 사진 ![설명](f_id) → 발행 경로로 */
function imgTok(t,fm){return String(t||'').replace(/!\[([^\]]*)\]\((f_[\w-]+)\)(?:\{([^}]*)\})?/g,(m,c,id,at)=>{const p=fm(id);const A=String(at||'').split(',').filter(x=>/^[wa]=/.test(x));return p?`![${c}](${p})`+(A.length?`{${A.join(',')}}`:''):''})}
function caseOf(c,fm){const x=c.cs||{};const keys=['background','theme','host','team','myrole','collab','insight','idea','process','result','lesson','link'];if(!keys.some(k=>(x[k]||'').trim())&&!(x.secs||[]).length&&!(x.figs||[]).length&&!x.cover&&!(x.picks||[]).length&&!(x.contribs||[]).length&&!+x.contrib)return null;
  const o={};keys.forEach(k=>o[k]=imgTok((x[k]||'').trim(),fm));o.cover=x.cover?fm(x.cover):'';o.contrib=x.contrib||'';o.contribs=(x.contribs||[]).filter(c=>c&&c.k&&+c.v>=0).map(c=>({k:String(c.k),v:Math.max(0,Math.min(100,+c.v||0))}));if(!o.contribs.length&&+x.contrib)o.contribs=[{k:'전체',v:+x.contrib}];o.secs=(x.secs||[]).filter(z=>z&&String(z.b||'').trim()).map(z=>({id:String(z.id),t:String(z.t||''),b:imgTok(z.b,fm)}));if(!o.secs.length)delete o.secs;if(+x.brandN)o.brandN=+x.brandN;if(x.workN&&/^\d+\+?$/.test(String(x.workN)))o.workN=String(x.workN);if(x.brandL)o.brandL=String(x.brandL);o.figs=(x.figs||[]).filter(f=>f&&f.id).map(f=>({id:fm(f.id),sec:f.sec||'',side:/^[lcr]$/.test(f.side)?f.side:'r',...(f.at!=null?{at:+f.at}:{}),w:Math.max(15,Math.min(100,+f.w||40)),cap:f.cap||''})).filter(f=>f.id);o.mode=x.mode||'team';o.picks=(x.picks||[]).slice(0,8);if(!/^https:\/\//.test(o.link))o.link='';return o}
/* 템플릿 운영 기록: 직접 적은 값이 우선, 없으면 묶인 게시물로 계산 */
function tplStats(w){const kids=S.works.filter(x=>x.templateId===w.id);const own=+latest(w).views||0;
  const eps=(w.eps||[]).filter(e=>e&&['v','l','s','sh'].some(k=>e[k]!==''&&e[k]!=null&&!isNaN(+e[k])));
  const lw=latest(w);const rows=[{v:own,l:+lw.likes||0,s:+lw.saves||0,sh:+lw.shares||0},...kids.map(x=>{const m=latest(x);return {v:+m.views||0,l:+m.likes||0,s:+m.saves||0,sh:+m.shares||0}}),...eps.map(e=>({v:+e.v||0,l:+e.l||0,s:+e.s||0,sh:+e.sh||0}))];
  const auto=rows.length;const count=eps.length?auto:(+w.tplCount||auto);
  const sum=k=>rows.reduce((a,r)=>a+r[k],0);const avgOf=k=>{const R=rows.filter(r=>r[k]>0);return R.length?Math.round(sum(k)/R.length):0};
  const total=eps.length?sum('v'):(+w.tplTotal||sum('v'));
  const best=String(w.tplBest||'').split(/\n/).map(l=>{const u=(l.match(/https?:\/\/\S+/)||[])[0];const v=+(l.replace(u||'','').replace(/[^\d]/g,'')||0);return u?{url:u,views:v,title:''}:null}).filter(Boolean);
  kids.slice().sort((a,b)=>(+latest(b).views||0)-(+latest(a).views||0)).forEach(x=>{if(best.length<3&&x.url&&!best.some(b=>b.url===x.url))best.push({url:x.url,views:+latest(x).views||0,title:x.title})});
  if(+w.tplAvg){/* 간단 입력: 편수 + 평균 조회수만 */const n=+w.tplCount||count,av=Math.round(+w.tplAvg);return {count:n,total:av*n,avg:av,avgL:0,avgS:0,avgSh:0,ongoing:!!w.tplOngoing,period:w.tplPeriod||'',time:w.tplTime||'',best:best.slice(0,3),kids:kids.length}}
  return {count,total,avg:eps.length?avgOf('v'):(count?Math.round(total/count):0),avgL:avgOf('l'),avgS:avgOf('s'),avgSh:avgOf('sh'),ongoing:!!w.tplOngoing,period:w.tplPeriod||'',time:w.tplTime||'',best:best.slice(0,3),kids:kids.length}}
/* 최신 성과: 플랫폼별(인스타·틱톡·유튜브 등) 가장 최근 기록을 골라 합산 */
const latest1=x=>+x.views?x:Object.assign({},x,{views:+x.impressions||+x.reach||0});
const latest=w=>{const m=(w.metrics||[]).slice().sort((a,b)=>a.date<b.date?-1:1);const by={};m.forEach(x=>{by[x.platform||w.platform||'']=x});const L=Object.values(by).map(latest1);if(L.length<2)return L[0]||{};
  const o={date:L.reduce((a,x)=>x.date>a?x.date:a,'')};L.forEach(x=>{for(const k in x){if(k==='date'||k==='platform')continue;const v=+x[k];if(!isNaN(v))o[k]=(o[k]||0)+v}});
  ['completion','avgView','ctr','swipe'].forEach(k=>{const vs=L.map(x=>+x[k]).filter(v=>v);if(vs.length)o[k]=+(vs.reduce((a,b)=>a+b,0)/vs.length).toFixed(1)});o.platforms=L.length;return o};
const engagement=w=>{const m=latest(w);const v=+m.views||+m.reach||0;if(!v)return 0;return ((+m.likes||0)+(+m.comments||0)+(+m.saves||0)+(+m.shares||0)+(+m.reposts||0))/v*100};
/* 플랫폼별 최신 숫자 (같은 영상을 인스타·틱톡에 올렸으면 따로) */
function platLatest(w){const m=(w.metrics||[]).slice().sort((a,b)=>a.date<b.date?-1:1);const by={};m.forEach(x=>{by[x.platform||w.platform||'기타']=x});const o={};for(const p in by)o[p]=latest1(by[p]);return o}
function platsOf(w){const k=Object.keys(platLatest(w));return k.length?k:[w.platform||'기타']}
function totals(works){const t={views:0,likes:0,comments:0,saves:0,shares:0,reposts:0,count:works.length};for(const w of works){const m=latest(w);for(const k of ['views','likes','comments','saves','shares','reposts'])t[k]+=+m[k]||0}return t}
function formatStats(works){const g={};for(const w of works){const v=+latest(w).views||0;if(!v)continue;for(const f of (w.formats||[])){(g[f]=g[f]||{n:0,sum:0,best:null});g[f].n++;g[f].sum+=v;if(!g[f].best||v>+latest(g[f].best).views)g[f].best=w}}return Object.entries(g).map(([f,o])=>({format:f,n:o.n,avg:Math.round(o.sum/o.n),best:o.best})).sort((a,b)=>b.avg-a.avg)}
function badges(){
  const out=[];const ws=S.works.filter(w=>w.uploadDate);
  const firstOver=th=>ws.filter(w=>+latest(w).views>=th).sort((a,b)=>a.uploadDate<b.uploadDate?-1:1)[0];
  [[1e4,'첫 1만 뷰'],[5e4,'첫 5만 뷰'],[1e5,'첫 10만 뷰'],[1e6,'첫 100만 뷰']].forEach(([th,l])=>{const w=firstOver(th);if(w)out.push({label:l,date:w.uploadDate,sub:w.title})});
  const cs=S.collabs.filter(c=>isDone(c.status)).sort((a,b)=>(a.date||'9')<(b.date||'9')?-1:1);
  if(cs[0])out.push({label:'첫 브랜드 협업',date:cs[0].date||'',sub:cs[0].brand});
  const paid=cs.find(c=>c.paid);if(paid)out.push({label:'첫 유가협업',date:paid.date||'',sub:paid.brand});
  const aw=S.careers.filter(c=>(c.honors||[]).some(h=>h.kind===L('수상')));if(aw.length)out.push({label:'수상 '+aw.length+'회',date:'',sub:'공모전·대회'});
  const ex=S.careers.filter(c=>(c.honors||[]).some(h=>h.kind===L('우수활동자')));if(ex.length)out.push({label:'우수활동자 '+ex.length+'회',date:'',sub:'서포터즈·앰버서더'});
  const fol=S.followers.slice().sort((a,b)=>a.date<b.date?-1:1);[[1e3,'팔로워 1천'],[1e4,'팔로워 1만'],[1e5,'팔로워 10만']].forEach(([th,l])=>{const f=fol.find(x=>+x.count>=th);if(f)out.push({label:l,date:f.date,sub:f.platform})});
  return out;
}

/* ---------- 영상 링크 → 임베드 주소 ---------- */
function linkThumb(url){const m=(url||'').match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);return m?'https://i.ytimg.com/vi/'+m[1]+'/hqdefault.jpg':''}
function embedOf(url){
  if(!url||!/^https:\/\//.test(url))return null;
  let m=url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if(m)return {src:'https://www.youtube.com/embed/'+m[1],v:/shorts/.test(url),kind:'youtube'};
  m=url.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]+)/);
  if(m)return {src:'https://www.instagram.com/'+(m[1]==='p'?'p':'reel')+'/'+m[2]+'/embed/',v:true,kind:'instagram'};
  m=url.match(/tiktok\.com\/.*\/video\/(\d+)/);
  if(m)return {src:'https://www.tiktok.com/embed/v2/'+m[1],v:true,kind:'tiktok'};
  m=url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/);
  if(m)return {src:'https://drive.google.com/file/d/'+m[1]+'/preview',v:false,kind:'drive'};
  m=url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if(m)return {src:'https://player.vimeo.com/video/'+m[1],v:false,kind:'vimeo'};
  return null;
}

/* ---------- 포트폴리오 프로젝트 목록 (순서 · 크기 · 로고) ---------- */
function pfProj(ref){return (S.settings.pfProjects||[]).find(x=>x.ref===ref)||null}
function setPfProj(ref,o){const L=S.settings.pfProjects=S.settings.pfProjects||[];const i=L.findIndex(x=>x.ref===ref);
  if(o===null){if(i>=0)L.splice(i,1)}else if(i>=0)Object.assign(L[i],o);else L.push(Object.assign({ref,size:2,logo:true},o));save('settings')}
const isAward=h=>h&&(h.kind===L('수상')||h.kind===L('우수활동자'));
/* ---------- 포트폴리오용 데이터 (공개 항목만) ---------- */
function pfSummaryFallback(c){
  const role=c.role||'';const parts=role.split(/,\s*/).map(s=>s.trim()).filter(Boolean);
  return {headline:parts[0]||c.title,bullets:parts.slice(1,4)};
}
const DEF_PHOTO='profile.jpg',DEF_COVER='cover.png';
async function photoURL(){return S.profile.photo?(await fileURL(S.profile.photo))||DEF_PHOTO:DEF_PHOTO}
async function coverURL(){return S.profile.cover?(await fileURL(S.profile.cover))||DEF_COVER:DEF_COVER}
function buildPortfolio(fileMap){
  const p=S.profile,sec=S.settings.pfSections;const fm=id=>id?(fileMap?fileMap[id]||'':id):'';
  const pubW=S.works.filter(w=>w.public);
  const out={generated:new Date().toISOString(),profile:{heroStats:p.heroStats||[],coverWord:p.coverWord||'',coverWords:p.coverWords||'',photoTitle:p.photoTitle||'',photoNote:p.photoNote||'',closeKick:p.closeKick!=null?p.closeKick:'끝까지 봐 주셔서',closeTitle:p.closeTitle||'감사합니다.',closeText:p.closeText||'',name:p.name,nameEn:p.nameEn,tagline:p.tagline,bio:p.bio,intro:p.intro,education:p.education,sns:p.sns,photo:fm(p.photo)||DEF_PHOTO,cover:fm(p.cover)||DEF_COVER,accent:p.accent,email:p.showEmail===false?'':(p.email||''),phone:p.showPhone?(p.phone||''):''},sections:sec};
  out.careers=careerOrder(S.careers).filter(c=>c.public!==false&&(c.title||"").trim()).map(c=>{const s=c.pf&&c.pf.headline?c.pf:pfSummaryFallback(c);return {id:c.id,title:c.title,org:c.org||'',start:c.start,end:c.end,type:c.type,scope:c.scope,fields:c.fields||[],honors:c.honors||[],headline:s.headline,bullets:s.bullets||[],featured:!!c.featured,tier:+c.tier||0,logo:c.cs&&c.cs.logo?fm(c.cs.logo):'',showLogo:!(c.cs&&c.cs.showLogo===false),awardOf:c.awardOf||'',awardShow:c.awardShow!==false,acct:!!(c.cs&&c.cs.mode==='account'),photos:(c.photos||[]).map(fm).filter(Boolean),embeds:(c.embeds||[]).filter(e=>/^https:\/\//.test(e.url||'')).map(e=>({id:e.id,url:e.url,title:e.title||'',kind:e.kind||'',role:e.role||'',insight:e.insight||'',m:Object.fromEntries(Object.entries(e.m||{}).filter(([k,v])=>v!==''&&v!=null&&!isNaN(+v)).map(([k,v])=>[k,+v])),contribs:(e.contribs||[]).filter(z=>z.k).map(z=>({k:z.k,v:Math.max(0,Math.min(100,+z.v||0))}))})),contest:/공모전/.test(c.type||'')||/공모전/.test(c.title||''),cs:caseOf(c,fm),works:pubW.filter(w=>w.careerId===c.id).map(w=>w.id)}});
  /* 대표 케이스 (직접 고른 순서) */
  out.cases=(S.settings.pfCases||[]).map(x=>{const [t,id]=x.split(':');return t==='w'?(pubW.some(w=>w.id===id)?{t,id}:null):(S.careers.some(c=>c.id===id&&c.public!==false)?{t,id}:null)}).filter(Boolean);
  out.tools=(S.settings.tools||[]).filter(t=>t.name&&t.show!==false);
  out.works=pubW.map(w=>{const m=latest(w);return {id:w.id,title:w.title,kind:w.kind,links:(w.links||[]).filter(x=>/^https:\/\//.test(x.url)),template:!!w.template,templateId:w.templateId||'',tpl:w.template?tplStats(w):null,thumbRatio:w.thumbRatio||'',formats:w.formats||[],platform:w.platform,channel:w.channel,account:w.account||'',url:w.url||'',uploadDate:w.uploadDate,images:(w.images||[]).map(fm),video:fm(w.video),thumb:fm(w.thumb||(w.images||[])[0]),tried:w.tried||'',insight:w.insight||'',goal:imgTok(w.goal,fm),how:imgTok(w.how,fm),meaning:imgTok(w.meaning,fm),featured:!!w.featured,regret:w.showReview?w.regret||'':'',next:imgTok(w.next,fm),plans:w.showPlans?(w.plans||[]).map(fm):[],metrics:Object.assign({},...Object.keys(METRICS).filter(k=>m[k]!=null&&m[k]!=='').map(k=>({[k]:+m[k]})),{views:+m.views||0,likes:+m.likes||0,comments:+m.comments||0,saves:+m.saves||0,shares:+m.shares||0}),mainLabel:mainLabel(w.kind),plat:(()=>{const m=(w.metrics||[]).slice().sort((a,b)=>a.date<b.date?-1:1);const by={};m.forEach(x=>{by[x.platform||w.platform||'']=x});const L=Object.entries(by).map(([p,x])=>({p:p||w.platform||'',views:+x.views||+x.impressions||+x.reach||0,likes:+x.likes||0,comments:+x.comments||0,saves:+x.saves||0,shares:+x.shares||0,completion:+x.completion||0}));return L.length>1?L:[]})(),mkeys:metricsFor(w.kind),er:+engagement(w).toFixed(1),rating:w.rating||0,cid:w.careerId||'',career:(S.careers.find(c=>c.id===w.careerId)||{}).title||'',product:(S.products.find(x=>x.id===w.productId)||{}).name||''}});
  out.totals=(()=>{const by={};for(const w of pubW){const k=w.platform||'기타';by[k]=by[k]||[];by[k].push(w)}const r={all:totals(pubW),platforms:{}};for(const k in by)r.platforms[k]=totals(by[k]);return r})();
  out.formats=formatStats(pubW).map(f=>({format:f.format,n:f.n,avg:f.avg,best:f.best&&f.best.title}));
  out.followers=S.followers.slice().sort((a,b)=>a.date<b.date?-1:1);
  out.badges=badges();
  {const PB=S.settings.pfBrands||{};const HID=new Set(PB.hide||[]);out.collabs=S.collabs.filter(c=>c.public!==false&&!HID.has(c.id)).map(c=>({id:c.id,cid:c.careerId||'',brand:c.brand,from:(S.careers.find(x=>x.id===c.careerId)||{}).title||'',category:c.category||'',item:c.item||'',paid:!!c.paid,desc:c.pfDesc||'',result:c.pfResult||'',date:c.date||'',status:c.status||'',done:isDone(c.status),logo:fm(c.logo),works:S.works.filter(w=>w.public&&(w.collabId===c.id||(c.workIds||[]).includes(w.id))).map(w=>w.id)}));
  (PB.extra||[]).filter(b=>b&&b.brand&&!HID.has(b.id)).forEach(b=>out.collabs.push({id:b.id,cid:'',brand:b.brand,from:'',category:'',item:'',paid:false,desc:'',result:'',date:'',status:'',done:true,logo:fm(b.logo),works:[],extra:true}))}
  out.products=S.products.filter(x=>x.public).map(x=>({name:x.name,brand:x.brand,category:x.category,price:x.price,target:x.target,ingredients:x.ingredients||[],points:x.points||'',scores:x.scores||{},pros:x.pros||'',cons:x.cons||'',summary:x.summary||'',sponsored:!!x.sponsored,photo:fm(x.photo)}));
  out.trends=S.trends.filter(x=>x.public).map(x=>({keyword:x.keyword,month:x.month,interpretation:x.interpretation||'',application:x.application||'',aiNotes:x.aiNotes||''}));
  out.certs=S.certs.filter(c=>c.public!==false&&c.status===L('취득')).sort((a,b)=>(b.date||'')<(a.date||'')?-1:1).map(c=>({name:c.name,issuer:c.issuer||'',kind:c.kind||'',date:c.date||'',expiry:c.expiry||'',grade:c.grade||'',file:c.showFile?fm(c.file):''}));
  out.apps=S.apps.filter(a=>a.public).map(a=>({org:a.org,title:a.title||'',category:a.category,appliedAt:a.appliedAt||'',stages:(a.stages||[]).map(s=>({name:s.name,st:s.st})),result:a.result||'',regret:a.showNote?a.regret||'':'',next:a.showNote?a.next||'':''}));
  out.essays=S.essays.filter(e=>e.public).map(e=>({org:e.org||'',q:e.q,a:e.a,result:e.result||''}));
  out.school=(S.school||[]).filter(x=>x.public).sort((a,b)=>(b.date||'')<(a.date||'')?-1:1).map(x=>({id:x.id,course:x.course||'',title:x.title||'',kind:x.kind||'',semester:x.semester||'',date:x.date||'',team:x.team||'',role:x.role||'',summary:x.summary||'',grade:x.showGrade?x.grade||'':'',feedback:x.showGrade?x.feedback||'':'',url:x.url||'',cover:fm(x.cover),files:x.showFiles?(x.files||[]).map(fm):[],career:(S.careers.find(c=>c.id===x.careerId)||{}).title||'',cid:x.careerId||''}));
  /* 포트폴리오 프로젝트: 관리 사이트에서 정한 순서 · 카드 크기 · 로고 비침 */
  out.projects=(S.settings.pfProjects||[]).map(x=>{const [t,id]=String(x.ref||'').split(':');const ok=t==='c'?out.careers.some(c=>c.id===id):t==='s'?out.school.some(c=>c.id===id):false;return ok?{t,id,size:+x.size||2,w:+x.w||0,h:+x.h||0,fx:x.fx!=null?+x.fx:null,fy:x.fy!=null?+x.fy:null,fw:x.fw!=null?+x.fw:null,fh:+x.fh||0,z:+x.z||0,bo:x.bo!=null?+x.bo:null,logo:x.logo!==false,dark:x.dark!=null?!!x.dark:(+x.size||2)===3}:null}).filter(Boolean);
  {const dv=S.settings.devlog;out.devlog=String(dv===undefined||(S.settings.devlogV||0)<window.DEVLOG_V?window.DEVLOG0:(dv||'')).trim();out.devLabel=S.settings.devLabel||'이 사이트, 왜 만들었을까?';out.devlogV=Math.max(S.settings.devlogV||0,window.DEVLOG_V||0)}/* 예전 기본 글 그대로면 새 글로 *//* 관리 사이트를 안 열어도 기본 내용으로 보임 */
  out.docs=S.docs.filter(d=>d.public&&d.file).map(d=>({name:d.name,kind:d.kind,version:d.version||'',date:d.date||'',file:fm(d.file)}));
  out.refs=S.refs.filter(r=>r.public).map(r=>({title:r.title||'',url:r.url||'',formats:r.formats||[],hook:r.hook||'',style:r.style||'',takeaway:r.takeaway||'',images:(r.images||[]).map(fm)}));
  out.ideas=S.ideas.filter(i=>i.public).map(i=>({title:i.title||i.text,text:i.title?i.text:'',formats:i.formats||[],hook:i.hook||'',outline:i.outline||[],status:i.status||''}));
  out.events=S.events.filter(e=>e.public&&e.date>=today()).sort((a,b)=>a.date<b.date?-1:1).slice(0,20).map(e=>({title:e.title,date:e.date,tag:e.tag}));
  out.layout=S.settings.layout;const mu=S.settings.music||{};out.music={on:mu.portfolio!==false,vol:mu.vol!=null?mu.vol:.6,file:mu.file?fm(mu.file):'',title:mu.title||''};
  out.names={award:L('수상'),excellent:L('우수활동자'),appoint:L('발탁·임명')};
  out.stats={careers:out.careers.length,awards:S.careers.filter(c=>(c.honors||[]).some(h=>h.kind===L('수상'))).length,excellent:S.careers.filter(c=>(c.honors||[]).some(h=>h.kind===L('우수활동자'))).length,collabs:out.collabs.length,certs:out.certs.length};
  return out;
}

/* ---------- 초기 데이터 (엑셀 v4 기준, 새 분류로 정리) ---------- */
function seed(){
  const H=(k,l)=>({kind:k,label:l});
  const C=(title,start,end,type,scope,fields,honors,role,extra={})=>Object.assign({id:uid(),title,org:'',start,end,type,scope,fields,honors,role,notes:[],files:[],public:true,pf:null},extra);
  const careers=[
    C('뷰티·라이프스타일 인스타그램 크리에이터 (@olhyiioh / 이현저현)','2026','now','크리에이터','개인',['콘텐츠 제작','홍보/마케팅'],[H('기록 달성','협찬 11건+ · 유가협업 1건')],'숏폼 릴스 및 브랜드 협찬 콘텐츠 기획·제작, 협찬 제안 60여 건 중 실제 협업 11건 이상, 유가협업 1건 진행, 브랜드 2차 재요청 3회 이상',{featured:true}),
    C('교내 경진대회 공식 행사 MC','2026-11','','교내활동','교내',['진행/스피치'],[H('발탁·임명','공식 MC 발탁')],'교내 경진대회 공식 사회자(MC) 발탁 및 무대 진행 총괄'),
    C("건국대학교 글로컬캠퍼스 학생홍보대사 '건우건희' 27기 콘텐츠 팀장",'2025','2026-11','교내활동','교내',['홍보/마케팅','콘텐츠 제작','진행/스피치'],[H('발탁·임명','27기 콘텐츠 팀장')],'공식 인스타그램 운영 총괄, 월 5건 이상 카드뉴스 제작, 자체 디자인 템플릿 개발, 공식 릴스 기획·출연·편집, VIP 귀빈 의전 및 캠퍼스 투어 PT',{featured:true}),
    C("닥터오라클 '큐어소나(Curesona)' 서포터즈",'2026-08-28','2026-10-26','대외활동','교외',['홍보/마케팅','콘텐츠 제작'],[H('우수활동자','우수 활동자 선정')],'스킨케어 콘텐츠 기획 및 숏폼 릴스 제작, 최종 우수 활동자 선정'),
    C("디지털 저널리즘 웹 서비스 '신방뿡빵' 기획·구축",'2026-09','','교내활동','교내',['기획','미디어/취재'],[],'대학생 데일리 뉴스를 시사 키워드로 변환하는 인터랙티브 웹사이트 기획·제작 및 발표, HTML/CSS/JS와 GitHub Pages로 프로토타입 구축'),
    C("토스(Toss) 창업자 '멈블(Mumble)' 앰버서더 및 마케팅 공모전",'2026-07','2026-09','대외활동','교외',['홍보/마케팅','콘텐츠 제작','기획'],[H('우수활동자','우수 활동자 선정'),H('기록 달성','홍보 릴스 10만 뷰')],'직접 기획·촬영·편집한 홍보 릴스 조회수 10만 회 달성, IMC 마케팅 캠페인 기획서 제출, 최종 우수 활동자 선정',{featured:true}),
    C("현대약품 화장품 브랜드 '랩클(Labcle)' 서포터즈 '랩메이트 2기'",'2026-07','2026-08','대외활동','교외',['홍보/마케팅','콘텐츠 제작'],[H('우수활동자','우수 활동자 선정 · 상금 10만 원')],'뷰티 콘텐츠 기획·제작, 최종 우수 활동자 선정 및 상금 10만 원 수상'),
    C("인터랙티브 플로어 게임장 '점핑배틀' 스태프 & 편의점 근무",'2026-06','2026-09','인턴/실무','교외',[],[],'고객 응대, 외국인 방문객 대상 영어 커뮤니케이션 실무'),
    C("건국대 신문방송학과 학술 소모임 '광고연구회'",'2025','2026','교내활동','교내',['홍보/마케팅','기획','진행/스피치'],[],'실존 브랜드 대상 마케팅 역기획서 작성, IMC 전략 수립, 교수진 대상 경쟁 PT 발표'),
    C("교내 성신의 토론대회",'2025','','공모전','교내',['진행/스피치'],[H('수상','대상')],'미디어 환경 및 규제 관련 논리 분석, 스피치 역량 입증'),
    C('포항시 남구청소년운영위원회 위원','2025','','대외활동','교외',['정책/사회참여'],[H('발탁·임명','위촉 위원')],'청소년 수련시설 운영 모니터링, 프로그램 자문 참여'),
    C('경상북도 청소년 자원봉사대회 개인부문','2024','','공모전','교외',['기획','정책/사회참여'],[H('수상','대상 (여성가족부장관상)')],'미디어·홍보 진로 목표와 봉사 경험을 논리적으로 연결한 자기 PR 기획'),
    C('경상북도 청소년 정책제안대회','2024','','공모전','교외',['기획','정책/사회참여'],[H('수상','대상 · 청소년이 뽑은 정책 1위')],"청소년 욕구조사 데이터 분석을 바탕으로 '타 지역 문화교류 프로그램' 및 세부 예산안 제안"),
    C('제5회 포항시 청소년 정책제안대회','2024','','공모전','교외',['기획','정책/사회참여'],[H('수상','최우수상')],'지역 청소년 정책 아이디어 기획 및 발표'),
    C('청소년 노래방 메인 MC','2024-05','','대외활동','교외',['진행/스피치'],[H('발탁·임명','메인 MC')],'오프라인 행사 메인 사회 진행, 현장 호응 리드'),
    C("포항시 청소년기획단 '흥청망청' 회장",'2023','2024','대외활동','교외',['기획','콘텐츠 제작','정책/사회참여'],[H('발탁·임명','회장 연임'),H('기록 달성','사업 예산 500% 증액')],'타깃 니즈 분석 기반 로컬 축제 총괄 디렉팅, 사업 예산 100만 원에서 500만 원으로 증액 및 이듬해 정식 사업 반영, 포스터 디자인 및 포항시 홍보 M/V 2편 기획·제작',{featured:true}),
    C('경상북도 청소년 정책제안대회','2023-09-02','','공모전','교외',['기획','정책/사회참여'],[H('수상','우수상')],'도 단위 청소년 정책 기획 및 제안 발표'),
    C('포항시 청소년 댄스엔가요제 메인 MC','2023-08','','대외활동','교외',['진행/스피치'],[H('발탁·임명','메인 MC')],'대규모 청소년 축제 무대 메인 진행'),
    C('포항시 제4회 청소년 정책제안대회 (개인)','2023-08-01','','공모전','교외',['기획','정책/사회참여'],[H('수상','최우수상')],'개인 부문 정책 아이디어 기획 및 발표'),
    C('경상북도 청소년어울림마당 모니터링단','2023-05-29','','대외활동','교외',['정책/사회참여'],[],'지역 청소년 문화행사 운영 모니터링 및 개선안 피드백'),
    C('EBS 장학퀴즈 출연','2023-05','','기타','교외',['미디어/취재'],[],'방송 퀴즈 프로그램 본선 출연'),
    C('청소년 하와이 국외역사체험','2023','','기타','교외',[],[],'해외 독립운동 사적지 탐방 및 역사·문화 교류 프로그램 수료'),
    C('제4회 청소년사회참여활동 및 정책제안발표대회','2022-11-02','','공모전','교외',['정책/사회참여','진행/스피치'],[H('수상','우수상')],'사회참여 활동 사례 및 정책 제안 발표'),
    C('제3회 청소년 정책제안 공모전','2022-08-13','','공모전','교외',['기획','정책/사회참여'],[H('수상','우수상')],'청소년 정책 아이디어 기획 및 제안'),
    C('KTV 국민기자단','2020-03','','대외활동','교외',['미디어/취재'],[],'국가 정책 방송 현장 취재 및 미디어 리포팅'),
    C('제16기 포항시 청소년참여위원회 위원','2020-03','','대외활동','교외',['정책/사회참여'],[H('발탁·임명','위촉 위원')],'지자체 청소년 정책 자문 및 참여기구 위원 활동'),
    C('KTV 국민기자단','2019-12','','대외활동','교외',['미디어/취재','콘텐츠 제작'],[],'국가 정책 방송 현장 취재 및 미디어 콘텐츠 제작'),
    C('2019 아동인권당사자모니터링단','2019-07-30','','대외활동','교외',['정책/사회참여'],[],'아동·청소년 인권 실태 조사 및 모니터링'),
    C('제15기 포항시 청소년참여위원회 위원','2019-05-18','','대외활동','교외',['정책/사회참여'],[H('발탁·임명','위촉 위원')],'지자체 청소년 정책 발굴 및 제안 활동'),
    C('법제처 어린이법제관','2019-02-18','','대외활동','교외',['정책/사회참여','기획'],[H('수상','최우수상')],'청소년 시각에서의 법령·제도 개선안 및 모의 법안 제작 발표, 수료'),
    C('제2회 포항시 어린이기자단','2018-03-23','','대외활동','교외',['미디어/취재'],[],'지역 소식 취재, 인터뷰 및 기사 작성'),
    C('제1회 포항시 어린이기자단','2017-03-20','','대외활동','교외',['미디어/취재'],[],'초등학교 시절부터 시작된 현장 취재 및 기사 작성')
  ];
  const PF=[
    ['뷰티·라이프스타일 숏폼 채널 직접 운영',['협찬 제안 60여 건 중 11건 이상 협업 성사','유가협업 1건, 브랜드 재요청 3회 이상']],
    ['교내 경진대회 공식 사회자 발탁',['무대 진행 총괄']],
    ['학생홍보대사 27기 콘텐츠 팀장',['공식 인스타그램 운영 총괄, 월 5건 이상 카드뉴스 제작','자체 디자인 템플릿 개발, 공식 릴스 기획·출연·편집','VIP 의전 및 캠퍼스 투어 PT']],
    ['스킨케어 숏폼 기획·제작으로 우수 활동자 선정',[]],
    ['뉴스를 시사 키워드로 바꾸는 인터랙티브 웹 서비스 기획·구축',['HTML/CSS/JS 프로토타입, GitHub Pages 배포','기획부터 발표까지 전 과정 수행']],
    ['직접 기획·촬영·편집한 홍보 릴스 조회수 10만 회',['IMC 마케팅 캠페인 기획서 제출','우수 활동자 선정']],
    ['뷰티 콘텐츠 기획·제작으로 우수 활동자 선정',['상금 10만 원 수상']],
    ['고객 응대 및 외국인 방문객 영어 커뮤니케이션',[]],
    ['실존 브랜드 마케팅 역기획 및 IMC 전략 수립',['교수진 대상 경쟁 PT 발표']],
    ['미디어 규제 논제로 교내 토론대회 대상',['논리 분석과 스피치 역량 입증']],
    ['청소년 수련시설 운영 모니터링 및 프로그램 자문',[]],
    ['자원봉사대회 개인부문 대상 (여성가족부장관상)',['진로 목표와 봉사 경험을 연결한 자기 PR 기획']],
    ['도 단위 정책제안대회 대상 · 청소년이 뽑은 정책 1위',['청소년 욕구조사 데이터 분석','타 지역 문화교류 프로그램 및 세부 예산안 제안']],
    ['지역 청소년 정책 아이디어로 최우수상',[]],
    ['오프라인 행사 메인 사회 진행',[]],
    ['청소년기획단 회장 연임, 로컬 축제 총괄 디렉팅',['사업 예산 100만 원 → 500만 원 증액, 이듬해 정식 사업 반영','포스터 디자인 및 포항시 홍보 M/V 2편 기획·제작']],
    ['도 단위 청소년 정책 제안 발표 우수상',[]],
    ['대규모 청소년 축제 메인 MC',[]],
    ['개인 부문 정책 아이디어 최우수상',[]],
    ['지역 청소년 문화행사 모니터링 및 개선안 제시',[]],
    ['EBS 장학퀴즈 본선 출연',[]],
    ['해외 독립운동 사적지 탐방 프로그램 수료',[]],
    ['사회참여 활동 사례 및 정책 제안 발표 우수상',[]],
    ['청소년 정책 아이디어 공모전 우수상',[]],
    ['국가 정책 현장 취재 및 미디어 리포팅',[]],
    ['지자체 청소년 정책 자문 위원',[]],
    ['국가 정책 현장 취재 및 콘텐츠 제작',[]],
    ['아동·청소년 인권 실태 조사 및 모니터링',[]],
    ['지자체 청소년 정책 발굴 및 제안',[]],
    ['모의 법안 제작 발표로 법제처 최우수상',['청소년 시각의 법령·제도 개선안 제시']],
    ['지역 소식 취재, 인터뷰, 기사 작성',[]],
    ['초등학생 때 시작한 현장 취재와 기사 작성',[]]
  ];
  careers.forEach((c,i)=>{if(PF[i])c.pf={headline:PF[i][0],bullets:PF[i][1],auto:true}});
  const B=(brand,category,item,note,extra={})=>Object.assign({id:uid(),brand,category,item,status:'완료',paid:false,date:'',deadline:'',note,workIds:[],public:true},extra);
  const collabs=[
    B('현대약품 랩클 (Labcle)','스킨케어',"서포터즈 '랩메이트 2기' 릴스·피드 콘텐츠",'우수 활동자 선정',{date:'2026-07'}),
    B('닥터오라클 큐어소나 (Curesona)','스킨케어','서포터즈 스킨케어 릴스','우수 활동자 선정',{date:'2026-08'}),
    B('토스 멈블 (Toss Mumble)','앱/라이프스타일','앰버서더 홍보 릴스 기획·촬영·편집','우수 활동자 · 10만 뷰',{date:'2026-07'}),
    B('아비브 (Abib)','스킨케어','어성초 테카 캡슐 세럼, 글루타치온좀 톤업 선크림','협찬'),
    B('오아드 (Oiad)','색조/립','립티크 등 립 메이크업 숏폼','협찬'),
    B('넘버즈인 (Numbuzin)','스킨케어','3번 세럼·로션·버블팩·패드 기획세트','협찬'),
    B("에이지투웨니스 (AGE20'S)",'베이스 메이크업','팩트 및 프렙 에센스 커버력·제형 릴스','협찬'),
    B('톤28 (TOUN28)','스킨케어','블루 펩타이드 시카 세럼·크림 숏폼','협찬'),
    B('스킴 (Schim)','프래그런스/라이프','키링 향수 & 패브릭 퍼퓸 올리브영 픽','협찬'),
    B('수페 (Supe)','스킨케어','스킨케어 제품 협찬 콘텐츠','협찬'),
    B('디퍼 (Differ)','스킨케어','스킨케어 제품 협찬 콘텐츠','협찬'),
    B('더툴랩 (THE TOOL LAB)','뷰티툴','메이크업 브러시·퍼프 툴 콘텐츠','협찬'),
    B('이즈앤트리 (Isntree)','스킨케어','스킨케어 라인 협찬 콘텐츠','협찬'),
    B('믹순 (mixsoon)','스킨케어','에센스·스킨케어 협찬 콘텐츠','협찬'),
    B('코스노리 (COSNORI)','아이·스킨케어','아이·스킨케어 제품 협찬 콘텐츠','협찬'),
    B('VT코스메틱 (VT Cosmetics)','스킨케어','시카·리들샷 등 스킨케어 협찬 콘텐츠','협찬'),
    B('에이프릴스킨 (APRILSKIN)','스킨케어/메이크업','뷰티 제품 협찬 콘텐츠','협찬'),
    B('헤트라스 (hetras)','프래그런스/바디','향수·디퓨저·바디케어 라이프스타일 콘텐츠','협찬'),
    B('쉬움 (Shium)','스킨케어','스킨케어 제품 협찬 콘텐츠','협찬'),
    B('유가협업 (원고료 지급 건)','브랜드 캠페인','브랜드 가이드 기반 원고료 유가 콘텐츠','유가협업 1건 완료',{paid:true,public:false})
  ];
  return {careers,collabs};
}

window.Store={getRaw:get,pfProj,setPfProj,isAward,tplStats,SCHOOL_KINDS,CERT_KINDS,CERT_ST,METRICS,KIND_METRICS,metricsFor,mainLabel,S,COLS,SCOPES,SCORES,DOC_KINDS,IDEA_ST,APP_STAGES,LISTS,L,renameItem,addItem,removeItem,moveItem,countUse,isDone,applyLists,TYPES,HONORS,FIELDS,FORMATS,WORK_KINDS,PLATFORMS,EVENT_TAGS,APP_CATS,COLLAB_ST,DEFAULT_TEMPLATES,
  uid,esc,pad,ymd,today,careerOrder,parseD,addDays,diffDays,fmtN,fmtD,fmtPeriod,yearOf,isOngoing,parsePeriod,classify,tagEvent,planStages,
  platLatest,platsOf,load,save,saveNow,onChange,put,get,keys,unb64,putFile,shrink,getFile,fileURL,delFile,exportAll,importAll,resetAll,b64,ai,aiReady,claudeSample,
  photoURL,coverURL,DEF_PHOTO,DEF_COVER,latest,engagement,totals,formatStats,badges,embedOf,linkThumb,buildPortfolio,pfSummaryFallback,get persistent(){return persistent}};
})();
