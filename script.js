const $ = id => document.getElementById(id);
const pages = document.querySelectorAll(".page");

function showPage(id) {
  pages.forEach(page =>
    page.classList.toggle("active", page.id === id)
  );

  document.body.classList.toggle(
  "theme-active",
  Boolean(document.body.dataset.travelTheme)
);

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-home]").forEach(el =>
  el.addEventListener("click", () => showPage("homePage"))
);
$("logoButton").onclick = () => showPage("homePage");
$("navHome").onclick = () => showPage("homePage");
$("navSaved").onclick = () => renderSaved();
$("homeSavedButton").onclick = () => renderSaved();
$("navStyle").onclick = startQuiz;
$("styleTestButton").onclick = startQuiz;
$("startButton").onclick = () => showPage("planPage");

let trip = { destination: "", startDate: "", endDate: "", days: 0, nights: 0 };
let itineraryData = [];
let extraCosts = [];
let currentStyle = null;

function updateDestinationNotice() {
  const notice = $("packageNotice");
  if (!notice) return;
  const destination = $("destination").value.toLowerCase();
  const isMongolia = destination.includes("몽골") || destination.includes("mongolia");
  notice.classList.toggle("hidden", !isMongolia);
}
$("destination").addEventListener("input", updateDestinationNotice);

function getTripInfo() {
  const destination = $("destination").value.trim();
  const startDate = $("startDate").value;
  const endDate = $("endDate").value;

  if (!destination || !startDate || !endDate) {
    alert("여행지와 출발일, 도착일을 모두 입력해 주세요.");
    return false;
  }

  const start = new Date(startDate + "T00:00:00");
  const end = new Date(endDate + "T00:00:00");
  const nights = Math.round((end - start) / 86400000);

  if (nights < 1) {
    alert("도착일은 출발일보다 뒤여야 해요.");
    return false;
  }

  trip = { destination, startDate, endDate, days: nights + 1, nights };
  return true;
}

$("nextButton").onclick = () => {
  if (!getTripInfo()) return;
  itineraryData = Array.from({ length: trip.days }, () => []);
  $("tripSummary").textContent =
    `${trip.destination} · ${trip.startDate} ~ ${trip.endDate} · ${trip.days}일 ${trip.nights}박`;
  renderItinerary();
  renderRecommendDays();
  showPage("itineraryPage");
};

function renderItinerary() {
  const container = $("itinerary");
  container.innerHTML = "";

  itineraryData.forEach((items, dayIndex) => {
    const day = document.createElement("div");
    day.className = "day-card";
    const heading = document.createElement("div");
    heading.className = "day-title";
    heading.textContent = `DAY ${dayIndex + 1}`;
    day.append(heading);

    items.forEach((item, itemIndex) => {
      const row = document.createElement("div");
      row.className = "schedule-row";

      const time = document.createElement("input");
      time.type = "time";
      time.value = item.time || "10:00";

      const place = document.createElement("input");
      place.placeholder = "장소 또는 활동";
      place.value = item.place || "";

      const remove = document.createElement("button");
      remove.textContent = "삭제";
      remove.onclick = () => {
        itineraryData[dayIndex].splice(itemIndex, 1);
        renderItinerary();
      };

      time.onchange = () => item.time = time.value;
      place.onchange = () => item.place = place.value;
      row.append(time, place, remove);

      if (item.duration || item.travel) {
        const detail = document.createElement("small");
        detail.className = "schedule-detail";
        detail.textContent = `${item.duration || ""}${item.travel ? ` · 다음 장소까지 ${item.travel}` : ""}`;
        row.append(detail);
      }

      day.append(row);
    });

    const add = document.createElement("button");
    add.className = "add-schedule";
    add.textContent = "＋ 일정 추가";
    add.onclick = () => {
      itineraryData[dayIndex].push({ time: "10:00", place: "" });
      renderItinerary();
    };

    day.append(add);
    container.append(day);
  });
}

$("manualModeButton").onclick = () => {
  $("manualMode").classList.remove("hidden");
  $("recommendMode").classList.add("hidden");
  $("manualModeButton").classList.add("active");
  $("recommendModeButton").classList.remove("active");
};

$("recommendModeButton").onclick = () => {
  $("manualMode").classList.add("hidden");
  $("recommendMode").classList.remove("hidden");
  $("manualModeButton").classList.remove("active");
  $("recommendModeButton").classList.add("active");
};

function renderRecommendDays() {
  $("recommendDays").innerHTML = "";
  for (let i = 0; i < trip.days; i++) {
    const label = document.createElement("label");
    label.innerHTML = `<input type="checkbox" value="${i}" checked> DAY ${i + 1}`;
    $("recommendDays").append(label);
  }
}

