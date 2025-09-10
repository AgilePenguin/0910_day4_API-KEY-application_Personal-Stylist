// Configuration (replace with your keys)
const OPENWEATHER_API_KEY = '511af606058568b64e75f8f7ea89eaac';
const GEMINI_API_KEY = 'AIzaSyBPe4N34iYiP99V9u0TnuDJsCW9HBk8eVo';
const GOOGLE_API_KEY = 'AIzaSyDwDKMZJaWWQQscfrf9JOwX_7L35mPq7Pg';
const SEARCH_ENGINE_ID = 'c7b1ff3ee7f1b45d4';

// Elements
const form = document.getElementById('stylistForm');
const cityInput = document.getElementById('cityInput');
const moodInput = document.getElementById('moodInput');
const occasionInput = document.getElementById('occasionInput');
const submitBtn = document.getElementById('submitBtn');
const weatherContent = document.getElementById('weatherContent');
const looksGrid = document.getElementById('looksGrid');
const looksHint = document.getElementById('looksHint');

// Helpers
function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  submitBtn.textContent = isLoading ? '생성 중...' : '스타일 추천 받기';
}

function renderWeatherLoading() {
  weatherContent.innerHTML = '<p class="muted">날씨를 불러오는 중...</p>';
}
function renderLooksLoading() {
  looksGrid.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const skeleton = document.createElement('div');
    skeleton.className = 'look-card';
    skeleton.innerHTML = '<div class="img-wrap" style="background: linear-gradient(90deg,#f2f4f8,#e9eef9,#f2f4f8); background-size: 200% 100%; animation: shimmer 1.2s infinite; "></div><div class="look-meta"><p class="caption muted">Loading...</p></div>';
    looksGrid.appendChild(skeleton);
  }
}

function renderWeatherError(message) {
  weatherContent.innerHTML = `<p class="muted">${message}</p>`;
}
function renderLooksError(message) {
  looksGrid.innerHTML = `<p class="muted">${message}</p>`;
}

function renderWeather(data) {
  const { name, sys, weather, main, wind, rain } = data;
  const desc = weather?.[0]?.description || '';
  const temp = Math.round(main?.temp ?? 0);
  const precipitation = typeof (rain?.['1h']) === 'number' ? rain['1h'] : (typeof (rain?.['3h']) === 'number' ? rain['3h'] : 0);
  const humidity = Math.round(main?.humidity ?? 0);
  const windSpeed = Math.round((wind?.speed ?? 0) * 10) / 10;

  weatherContent.innerHTML = `
    <div class="weather-grid">
      <div class="weather-item">
        <div class="value">${temp}°C</div>
        <div class="muted">${desc}</div>
      </div>
      <div class="weather-item">
        <div class="value">${precipitation} mm</div>
        <div class="muted">강수량</div>
      </div>
      <div class="weather-item">
        <div class="value">${humidity}%</div>
        <div class="muted">습도</div>
      </div>
      <div class="weather-item">
        <div class="value">${windSpeed} m/s</div>
        <div class="muted">바람</div>
      </div>
    </div>
    <div class="muted">위치: ${name ?? ''} ${sys?.country ?? ''}</div>
  `;
}

