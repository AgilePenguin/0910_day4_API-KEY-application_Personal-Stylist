## AI Personal Stylist : Today's Look — Tech Specification

### Overview
브라우저 단일 페이지 앱(SPA, vanilla HTML/CSS/JS). 사용자가 입력한 도시·무드·목적지와 OpenWeather 날씨를 결합해 Google Custom Search로 데일리룩 이미지를 추천하고, 3×2 그리드로 표시합니다.

### Key Features
- 입력 폼: `City`, `Mood`, `Occasion` + 해시태그 퀵 선택
- 날씨 패널: 온도, 강수량, 습도, 바람 4개 지표 균일 카드
- 데일리룩 섹션: 6개 이미지 인스타 그리드(3×2), 데모용 더보기 버튼
- 로딩/에러 UX: 스켈레톤(라이트 테마), 에러 메시지
- 반응형: 데스크톱 3×2 → 태블릿 2열 → 모바일 1열

### Stack
- UI: `index.html`, `style.css` (화이트 톤, Rose Quartz/Serenity 포인트)
- Logic: `script.js` (ES2015+), Fetch API
- 외부 API: OpenWeatherMap(현재 날씨), Google Custom Search(이미지)

### Project Structure
```
Day4_MyPersonalStylist/
  index.html      # UI 마크업(폼, 날씨, 데일리룩, template)
  style.css       # 라이트 파스텔 테마, 그리드/카드/버튼/스켈레톤
  script.js       # 데이터 페치, 렌더링, 상호작용, 오류 처리
```

### Data Flow
1) 사용자가 폼 제출 → 입력값 수집(`city`, `mood`, `occasion`)
2) OpenWeatherMap `weather` 호출 → 온도/강수량/습도/바람 렌더
3) 날씨요약(설명+기온)과 입력값을 조합해 검색어 생성
4) Google Custom Search `image` 검색 → 6개 `{url, caption}`으로 정규화 → 그리드 렌더

### APIs
- OpenWeatherMap Current Weather
  - Endpoint: `https://api.openweathermap.org/data/2.5/weather`
  - Params: `q`, `appid`, `units=metric`, `lang=kr`
  - 사용 필드: `main.temp`, `main.humidity`, `wind.speed`, `rain['1h'|'3h']`, `weather[0].description`, `sys.country`

- Google Custom Search (Programmable Search Engine)
  - Endpoint: `https://www.googleapis.com/customsearch/v1`
  - Params: `key`, `cx`, `q`, `searchType=image`, `num=6`, `safe=active`
  - 사용 필드: `items[].link`(이미지 URL), `items[].title`(캡션)

### Environment Variables / Keys
`script.js` 상단 상수에 키를 설정합니다.
- `OPENWEATHER_API_KEY`: OpenWeatherMap API Key
- `GOOGLE_API_KEY`: Google API Key (Custom Search용)
- `SEARCH_ENGINE_ID`: Programmable Search Engine ID (cx)

개발 중 브라우저에서 노출될 수 있으니, 실제 서비스에서는 프록시/서버 사이드 보호가 권장됩니다.

### Query Building (검색어 조합 규칙)
- 예시: `Seoul 패션 맑음, 23°C 스타일 캐주얼 느낌 데이트 코디`
- 소스: 도시, `weather.weather[0].description`, `main.temp`, `mood`, `occasion`

### UI/UX Notes
- 라이트 테마(화이트 베이스) + Rose Quartz(`#F7CAC9`), Serenity(`#92A8D1`)
- 입력 필드 균일 높이, 상단 정렬, 포커스 링 파스텔 블루
- 날씨 4카드 동일 사이즈, 중앙 정렬, 아이콘 없이 텍스트 정보
- 데일리룩 헤더: 제목 + 데모용 `더보기` 버튼

### Error & Loading
- 로딩 시: 날씨 텍스트, 이미지 스켈레톤(라이트 쉐이더)
- 에러 시: 날씨/룩 각각 `muted` 문구로 표시; 콘솔 로깅

### Accessibility
- `aria-labelledby`, `role=list/listitem`, 폼 레이블 바인딩
- 색 대비는 파스텔 톤 유지하면서 텍스트 대비 확보(어두운 본문색)

### Performance
- 이미지 `loading=lazy`
- 결과 6장, 그리드 렌더 최소화

### Setup & Run
1) 키 발급: OpenWeatherMap, Google Cloud(API Key) + Programmable Search Engine 생성
2) `script.js` 상단 상수 값 교체
3) 로컬에서 `index.html`을 브라우저로 열기(정적 호스팅도 가능)

### Creating a Google Programmable Search Engine (이미지 전용 권장)
1) Programmable Search Engine 생성 → `Image search` 옵션 활성화
2) 검색 범위: 웹 전체 또는 특정 사이트(원하면 패션 도메인 화이트리스트)
3) `cx`(Search Engine ID) 복사 → `SEARCH_ENGINE_ID`에 설정
4) Google Cloud Console에서 Custom Search API 활성화 → `GOOGLE_API_KEY` 사용

### Security Considerations
- 클라이언트 노출 키는 레이트 리밋/쿼터 소진 및 도용 위험이 있습니다.
- 운영 환경에서는 백엔드 프록시로 키 보호 및 요청 검증을 권장합니다.

### Limitations
- Google 이미지 검색 결과 품질/저작권은 검색 소스에 의존
- 서버가 없어 키 노출 및 쿼터 관리 한계

### Extension Ideas
- 백엔드 프록시 추가(키 보호, 캐싱)
- 이미지 소스 필터링(라이선스, 해상도, 컬러, 의류 키워드)
- 더보기 페이지네이션, 무한스크롤
- 즐겨찾기/공유(클립보드, SNS)
- 한국어 웹폰트 적용(Pretendard/Noto Sans KR) 및 테마 토글

### License
학습·데모 목적. 이미지 저작권은 각 원저작자/사이트에 귀속됩니다.