// 도시별 추천 일정 데이터.
// 이동시간은 일반적인 경로를 가정한 대략적인 참고값이며 실시간 길찾기가 아닙니다.
const recommendationTemplates = {
  paris: [
    [["09:00","에펠탑","관람 및 전망대","약 1시간 30분","시작"],["11:00","뤼 클레르","시장 거리 산책 및 간단한 식사","약 1시간","도보 약 15분"],["13:00","앵발리드","돔 성당과 군사박물관 관람","약 1시간 30분","도보 약 15분"],["15:00","오르세 미술관","인상파 작품 관람","약 2시간","도보 약 20분"],["18:00","생제르맹데프레","카페와 저녁 식사","약 1시간 30분","도보/대중교통 약 15분"]],
    [["09:30","루브르 박물관","대표 소장품 중심 관람","약 2시간 30분","시작"],["12:30","팔레 루아얄","정원 산책","약 40분","도보 약 10분"],["13:30","팔레 루아얄 주변 비스트로","점심 식사","약 1시간","도보 약 5분"],["15:00","튈르리 정원","정원 산책","약 45분","도보 약 10분"],["16:00","콩코르드 광장","광장과 샹젤리제 초입","약 30분","도보 약 10분"]],
    [["09:30","사크레쾨르 대성당","성당과 전망 감상","약 1시간","시작"],["11:00","몽마르트르 언덕 골목","화가의 광장과 골목 산책","약 1시간","도보 약 10분"],["12:30","르 마레 지구","점심 및 편집숍 구경","약 1시간 30분","대중교통 약 25분"],["15:00","보주 광장","광장 산책","약 40분","도보 약 10분"],["17:00","노트르담 대성당 주변","시테섬 산책","약 1시간","도보 약 20분"]]
  ],

  tokyo: [
    [["09:00","센소지","아사쿠사 대표 사찰 관람","약 1시간","시작"],["10:30","나카미세 거리","간식과 기념품 구경","약 1시간","도보 약 3분"],["12:00","아사쿠사 주변 식당","덴푸라 또는 소바 점심","약 1시간","도보 약 5분"],["14:00","우에노 공원","공원과 박물관 주변 산책","약 1시간 30분","전철 약 10분"],["17:00","아메요코 시장","상점가 구경과 저녁","약 1시간 30분","도보 약 10분"]],
    [["09:30","메이지 신궁","숲길과 신궁 산책","약 1시간","시작"],["11:00","다케시타 거리","하라주쿠 거리 구경","약 1시간","도보 약 10분"],["13:00","오모테산도","점심 및 건축·상점 구경","약 1시간 30분","도보 약 10분"],["15:30","시부야 스크램블 교차로","시부야 중심가 산책","약 1시간","전철 약 10분"],["18:00","시부야 스카이","전망대 관람","약 1시간 30분","도보 약 5분"]],
    [["10:00","츠키지 장외시장","해산물과 시장 먹거리","약 1시간 30분","시작"],["12:00","긴자","점심과 백화점·거리 구경","약 2시간","도보/전철 약 10분"],["15:00","도쿄역 마루노우치","역사 건물과 광장","약 1시간","전철 약 10분"],["17:00","황궁 동쪽 정원","정원 산책","약 1시간","도보 약 15분"]]
  ],

  london: [
    [["09:00","버킹엄 궁전","궁전 외관 및 근위병 교대 일정 확인","약 45분","시작"],["10:00","세인트 제임스 파크","공원 산책","약 45분","도보 약 5분"],["11:00","웨스트민스터 사원","역사 건축 관람","약 1시간 30분","도보 약 15분"],["13:00","빅벤·국회의사당","템스강변 산책","약 40분","도보 약 5분"],["14:00","런던아이","대관람차 탑승","약 1시간","도보 약 10분"]],
    [["09:30","대영박물관","이집트·그리스 컬렉션 등 관람","약 2시간","시작"],["12:00","코벤트 가든","점심 및 마켓 구경","약 1시간 30분","도보 약 15분"],["14:00","내셔널 갤러리","트라팔가 광장 미술관 관람","약 1시간 30분","도보 약 15분"],["16:00","레스터 스퀘어","광장과 주변 거리","약 30분","도보 약 5분"],["17:00","소호","저녁 식사와 거리 산책","약 1시간 30분","도보 약 10분"]],
    [["09:30","타워 브리지","다리와 전시 관람","약 1시간","시작"],["11:00","런던탑","왕실 역사 유적 관람","약 2시간","도보 약 5분"],["13:30","버러 마켓","점심 및 푸드마켓","약 1시간 30분","대중교통 약 15분"],["15:30","테이트 모던","현대미술 관람","약 1시간 30분","도보 약 10분"],["17:30","밀레니엄 브리지·세인트 폴 대성당","강변과 대성당 외관","약 1시간","도보 약 10분"]]
  ],

  seoul: [
    [["09:00","경복궁","궁궐 관람","약 1시간 30분","시작"],["11:00","북촌 한옥마을","한옥 골목 산책","약 1시간","도보 약 15분"],["12:30","인사동","점심과 전통 공예 거리","약 1시간 30분","도보 약 20분"],["15:00","익선동 한옥거리","카페와 골목 구경","약 1시간 30분","도보 약 10분"],["18:00","청계천","도심 산책","약 1시간","도보 약 15분"]],
    [["10:00","성수동 연무장길","편집숍과 카페","약 1시간 30분","시작"],["12:00","서울숲","공원 산책","약 1시간","도보 약 15분"],["14:00","뚝섬한강공원","강변 휴식","약 1시간 30분","도보 약 20분"],["17:00","건대입구 먹자골목","저녁 식사","약 1시간 30분","지하철 약 15분"]],
    [["10:00","국립중앙박물관","상설전시 관람","약 2시간","시작"],["12:30","이촌동 주변","점심 식사","약 1시간","도보 약 10분"],["14:00","전쟁기념관","역사 전시 관람","약 1시간 30분","지하철/버스 약 15분"],["16:30","남산서울타워","전망과 산책","약 2시간","버스/케이블카 약 20분"]]
  ],

  rome: [
    [["09:00","콜로세움","고대 로마 유적 관람","약 1시간 30분","시작"],["11:00","포로 로마노","고대 유적지 관람","약 1시간 30분","도보 약 5분"],["13:00","캄피돌리오 광장","광장과 전망","약 40분","도보 약 15분"],["15:00","판테온","고대 신전 관람","약 45분","도보 약 15분"],["17:00","나보나 광장","광장 산책과 젤라토","약 1시간","도보 약 5분"]],
    [["09:00","바티칸 박물관","미술관과 시스티나 성당","약 2시간 30분","시작"],["12:00","성 베드로 대성당","성당 관람","약 1시간","도보 약 10분"],["14:00","보르고 지구","점심 식사","약 1시간","도보 약 10분"],["16:00","산탄젤로 성","성 주변과 강변","약 1시간","도보 약 15분"]],
    [["10:00","트레비 분수","분수와 주변 골목","약 40분","시작"],["11:00","스페인 계단","광장과 계단","약 40분","도보 약 15분"],["12:30","비아 델 코르소","쇼핑 거리와 점심","약 1시간 30분","도보 약 10분"],["15:00","보르게세 공원","공원 산책","약 1시간","도보 약 15분"],["17:00","포폴로 광장","광장과 전망","약 40분","도보 약 10분"]]
  ],

  barcelona: [
    [["09:00","사그라다 파밀리아","성당 관람","약 1시간 30분","시작"],["11:00","산 파우 병원","모더니즘 건축 단지","약 1시간","도보 약 15분"],["13:00","그라시아 거리","점심과 건축 감상","약 1시간 30분","지하철 약 15분"],["15:00","카사 바트요","가우디 건축 관람","약 1시간","도보 약 5분"],["17:00","카사 밀라","건축 관람","약 1시간","도보 약 5분"]],
    [["09:30","구엘 공원","가우디 공원 관람","약 1시간 30분","시작"],["12:00","그라시아 지구","점심과 골목 구경","약 1시간 30분","대중교통 약 20분"],["15:00","고딕 지구","중세 골목 산책","약 1시간 30분","지하철 약 15분"],["17:00","바르셀로나 대성당","대성당 관람","약 45분","도보 약 5분"],["18:00","람블라스 거리","거리 산책","약 1시간","도보 약 5분"]],
    [["10:00","보케리아 시장","시장 먹거리","약 1시간","시작"],["11:30","레이알 광장","광장 산책","약 30분","도보 약 5분"],["13:00","바르셀로네타 해변","해변 산책과 점심","약 2시간","도보 약 20분"],["16:00","포트 벨","항구 산책","약 1시간","도보 약 15분"]]
  ],

  osaka: [
    [["09:00","오사카성","성 공원과 천수각","약 1시간 30분","시작"],["11:00","오사카 역사박물관","도시 역사 전시","약 1시간","도보 약 10분"],["13:00","도톤보리","타코야키·오코노미야키 점심","약 1시간 30분","지하철 약 20분"],["15:00","신사이바시스지","상점가 구경","약 1시간 30분","도보 약 5분"],["18:00","호젠지 요코초","골목 산책과 저녁","약 1시간","도보 약 10분"]],
    [["09:30","시텐노지","사찰 관람","약 1시간","시작"],["11:00","신세카이","레트로 거리 구경","약 1시간","전철 약 10분"],["12:30","쓰텐카쿠","전망대 관람","약 1시간","도보 약 5분"],["15:00","덴노지 공원","공원 산책","약 1시간","도보 약 10분"],["17:00","아베노 하루카스","전망대와 쇼핑","약 1시간 30분","도보 약 10분"]],
    [["10:00","쿠로몬 시장","시장 먹거리","약 1시간 30분","시작"],["12:00","난바 야사카 신사","사자전 관람","약 40분","도보 약 15분"],["14:00","나카노시마 공원","강변 산책","약 1시간","전철 약 20분"],["16:00","우메다 스카이 빌딩","전망대","약 1시간 30분","전철 약 15분"]]
  ],

  bangkok: [
    [["08:30","왓 포","와불 사원 관람","약 1시간","시작"],["10:00","왕궁","왕궁과 에메랄드 사원","약 1시간 30분","도보 약 10분"],["12:00","타 티엔 부두 주변","강변 점심","약 1시간","도보 약 10분"],["14:00","왓 아룬","새벽 사원 관람","약 1시간","페리 약 5분"],["17:00","아이콘시암","쇼핑과 저녁","약 2시간","보트/차량 약 20분"]],
    [["09:30","짐 톰슨 하우스","태국 전통 가옥과 미술품","약 1시간","시작"],["11:30","시암 파라곤","쇼핑몰과 점심","약 1시간 30분","전철 약 10분"],["14:00","방콕 아트 앤 컬처 센터","현대미술 전시","약 1시간","도보 약 5분"],["16:00","룸피니 공원","도심 공원 산책","약 1시간","전철 약 15분"],["18:00","수쿰윗","저녁 식사","약 1시간 30분","전철 약 15분"]],
    [["10:00","짜뚜짝 주말시장","시장 구경과 길거리 음식","약 2시간","시작"],["13:00","아리 지구","카페와 점심","약 1시간 30분","전철 약 15분"],["16:00","차오프라야 강변","강변 산책","약 1시간","차량 약 20분"],["18:00","아시아티크","야시장과 저녁","약 1시간 30분","보트/차량 약 20분"]]
  ],

  singapore: [
    [["09:00","가든스 바이 더 베이","슈퍼트리와 온실","약 2시간","시작"],["11:30","마리나 베이 샌즈","쇼핑몰과 전망 구역","약 1시간","도보 약 10분"],["13:00","라우 파 삿","사테 거리와 점심","약 1시간","도보 약 15분"],["15:00","머라이언 파크","마리나 베이 전망","약 40분","도보 약 15분"],["18:00","에스플러네이드","야경과 저녁","약 1시간 30분","도보 약 10분"]],
    [["09:30","차이나타운","사원과 거리 산책","약 1시간 30분","시작"],["11:30","불아사","사원 관람","약 40분","도보 약 5분"],["13:00","맥스웰 푸드센터","현지 음식 점심","약 1시간","도보 약 5분"],["15:00","클락키","강변 산책","약 1시간","전철 약 10분"],["18:00","보트키","강변 저녁 식사","약 1시간 30분","도보 약 10분"]],
    [["10:00","싱가포르 보타닉 가든","열대식물원 산책","약 2시간","시작"],["13:00","오차드 로드","점심과 쇼핑","약 1시간 30분","전철 약 15분"],["16:00","리틀 인디아","거리와 사원 구경","약 1시간 30분","전철 약 15분"],["18:00","하지 레인","벽화 골목과 저녁","약 1시간","전철 약 10분"]]
  ],

  hanoi: [
    [["09:00","호안끼엠 호수","호수 산책","약 45분","시작"],["10:00","응옥썬 사당","호수 위 사당 관람","약 45분","도보 약 5분"],["11:30","하노이 구시가지","골목과 상점 구경","약 1시간","도보 약 10분"],["13:00","동쑤언 시장","시장 먹거리","약 1시간","도보 약 10분"],["16:00","성 요셉 성당","성당과 주변 카페","약 1시간","도보 약 15분"]],
    [["09:00","문묘","공자 사원과 정원","약 1시간","시작"],["10:30","호찌민 묘소 외부 광장","역사 광장 산책","약 45분","도보 약 15분"],["12:00","서호","호숫가 점심","약 1시간 30분","차량 약 15분"],["15:00","쩐꾸옥 사원","호수 위 사원","약 45분","도보 약 10분"],["17:00","떠이호 카페 거리","호숫가 카페","약 1시간","도보 약 15분"]],
    [["10:00","탕롱 황성","유네스코 유적 관람","약 1시간 30분","시작"],["12:00","기찻길 카페 거리","점심과 카페","약 1시간 30분","차량 약 10분"],["15:00","베트남 여성 박물관","전시 관람","약 1시간 30분","도보/차량 약 15분"],["17:00","호안끼엠 주변","저녁과 야간 산책","약 1시간 30분","차량 약 10분"]]
  ],

  bali: [
    [["09:00","뜨갈랄랑 계단식 논","논 전망과 산책","약 1시간 30분","시작"],["11:00","우붓 왕궁","왕궁과 중심 거리","약 45분","차량 약 25분"],["12:00","우붓 시장","시장 구경과 점심","약 1시간 30분","도보 약 5분"],["15:00","몽키 포레스트","숲 산책","약 1시간 30분","도보 약 15분"],["18:00","우붓 중심가","저녁 식사","약 1시간 30분","도보 약 10분"]],
    [["09:00","울루와뚜 사원","절벽 사원과 바다 전망","약 1시간 30분","시작"],["11:00","빠당빠당 비치","해변 휴식","약 1시간 30분","차량 약 20분"],["14:00","짐바란 해변","해변 산책","약 1시간","차량 약 30분"],["17:30","짐바란 해산물 레스토랑 거리","해변 저녁 식사","약 1시간 30분","도보 약 5분"]],
    [["09:30","스미냑 비치","해변 산책","약 1시간","시작"],["11:00","스미냑 거리","카페와 편집숍","약 1시간 30분","도보 약 10분"],["14:00","짱구 바투볼롱 비치","해변과 카페","약 2시간","차량 약 30분"],["18:00","짱구 중심가","저녁 식사","약 1시간 30분","도보 약 10분"]]
  ]
};