async function fetchWeatherByCity(city) {
  const endpoint = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=kr`;
  const res = await fetch(endpoint);
  if (!res.ok) {
    throw new Error('날씨 정보를 불러오지 못했습니다. 도시 이름을 확인하세요.');
  }
  return res.json();
}

// Google Custom Search for fashion images based on weather + mood + occasion
async function fetchLooksFromGoogleSearch({ city, mood, occasion, weatherSummary }) {
  const queryParts = [];
  if (city) queryParts.push(`${city} 패션`);
  if (weatherSummary) queryParts.push(`${weatherSummary} 스타일`);
  if (mood) queryParts.push(`${mood} 느낌`);
  if (occasion) queryParts.push(`${occasion} 코디`);
  // Example: "Seoul 패션 23°C 맑음 스타일 캐주얼 느낌 데이트 코디"
  const q = queryParts.join(' ');

  const url = new URL('https://www.googleapis.com/customsearch/v1');
  url.searchParams.set('key', GOOGLE_API_KEY);
  url.searchParams.set('cx', SEARCH_ENGINE_ID);
  url.searchParams.set('q', q);
  url.searchParams.set('searchType', 'image');
  url.searchParams.set('num', '6');
  url.searchParams.set('safe', 'active');

  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error('이미지 검색에 실패했습니다. API 키 또는 검색 엔진 ID를 확인하세요.');
  }
  const json = await res.json();
  const items = Array.isArray(json.items) ? json.items : [];
  const images = items.slice(0, 6).map((it) => ({
    url: it.link,
    caption: it.title || ''
  }));
  return images;
}

function renderLooks(looks) {
  looksGrid.innerHTML = '';
  const tpl = document.getElementById('lookCardTemplate');
  looks.forEach(item => {
    const node = tpl.content.cloneNode(true);
    const img = node.querySelector('img');
    const caption = node.querySelector('.caption');
    img.src = item.url;
    caption.textContent = item.caption || '';
    looksGrid.appendChild(node);
  });
}

// Interactions
document.addEventListener('click', (e) => {
  const t = e.target;
  if (t && t.classList && t.classList.contains('hashtag')) {
    const tag = String(t.textContent || '').replace('#', '').trim();
    const current = moodInput.value.trim();
    moodInput.value = current ? `${current} ${tag}` : tag;
    moodInput.focus();
  }
});

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  const mood = moodInput.value.trim();
  const occasion = occasionInput.value.trim();
  if (!city) {
    cityInput.focus();
    return;
  }

  setLoading(true);
  renderWeatherLoading();
  renderLooksLoading();
  looksHint.textContent = '스타일을 생성하는 중... 잠시만 기다려주세요.';

  try {
    // --- 날씨 API 호출 (이미 성공!) ---
    const weather = await fetchWeatherByCity(city);
    renderWeather(weather);

    // --- Google 검색 API 호출 준비 ---
    const temp = Math.round(weather?.main?.temp ?? 0);
    const weatherDesc = weather?.weather?.[0]?.description || '';
    
    // ✨ 1. 검색어가 잘 만들어지는지 확인 ✨
    const searchQuery = `${mood} ${occasion} fashion street style`;
    console.log('✅ 1. Google 검색어:', searchQuery);

    // ✨ 2. Google 검색 API 호출 및 원본 데이터 확인 ✨
    const looks = await fetchLooksFromGoogleSearch({ searchQuery });
    console.log('✅ 4. 최종 렌더링할 데이터:', looks);

    // --- 결과 렌더링 ---
    renderLooks(looks);
    looksHint.textContent = 'AI가 제안한 스타일입니다.';

  } catch (err) {
    console.error('🔴 최종 오류:', err); // 에러가 있다면 여기서 잡힙니다.
    renderWeatherError('날씨 로딩 또는 스타일 생성 중 오류가 발생했습니다.');
    renderLooksError('생성 실패. 입력을 확인하거나 잠시 후 다시 시도하세요.');
    looksHint.textContent = '오류가 발생했습니다.';
  } finally {
    setLoading(false);
  }
});

// fetchLooksFromGoogleSearch 함수도 아래처럼 수정해주세요.
async function fetchLooksFromGoogleSearch({ searchQuery }) {
    const endpoint = `https://www.googleapis.com/customsearch/v1?key=${GOOGLE_API_KEY}&cx=${SEARCH_ENGINE_ID}&q=${encodeURIComponent(searchQuery)}&searchType=image&num=6`;
    
    const response = await fetch(endpoint);
    console.log('✅ 2. Google로부터 받은 원본 응답:', response);

    if (!response.ok) {
        throw new Error('Google Custom Search API 요청에 실패했습니다.');
    }
    
    const data = await response.json();
    console.log('✅ 3. Google로부터 받은 파싱된 데이터:', data);

    // "items" 키가 없거나 비어있는 경우 빈 배열 반환
    if (!data.items || data.items.length === 0) {
        return [];
    }

    // 결과에서 이미지 URL과 제목을 추출
    return data.items.map(item => ({
        url: item.link,
        caption: item.title
    }));
}

// Basic shimmer animation (light theme)
const style = document.createElement('style');
style.textContent = `
@keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
`;
document.head.appendChild(style);