// 추가 주요 도시 일정: 도시별 실제 명소를 사용한 1일 코스 예시
Object.assign(recommendationTemplates, {
  amsterdam:[[["09:30","암스테르담 국립미술관","네덜란드 회화와 역사 전시","약 2시간","시작"],["12:00","폰델파크","공원 산책","약 45분","도보 약 15분"],["13:00","데 파이프","점심과 동네 구경","약 1시간 30분","전철 약 10분"],["15:00","하이네켄 익스피리언스","브랜드 역사 체험","약 1시간 30분","도보 약 10분"],["17:00","운하 지구","운하 주변 산책","약 1시간","전철 약 15분"]]],
  prague:[[["09:00","프라하 성","성 단지와 성 비투스 대성당","약 2시간","시작"],["11:30","말라스트라나","역사 지구 골목 산책","약 1시간","도보 약 10분"],["13:00","카를교","다리와 블타바강 전망","약 40분","도보 약 10분"],["14:30","구시가지 광장","천문시계와 광장","약 1시간","도보 약 15분"],["17:00","바츨라프 광장","쇼핑 거리와 저녁","약 1시간 30분","도보 약 10분"]]],
  vienna:[[["09:00","쇤브룬 궁전","궁전 내부와 정원","약 2시간","시작"],["11:30","나슈마르크트","시장 구경과 점심","약 1시간 30분","전철 약 20분"],["14:00","빈 국립 오페라극장","역사적인 오페라극장 외관","약 30분","전철 약 10분"],["15:00","호프부르크 왕궁","왕궁 단지 산책","약 1시간","도보 약 10분"],["16:30","슈테판 대성당","대성당과 구시가지","약 1시간","도보 약 10분"]]],
  florence:[[["09:00","산타 마리아 델 피오레 대성당","두오모와 광장 관람","약 1시간 30분","시작"],["11:00","아카데미아 미술관","다비드상 관람","약 1시간","도보 약 10분"],["12:30","산 로렌초 시장","점심과 시장 구경","약 1시간","도보 약 10분"],["14:00","우피치 미술관","르네상스 회화 관람","약 2시간","도보 약 10분"],["17:00","베키오 다리","강변과 다리 산책","약 45분","도보 약 10분"]]],
  venice:[[["09:00","산 마르코 광장","광장과 대성당 주변","약 1시간","시작"],["10:30","두칼레 궁전","베네치아 공화국 역사 관람","약 1시간 30분","도보 약 3분"],["12:30","리알토 시장","시장과 해산물 점심","약 1시간 30분","도보 약 15분"],["15:00","리알토 다리","대운하 전망","약 30분","도보 약 5분"],["16:00","산타 마리아 델라 살루테 성당","운하 건너편 성당과 전망","약 1시간","바포레토 약 15분"]]],
  taipei:[[["09:00","국립고궁박물원","중국 예술품과 역사 유물","약 2시간","시작"],["12:00","스린 야시장 인근","점심 식사","약 1시간","버스/전철 약 20분"],["14:00","중정기념당","기념당과 광장","약 1시간","전철 약 20분"],["16:00","용산사","사찰 관람","약 45분","전철 약 10분"],["18:00","시먼딩","거리 구경과 저녁","약 1시간 30분","전철 약 10분"]]],
  hongkong:[[["09:00","빅토리아 피크","도심과 항구 전망","약 1시간 30분","시작"],["11:30","센트럴·미드레벨 에스컬레이터","도심 골목과 상점","약 1시간","전철/도보 약 20분"],["13:00","셩완","딤섬 점심과 골목 구경","약 1시간 30분","도보 약 15분"],["15:30","침사추이 산책로","항구와 스카이라인","약 1시간","페리 약 10분"],["18:00","스타의 거리","야경 감상","약 1시간","도보 약 10분"]]],
  danang:[[["08:30","마블 마운틴","동굴과 사찰 탐방","약 1시간 30분","시작"],["11:00","미케 비치","해변 산책","약 1시간","차량 약 20분"],["12:30","안트엉 거리","점심과 카페","약 1시간 30분","차량 약 10분"],["15:00","다낭 대성당","핑크 성당 관람","약 30분","차량 약 15분"],["17:00","한강 용다리","강변 산책과 야경","약 1시간","도보 약 10분"]]],
  cebu:[[["09:00","산 페드로 요새","스페인 식민지 시대 요새","약 1시간","시작"],["10:30","마젤란의 십자가","역사 유적 관람","약 30분","도보 약 10분"],["11:30","바실리카 델 산토 니뇨","성당 관람","약 45분","도보 약 5분"],["13:00","카본 마켓 주변","현지식 점심","약 1시간","차량 약 10분"],["16:00","탑스 전망대","도시 전망","약 1시간","차량 약 35분"]]],
  sydney:[[["09:00","시드니 오페라 하우스","건축 감상과 주변 산책","약 1시간","시작"],["10:30","서큘러 키","항구 산책","약 45분","도보 약 5분"],["12:00","더 록스","역사 지구와 점심","약 1시간 30분","도보 약 10분"],["14:30","왕립 식물원","정원 산책","약 1시간","도보 약 15분"],["17:00","시드니 하버 브리지 주변","항구 전망과 저녁","약 1시간 30분","도보 약 15분"]]],
  melbourne:[[["09:30","플린더스 스트리트 역","랜드마크 건물과 광장","약 30분","시작"],["10:30","호시어 레인","스트리트 아트 골목","약 30분","도보 약 5분"],["11:30","빅토리아 주립 도서관","도서관 내부와 돔","약 1시간","전철/도보 약 15분"],["13:00","퀸 빅토리아 마켓","점심과 시장 구경","약 1시간 30분","전철 약 10분"],["16:00","왕립 전시관·칼턴 가든","정원과 건축 감상","약 1시간","전철 약 15분"]]],
  newyork:[[["09:00","센트럴 파크","공원 산책","약 1시간 30분","시작"],["11:00","메트로폴리탄 미술관","대표 컬렉션 관람","약 2시간","도보 약 10분"],["14:00","록펠러 센터","광장과 주변 거리","약 1시간","전철 약 15분"],["15:30","타임스 스퀘어","도심 거리 구경","약 45분","도보 약 10분"],["18:00","브라이언트 파크","도심 공원과 저녁","약 1시간","도보 약 10분"]]],
  losangeles:[[["09:00","그리피스 천문대","전망과 전시","약 1시간 30분","시작"],["11:30","할리우드 명예의 거리","거리 산책","약 1시간","차량 약 20분"],["13:00","더 그로브","점심과 쇼핑","약 1시간 30분","차량 약 20분"],["15:30","로스앤젤레스 카운티 미술관","미술관과 어반 라이트","약 1시간 30분","차량 약 10분"],["18:00","산타모니카 피어","해변과 일몰","약 1시간 30분","차량 약 30분"]]],
  vancouver:[[["09:00","스탠리 파크","해안 산책과 공원","약 2시간","시작"],["11:30","잉글리시 베이","해변 산책","약 45분","도보 약 20분"],["13:00","그랜빌 아일랜드","마켓과 점심","약 1시간 30분","대중교통 약 20분"],["15:30","개스타운","역사 지구와 증기시계","약 1시간","대중교통 약 15분"],["17:00","캐나다 플레이스","항구 전망","약 45분","도보 약 10분"]]],
  berlin:[[["09:00","브란덴부르크 문","베를린 대표 랜드마크","약 30분","시작"],["10:00","독일 국회의사당","돔과 의회 건물","약 1시간","도보 약 10분"],["12:00","홀로코스트 추모비","역사 추모 공간","약 40분","도보 약 10분"],["14:00","박물관섬","박물관과 슈프레강 주변","약 2시간","도보 약 15분"],["17:00","알렉산더 광장","도심 광장과 전망","약 1시간","전철 약 10분"]]],
  lisbon:[[["09:00","제로니무스 수도원","마누엘 양식 건축 관람","약 1시간 30분","시작"],["11:00","벨렝 탑","강변 요새와 전망","약 45분","도보 약 15분"],["13:00","타임아웃 마켓","다양한 현지 음식 점심","약 1시간 30분","전철 약 20분"],["15:00","알파마 지구","언덕 골목과 전망","약 1시간 30분","전철/도보 약 20분"],["17:00","상 조르제 성","도시 전망","약 1시간","도보 약 15분"]]]
});

const destinationAliases = {
  tokyo:["도쿄","東京","tokyo"],
  paris:["파리","paris"],
  london:["런던","london"],
  seoul:["서울","seoul"],
  rome:["로마","rome"],
  barcelona:["바르셀로나","barcelona"],
  osaka:["오사카","osaka"],
  bangkok:["방콕","bangkok"],
  singapore:["싱가포르","singapore"],
  hanoi:["하노이","hanoi"],
  bali:["발리","bali"],
  amsterdam:["암스테르담","amsterdam"],
  prague:["프라하","prague"],
  vienna:["빈","vienna","wien"],
  florence:["피렌체","florence"],
  venice:["베네치아","venice"],
  taipei:["타이베이","taipei"],
  hongkong:["홍콩","hong kong","hongkong"],
  danang:["다낭","da nang"],
  cebu:["세부","cebu"],
  sydney:["시드니","sydney"],
  melbourne:["멜버른","melbourne"],
  newyork:["뉴욕","new york","newyork"],
  losangeles:["로스앤젤레스","la","los angeles"],
  vancouver:["밴쿠버","vancouver"],
  berlin:["베를린","berlin"],
  lisbon:["리스본","lisbon"]
};

function getRecommendation(destination, day) {
  const text = destination.toLowerCase();
  const matched = Object.keys(destinationAliases).find(key =>
    destinationAliases[key].some(alias => text.includes(alias))
  );

  if (matched) {
    return recommendationTemplates[matched][day % recommendationTemplates[matched].length];
  }

  const city = destination.replace(/^(프랑스|영국|이탈리아|스페인|독일|체코|오스트리아|스위스|네덜란드|포르투갈|그리스|일본|중국|대만|한국|베트남|필리핀|태국|말레이시아|미국|캐나다|멕시코|호주|뉴질랜드)\s*/, "");

  return [
    ["09:30", `${city} 주요 명소`, "도시 대표 명소 방문", "약 1시간 30분", "시작"],
    ["11:30", `${city} 중심가`, "주변 거리 산책", "약 1시간", "도보 약 15분"],
    ["13:00", `${city} 현지 식당가`, "현지 음식으로 점심", "약 1시간", "도보 약 10분"],
    ["15:00", `${city} 박물관 또는 미술관`, "전시 관람", "약 1시간 30분", "대중교통 약 20분"],
    ["18:00", `${city} 야경 명소`, "저녁 식사와 야경", "약 1시간 30분", "대중교통 약 20분"]
  ];
}

// 실제 식당 추천 데이터.
// 영업 여부·메뉴·예약은 방문 전에 확인하세요.
const restaurantRecommendations = {
  paris:["Bouillon Chartier (몽파르나스점)","L’As du Fallafel (마레 지구)","Breizh Café (마레 지구)"],
  tokyo:["아사쿠사 이마한 본점","나루토 타이야키 아사쿠사점","우나테츠 아사쿠사점"],
  london:["Dishoom Covent Garden","Flat Iron Covent Garden","Padella Borough Market"],
  seoul:["광장시장 순희네 빈대떡","명동교자 본점","진주회관"],
  rome:["Roscioli Salumeria con Cucina","Trattoria Da Enzo al 29","Pizzarium Bonci"],
  barcelona:["El Quim de la Boqueria","Cervecería Catalana","Bodega Biarritz 1881"],
  osaka:["미즈노 (お好み焼 美津の)","하루코마 본점 (春駒)","다루마 신세카이 본점"],
  bangkok:["Thipsamai Pad Thai","Jay Fai","Somboon Seafood 본점"],
  singapore:["Tian Tian Hainanese Chicken Rice","Song Fa Bak Kut Teh","328 Katong Laksa"],
  hanoi:["Bún Chả Hương Liên","Phở 10 Lý Quốc Sư","Bánh Mì 25"],
  bali:["Warung Babi Guling Ibu Oka","Locavore NXT","Made's Warung Seminyak"],
  amsterdam:["The Pantry","Foodhallen Amsterdam","Winkel 43"],
  prague:["Lokál Dlouhááá","Café Savoy","Eska Restaurant"],
  vienna:["Café Central","Figlmüller Wollzeile","Naschmarkt Deli"],
  florence:["Trattoria ZaZa","All’Antico Vinaio","Mercato Centrale Firenze"],
  venice:["Osteria al Portego","Trattoria alla Madonna","Dal Moro’s Fresh Pasta To Go"],
  taipei:["딘타이펑 신이 본점","푸항또우장","아종면선 시먼점"],
  hongkong:["팀호완 몽콕점","Mak's Noodle","Australia Dairy Company"],
  danang:["Bếp Cuốn Đà Nẵng","Mì Quảng Ếch Bếp Trang","Bánh Xèo Bà Dưỡng"],
  cebu:["House of Lechon","Larsian BBQ","Abaca Baking Company"],
  sydney:["Pancakes on the Rocks","The Grounds of Alexandria","Mamak Haymarket"],
  melbourne:["Queen Victoria Market 푸드 스톨","Lune Croissanterie","Chin Chin Melbourne"],
  newyork:["Katz’s Delicatessen","Joe’s Pizza (Carmine Street)","Los Tacos No. 1 Chelsea Market"],
  losangeles:["Grand Central Market","In-N-Out Burger (Sunset Blvd)","Porto’s Bakery"],
  vancouver:["Granville Island Public Market","Japadog","Miku Vancouver"],
  berlin:["Curry 36","Mustafa’s Gemüse Kebap","Markthalle Neun"],
  lisbon:["Pastéis de Belém","Time Out Market Lisboa","Cervejaria Ramiro"]
};

function getDestinationKey(destination) {
  const text = destination.toLowerCase();
  return Object.keys(destinationAliases).find(key =>
    destinationAliases[key].some(alias => text.includes(alias))
  );
}

$("generateRecommendationButton").onclick = () => {
  const scope = document.querySelector('input[name="recommendScope"]:checked').value;
  let selected = [...$("recommendDays").querySelectorAll("input:checked")]
    .map(el => Number(el.value));

  if (scope === "all") selected = itineraryData.map((_, i) => i);

  if (!selected.length) {
    alert("추천받을 날짜를 선택해 주세요.");
    return;
  }

  selected.forEach(dayIndex => {
    const cityKey = getDestinationKey(trip.destination);
    const restaurant = restaurantRecommendations[cityKey]?.[dayIndex % 3];
    let restaurantUsed = false;

    itineraryData[dayIndex] = getRecommendation(trip.destination, dayIndex).map(
      ([time, place, note, duration, travel]) => {
        const isFoodStop = /식당|점심|저녁|식사|먹거리|푸드마켓/.test(`${place} ${note}`);
        const finalPlace =
          restaurant && isFoodStop && !restaurantUsed
            ? (restaurantUsed = true, restaurant)
            : place;

        return {
          time,
          place: `${finalPlace} — ${note}`,
          duration,
          travel
        };
      }
    );
  });

  renderItinerary();
  $("manualModeButton").click();
  alert("추천 일정을 추가했어요! 내용을 확인하고 자유롭게 수정해 주세요.");
};

$("saveItineraryButton").onclick = () =>
  alert("일정이 현재 여행 계획에 반영되었어요. 마지막 단계에서 저장할 수 있어요.");

$("itineraryBackButton").onclick = () => showPage("planPage");

$("goToBudgetButton").onclick = () => {
  $("budgetTripSummary").textContent = `${trip.destination} · ${trip.days}일 ${trip.nights}박`;
  showPage("budgetPage");
  estimateBudget();
};
// 여행 스타일 테스트 질문
const questions = [
  {
    q: "여행을 떠나기 전, 나는?",
    a: [
      ["일정과 동선을 꼼꼼하게 짜둔다","worker","planning",2],
      ["큰 틀만 정하고 현장에서 결정한다","explorer","planning",2],
      ["가고 싶은 곳을 생각나는 대로 저장한다","spontaneous","planning",2],
      ["여행의 분위기와 감성을 먼저 상상한다","mood","purpose",2]
    ]
  },
  {
    q: "여행에서 돈을 쓸 때 나는?",
    a: [
      ["가성비와 예산을 가장 중요하게 생각한다","worker","spending",2],
      ["좋은 경험이라면 과감하게 투자한다","luxury","spending",2],
      ["필요한 곳에는 쓰고 나머지는 아낀다","balance","spending",2],
      ["현지의 소소한 경험에 돈을 쓰는 편이다","local","spending",2]
    ]
  },
  {
    q: "여행지에서 가장 하고 싶은 것은?",
    a: [
      ["유명한 관광지를 최대한 많이 둘러보기","worker","purpose",2],
      ["예쁜 풍경과 특별한 순간 남기기","mood","purpose",2],
      ["현지인처럼 동네 구석구석 돌아다니기","local","purpose",2],
      ["새로운 활동과 도전 경험하기","activity","purpose",2]
    ]
  },
  {
    q: "여행 중 계획이 갑자기 바뀐다면?",
    a: [
      ["가능하면 원래 계획대로 진행한다","worker","planning",2],
      ["상황에 맞게 유연하게 바꾼다","balance","planning",2],
      ["오히려 새로운 기회라고 생각한다","spontaneous","planning",2],
      ["마음에 드는 곳이 생기면 오래 머문다","explorer","planning",2]
    ]
  },
  {
    q: "여행 숙소를 고른다면?",
    a: [
      ["위치와 가격을 꼼꼼히 비교한다","worker","spending",2],
      ["편안하고 좋은 시설이 중요하다","luxury","spending",2],
      ["잠만 잘 수 있으면 충분하다","explorer","spending",2],
      ["분위기와 인테리어가 중요하다","mood","purpose",2]
    ]
  },
  {
    q: "여행 중 이동할 때 선호하는 방식은?",
    a: [
      ["대중교통으로 효율적으로 이동","worker","transport",2],
      ["걷다가 우연히 발견하는 재미","local","transport",2],
      ["편하고 빠른 이동이 좋다","luxury","transport",2],
      ["상황에 따라 다양한 방법을 이용","balance","transport",2]
    ]
  },
  {
    q: "여행에서 가장 기억에 남는 순간은?",
    a: [
      ["계획한 일정을 완벽하게 해냈을 때","worker","purpose",2],
      ["예상하지 못한 장소를 발견했을 때","explorer","purpose",2],
      ["아름다운 풍경을 마주했을 때","mood","purpose",2],
      ["새로운 활동에 성공했을 때","activity","purpose",2]
    ]
  },
  {
    q: "여행 마지막 날의 나는?",
    a: [
      ["아직 못 가본 곳이 아쉬워서 바쁘다","worker","planning",2],
      ["좋은 숙소나 카페에서 여유롭게 쉰다","luxury","spending",2],
      ["다음에 올 이유를 만들며 동네를 걷는다","local","purpose",2],
      ["마지막까지 새로운 경험을 찾아다닌다","activity","purpose",2]
    ]
  }
];

const types = {
  worker: {
    name:"워커홀릭형 여행자",
    emoji:"🗺️",
    tagline:"여행도 효율적으로, 알차게!",
    description:"계획한 곳을 하나씩 정복하는 재미를 느껴요. 동선과 시간을 잘 활용하고 다양한 명소를 경험하는 여행을 선호해요.",
    profile:[2,0,2,0]
  },
  luxury: {
    name:"럭셔리 힐러형",
    emoji:"🏝️",
    tagline:"여행에서는 나에게 아낌없이!",
    description:"좋은 숙소와 편안한 환경에서 재충전하는 것을 중요하게 생각해요. 여행의 질과 여유를 즐기는 타입이에요.",
    profile:[0,2,0,1]
  },
  explorer: {
    name:"자유로운 탐험가형",
    emoji:"🧭",
    tagline:"정해진 길보다 새로운 발견!",
    description:"계획에 얽매이기보다 현장에서 발견하는 재미를 좋아해요. 낯선 거리와 새로운 장소를 탐험하는 것을 즐겨요.",
    profile:[0,0,2,1]
  },
  mood: {
    name:"감성 수집가형",
    emoji:"📷",
    tagline:"순간의 분위기를 오래 간직해요.",
    description:"아름다운 풍경과 특별한 공간, 기억에 남는 순간을 중요하게 생각해요. 여행의 감성을 차곡차곡 모아요.",
    profile:[0,1,2,0]
  },
  balance: {
    name:"밸런스 여행자형",
    emoji:"🌿",
    tagline:"계획과 자유 사이의 완벽한 균형!",
    description:"계획도 필요하지만 여유도 중요해요. 상황에 맞게 조절하며 무리 없이 다양한 경험을 즐겨요.",
    profile:[1,1,1,1]
  },
  spontaneous: {
    name:"즉흥 만렙형",
    emoji:"🎈",
    tagline:"일단 떠나고 생각은 나중에!",
    description:"예상하지 못한 상황과 우연한 만남에서 여행의 재미를 느껴요. 자유롭고 유연한 여행을 선호해요.",
    profile:[0,1,1,1]
  },
  local: {
    name:"로컬 탐방가형",
    emoji:"🥐",
    tagline:"여행지의 일상 속으로!",
    description:"유명 관광지뿐 아니라 현지의 골목과 가게, 사람들의 일상에 관심이 많아요. 천천히 걸으며 동네를 발견해요.",
    profile:[0,1,2,2]
  },
  activity: {
    name:"액티비티 러버형",
    emoji:"🏄",
    tagline:"새로운 경험이 곧 여행의 이유!",
    description:"여행에서 새로운 활동과 도전을 즐겨요. 몸으로 직접 경험하고 오래 기억에 남을 순간을 만드는 타입이에요.",
    profile:[1,1,2,1]
  }
};

let questionIndex = 0;
let answers = questions.map(() => []);

function startQuiz() {
  questionIndex = 0;
  answers = questions.map(() => []);
  renderQuestion();
  showPage("styleTestPage");
}

function renderQuestion() {
  const q = questions[questionIndex];

  $("progressText").textContent = `QUESTION ${questionIndex + 1} / ${questions.length}`;

  const percent = Math.round(((questionIndex + 1) / questions.length) * 100);
  $("progressPercent").textContent = `${percent}%`;
  $("progressBar").style.width = `${percent}%`;
  $("questionText").textContent = q.q;
  $("answerOptions").innerHTML = "";

  q.a.forEach((answer, index) => {
    const button = document.createElement("button");
    button.className = "answer-option" +
      (answers[questionIndex].includes(index) ? " selected" : "");
    button.textContent = answer[0];

    button.onclick = () => {
      let selected = answers[questionIndex];

      if (selected.includes(index)) {
        selected = selected.filter(i => i !== index);
      } else if (selected.length < 2) {
        selected.push(index);
      } else {
        $("selectionMessage").textContent = "최대 2개까지 선택할 수 있어요.";
        return;
      }

      answers[questionIndex] = selected;
      renderQuestion();
    };

    $("answerOptions").append(button);
  });

  $("selectionMessage").textContent = answers[questionIndex].length
    ? `${answers[questionIndex].length}개 선택했어요.`
    : "최소 1개 이상 선택해 주세요.";

  $("previousQuestionButton").disabled = questionIndex === 0;
  $("nextQuestionButton").textContent =
    questionIndex === questions.length - 1 ? "결과 보기 →" : "다음 →";
}

$("previousQuestionButton").onclick = () => {
  if (questionIndex > 0) {
    questionIndex--;
    renderQuestion();
  }
};

$("nextQuestionButton").onclick = () => {
  if (!answers[questionIndex].length) {
    alert("답변을 하나 이상 선택해 주세요.");
    return;
  }

  if (questionIndex < questions.length - 1) {
    questionIndex++;
    renderQuestion();
  } else {
    showResult();
  }
};

$("cancelTestButton").onclick = () => showPage("homePage");

function showResult() {
  const scores = {};
  const axes = { planning:0, spending:0, purpose:0, transport:0 };

  Object.keys(types).forEach(key => scores[key] = 0);

  answers.forEach((selected, qIndex) => {
    selected.forEach((answerIndex, rank) => {
      const answer = questions[qIndex].a[answerIndex];
      const weight = rank === 0 ? 2 : 1;
      scores[answer[1]] += weight;
      axes[answer[2]] += weight;
    });
  });

  const max = Math.max(...Object.values(scores));
  const candidates = Object.keys(scores).filter(key => scores[key] === max);

  candidates.sort((a,b) => {
    const axisValues = [axes.planning, axes.spending, axes.purpose, axes.transport];

    const score = key => types[key].profile.reduce(
      (sum, value, i) => sum + value * axisValues[i], 0
    );

    return score(b) - score(a);
  });

  currentStyle = { type:candidates[0], ...types[candidates[0]] };
  displayResult(currentStyle, axes);
}

function getCompatibility(type, axes) {
  const p = types[type].profile;
  const values = [axes.planning, axes.spending, axes.purpose, axes.transport];

  return p.reduce((sum, value, i) =>
    sum + (value === 0 ? 0 : Math.min(value, values[i])), 0
  );
}

function renderCompatibility(style, axes) {
  const container = $("compatibilityGrid");
  if (!container) return;

  container.innerHTML = "";

  const ranked = Object.keys(types)
    .filter(key => key !== style.type)
    .map(key => ({ key, score:getCompatibility(key, axes) }))
    .sort((a,b) => b.score - a.score);

  const matches = ranked.slice(0, 3);
  const needsCoordination = ranked[ranked.length - 1];

  matches.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "compatibility-card";

    const type = types[item.key];

    const reasons = {
      worker:"일정과 이동 동선을 미리 정하면 함께 움직이기 편해요.",
      luxury:"숙소와 휴식의 기준을 미리 맞추면 만족도가 높아요.",
      explorer:"계획에 여유를 두면 새로운 장소를 함께 발견할 수 있어요.",
      mood:"사진과 풍경을 즐기는 시간을 일정에 넣어보세요.",
      balance:"계획과 자유 시간의 균형을 맞추기 좋아요.",
      spontaneous:"큰 일정만 정하고 세부 계획은 현장에서 조율해 보세요.",
      local:"동네 산책이나 현지 가게 탐방을 함께 즐기기 좋아요.",
      activity:"하고 싶은 활동과 체력·시간을 미리 조율해 보세요."
    };

    const heading = document.createElement("h4");
    heading.textContent = `${index + 1}. ${type.emoji} ${type.name}`;

    const detail = document.createElement("p");
    detail.textContent = reasons[item.key];

    card.append(heading, detail);
    container.append(card);
  });

  if (needsCoordination) {
    const type = types[needsCoordination.key];
    const card = document.createElement("article");
    card.className = "compatibility-card coordination-card";

    const heading = document.createElement("h4");
    heading.textContent = `조율이 필요한 유형 · ${type.emoji} ${type.name}`;

    const detail = document.createElement("p");
    detail.textContent = "여행에서 중요하게 생각하는 부분이 다를 수 있어요. 예산, 하루 일정의 밀도, 이동 방식은 출발 전에 함께 정해두는 게 좋아요.";

    card.append(heading, detail);
    container.append(card);
  }
}

function displayResult(style, axes) {
    // 여행 유형에 맞는 배경색 테마 저장
document.body.dataset.travelTheme = style.type;
  const axisText = {
    planning: axes.planning >= 5 ? "계획적인 편" : axes.planning >= 2 ? "유연한 계획" : "즉흥적인 편",
    spending: axes.spending >= 5 ? "경험에 투자" : axes.spending >= 2 ? "균형 있는 소비" : "실속 중심",
    purpose: axes.purpose >= 5 ? "경험과 탐험" : axes.purpose >= 2 ? "다양한 즐거움" : "여유와 휴식",
    transport: axes.transport >= 4 ? "걷고 둘러보기" : axes.transport >= 2 ? "상황에 따라 선택" : "효율적인 이동"
  };

  $("personalityEmoji").textContent = style.emoji;
  $("personalityName").textContent = style.name;
  $("personalityTagline").textContent = style.tagline;
  $("personalityDescription").textContent = style.description;
  $("planningTrait").textContent = axisText.planning;
  $("spendingTrait").textContent = axisText.spending;
  $("purposeTrait").textContent = axisText.purpose;
  $("transportTrait").textContent = axisText.transport;

  renderCompatibility(style, axes);
  showPage("styleResultPage");
}

$("retryTestButton").onclick = startQuiz;
$("resultToHomeButton").onclick = () => showPage("homePage");
// 예산 계산
function getDestinationTier(destination) {
  const d = destination.toLowerCase();

  if (/파리|런던|로마|바르셀로나|마드리드|암스테르담|취리히|인터라켄|빈|프라하|리스본|베네치아|피렌체|베를린|뮌헨|에든버러|니스|리옹|산토리니|아테네/.test(d)) return "europe";
  if (/뉴욕|로스앤젤레스|샌프란시스코|시카고|라스베이거스|밴쿠버|토론토|몬트리올|멕시코시티|칸쿤/.test(d)) return "america";
  if (/시드니|멜버른|브리즈번|오클랜드|퀸스타운/.test(d)) return "oceania";
  if (/방콕|치앙마이|푸켓|다낭|하노이|호치민|세부|보라카이|마닐라|발리|쿠알라룸푸르|코타키나발루|싱가포르/.test(d)) return "southeast";
  if (/도쿄|오사카|교토|후쿠오카|삿포로|타이베이|상하이|베이징|홍콩|마카오|서울|부산|제주/.test(d)) return "eastasia";

  return "other";
}

function updateBudgetSearchLinks() {
  const destination = trip.destination;
  const encoded = encodeURIComponent(destination);

  $("flightSkyLink").href = "https://www.skyscanner.co.kr/";
  $("flightTripLink").href = "https://kr.trip.com/flights/";
  $("hotelTripLink").href = "https://kr.trip.com/hotels/";
  $("hotelAirbnbLink").href = `https://www.airbnb.co.kr/s/${encoded}/homes`;
  $("transportInfoLink").href = `https://www.google.com/search?q=${encoded}+대중교통+요금`;
  $("foodInfoLink").href = `https://www.google.com/search?q=${encoded}+맛집+현지음식`;
  $("attractionInfoLink").href = `https://www.google.com/search?q=${encoded}+관광지+입장료+공식`;
}

let estimatedHotelRate = null;

function estimateBudget() {
  if (!trip.destination) return;

  const tier = getDestinationTier(trip.destination);
  const type = currentStyle?.type || "balance";

  const multiplier = {
    worker:1,
    luxury:1.35,
    explorer:0.9,
    mood:1.08,
    balance:1,
    spontaneous:1.05,
    local:0.88,
    activity:1.15
  }[type];

  const rates = {
    europe:{flight:1050000,hotel:185000,transport:18000,food:55000,attraction:28000},
    america:{flight:1450000,hotel:210000,transport:22000,food:65000,attraction:32000},
    oceania:{flight:1050000,hotel:175000,transport:18000,food:50000,attraction:25000},
    southeast:{flight:430000,hotel:85000,transport:9000,food:23000,attraction:18000},
    eastasia:{flight:420000,hotel:125000,transport:12000,food:35000,attraction:20000},
    other:{flight:650000,hotel:120000,transport:13000,food:35000,attraction:20000}
  }[tier];

  const people = Math.max(1, Number($("peopleCount").value) || 1);
  const rooms = Math.ceil(people / 2);

  estimatedHotelRate = Math.round(rates.hotel * multiplier);

  // 항공권은 1인 기준으로 입력
  $("flightCost").value = rates.flight;

  // 숙박은 2명당 객실 1개로 계산
  $("hotelCost").value = estimatedHotelRate * trip.nights * rooms;

  // 교통비·식비·관광비는 1인 기준으로 입력
  $("transportCost").value = Math.round(rates.transport * trip.days);
  $("foodCost").value = Math.round(rates.food * trip.days * multiplier);
  $("etcCost").value = Math.round(rates.attraction * trip.days * multiplier);

  $("estimateDescription").textContent =
    `${trip.destination} · ${trip.days}일 ${trip.nights}박 · ${people}명 · 숙박 ${rooms}실 기준`;

  const basis = {
    europe:"유럽 일반 도시 기준 1인 왕복 항공 105만 원, 객실 1개 1박 18.5만 원, 1인 교통 하루 1.8만 원, 1인 식비 하루 5.5만 원, 1인 관광 하루 2.8만 원을 가정했습니다.",
    america:"북미·멕시코 기준 1인 왕복 항공 145만 원, 객실 1개 1박 21만 원, 1인 교통 하루 2.2만 원, 1인 식비 하루 6.5만 원, 1인 관광 하루 3.2만 원을 가정했습니다.",
    oceania:"오세아니아 기준 1인 왕복 항공 105만 원, 객실 1개 1박 17.5만 원, 1인 교통 하루 1.8만 원, 1인 식비 하루 5만 원, 1인 관광 하루 2.5만 원을 가정했습니다.",
    southeast:"동남아시아 기준 1인 왕복 항공 43만 원, 객실 1개 1박 8.5만 원, 1인 교통 하루 9천 원, 1인 식비 하루 2.3만 원, 1인 관광 하루 1.8만 원을 가정했습니다.",
    eastasia:"동아시아 기준 1인 왕복 항공 42만 원, 객실 1개 1박 12.5만 원, 1인 교통 하루 1.2만 원, 1인 식비 하루 3.5만 원, 1인 관광 하루 2만 원을 가정했습니다.",
    other:"기타 지역 기준 1인 왕복 항공 65만 원, 객실 1개 1박 12만 원, 1인 교통 하루 1.3만 원, 1인 식비 하루 3.5만 원, 1인 관광 하루 2만 원을 가정했습니다."
  }[tier];

  $("budgetBasis").textContent =
    `산출 기준: ${basis}
    항공·교통·식비·관광비는 1인 기준 금액에 인원수를 곱하고,
    숙박은 2명당 객실 1개(1~2명 1실, 3~4명 2실)로 계산했습니다.
    여행 스타일에 따라 숙박·식비·관광비에 ${multiplier}배를 적용했습니다.
    실시간 조회 가격이 아닌 개발용 예시 단가이며,
    출발 도시·시즌·예약 시점·숙소 등급에 따라 달라집니다.`;

  updateBudgetSearchLinks();
  calculateBudget();
}

$("estimateButton").onclick = estimateBudget;

function renderExtraCosts() {
  $("extraCosts").innerHTML = "";

  extraCosts.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "extra-row";

    const name = document.createElement("input");
    name.placeholder = "항목명";
    name.value = item.name;

    const amount = document.createElement("input");
    amount.type = "number";
    amount.min = "0";
    amount.placeholder = "금액";
    amount.value = item.amount;

    const remove = document.createElement("button");
    remove.className = "delete-button";
    remove.textContent = "삭제";

    name.oninput = () => item.name = name.value;
    amount.oninput = () => item.amount = Number(amount.value);

    remove.onclick = () => {
      extraCosts.splice(index, 1);
      renderExtraCosts();
      calculateBudget();
    };

    row.append(name, amount, remove);
    $("extraCosts").append(row);
  });
}

$("addCostButton").onclick = () => {
  extraCosts.push({ name:"", amount:0 });
  renderExtraCosts();
};

function calculateBudget() {
  const people = Math.max(1, Number($("peopleCount").value) || 1);

  // 항공권·교통·식비·관광비는 1인 기준 금액 × 인원수
  const flight = Math.max(0, Number($("flightCost").value) || 0) * people;
  const transport = Math.max(0, Number($("transportCost").value) || 0) * people;
  const food = Math.max(0, Number($("foodCost").value) || 0) * people;
  const attraction = Math.max(0, Number($("etcCost").value) || 0) * people;

  // 숙박비는 객실 수가 반영된 전체 금액
  const hotel = Math.max(0, Number($("hotelCost").value) || 0);

  // 추가 지출은 여행 전체 합계
  const extra = extraCosts.reduce(
    (sum, item) => sum + Math.max(0, Number(item.amount) || 0),
    0
  );

  const total = flight + hotel + transport + food + attraction + extra;

  $("budgetResult").textContent = `${total.toLocaleString("ko-KR")}원`;

  $("perPersonResult").textContent =
    `1인당 ${(total / people).toLocaleString("ko-KR", {
      maximumFractionDigits:0
    })}원`;

  return {
    total,
    people,
    perPerson:Math.round(total / people),
    breakdown:{ flight, hotel, transport, food, attraction, extra }
  };
}

// 인원수를 바꾸면 숙박 객실 수와 전체 예산을 다시 계산
$("peopleCount").addEventListener("input", () => {
  if (estimatedHotelRate !== null && trip.nights) {
    const people = Math.max(1, Number($("peopleCount").value) || 1);
    const rooms = Math.ceil(people / 2);
    $("hotelCost").value = estimatedHotelRate * trip.nights * rooms;
  }

  calculateBudget();
});

// 숙박비를 직접 수정하면 자동 객실 계산을 중단
$("hotelCost").addEventListener("input", () => {
  estimatedHotelRate = null;
});

$("calculateBudgetButton").onclick = calculateBudget;

// 저장 데이터
function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function saveTrip() {
  const budget = calculateBudget();
  const trips = readStorage("tripPlanTrips");

  trips.push({
    id:Date.now(),
    destination:trip.destination,
    startDate:trip.startDate,
    endDate:trip.endDate,
    days:trip.days,
    nights:trip.nights,
    itinerary:itineraryData,
    budget,
    costs:{
      flight:Number($("flightCost").value) || 0,
      hotel:Number($("hotelCost").value) || 0,
      transport:Number($("transportCost").value) || 0,
      food:Number($("foodCost").value) || 0,
      etc:Number($("etcCost").value) || 0,
      extra:extraCosts
    },
    style:currentStyle?.name || "미설정"
  });

  writeStorage("tripPlanTrips", trips);
  alert("여행 계획을 저장했어요!");
  renderSaved();
}

$("saveTripButton").onclick = saveTrip;

$("saveStyleResultButton").onclick = () => {
  if (!currentStyle) return;

  const styles = readStorage("tripPlanStyles");
  styles.push({ id:Date.now(), ...currentStyle });
  writeStorage("tripPlanStyles", styles);

  alert("여행 스타일 결과를 저장했어요!");
};

function renderSaved() {
  const trips = readStorage("tripPlanTrips");
  const styles = readStorage("tripPlanStyles");

  $("savedTrips").innerHTML = "";
  $("savedStyles").innerHTML = "";

  if (!trips.length) {
    $("savedTrips").innerHTML =
      '<p class="empty-message">아직 저장된 여행 계획이 없어요.</p>';
  }

  trips.forEach(item => {
    const card = document.createElement("article");
    card.className = "saved-card";

    const title = document.createElement("h3");
    title.textContent = `✈ ${item.destination}`;

    const details = document.createElement("p");
    details.textContent =
      `${item.startDate} ~ ${item.endDate} · ${item.days}일 ${item.nights}박`;

    const budget = document.createElement("p");
    budget.textContent =
      `예상 총액: ${(item.budget?.total || 0).toLocaleString()}원`;

    const style = document.createElement("p");
    style.textContent = `여행 스타일: ${item.style}`;

    const remove = document.createElement("button");
    remove.className = "danger-button";
    remove.textContent = "이 여행 삭제";

    remove.onclick = () => {
      if (!confirm("이 여행 계획을 삭제할까요?")) return;

      writeStorage(
        "tripPlanTrips",
        readStorage("tripPlanTrips").filter(x => x.id !== item.id)
      );

      renderSaved();
    };

    card.append(title, details, budget, style, remove);
    $("savedTrips").append(card);
  });

  if (!styles.length) {
    $("savedStyles").innerHTML =
      '<p class="empty-message">아직 저장된 여행 스타일 결과가 없어요.</p>';
  }

  styles.forEach(item => {
    const card = document.createElement("article");
    card.className = "saved-card";

    const title = document.createElement("h3");
    title.textContent = `${item.emoji} ${item.name}`;

    const tagline = document.createElement("p");
    tagline.textContent = item.tagline;

    const remove = document.createElement("button");
    remove.className = "danger-button";
    remove.textContent = "결과 삭제";

    remove.onclick = () => {
      if (!confirm("이 결과를 삭제할까요?")) return;

      writeStorage(
        "tripPlanStyles",
        readStorage("tripPlanStyles").filter(x => x.id !== item.id)
      );

      renderSaved();
    };

    card.append(title, tagline, remove);
    $("savedStyles").append(card);
  });

  showPage("savedPage");
}

$("clearAllButton").onclick = () => {
  if (!confirm("저장된 여행 계획과 스타일 결과를 모두 삭제할까요?")) return;

  localStorage.removeItem("tripPlanTrips");
  localStorage.removeItem("tripPlanStyles");
  renderSaved();
};

$("budgetBackButton").onclick = () => showPage("itineraryPage");