// ==============================
// HTML 요소 가져오기
// ==============================

const startButton = document.getElementById("startButton");

const homePage = document.getElementById("homePage");
const planPage = document.getElementById("planPage");

const nextButton = document.getElementById("nextButton");

const destinationInput =
    document.getElementById("destination");

const startDateInput =
    document.getElementById("startDate");

const endDateInput =
    document.getElementById("endDate");

const result =
    document.getElementById("result");


// 일정 관련 요소
const saveItineraryButton =
    document.getElementById("saveItineraryButton");

const savedItinerary =
    document.getElementById("savedItinerary");


// 예산 관련 요소
const budgetPage =
    document.getElementById("budgetPage");

const hotelCostInput =
    document.getElementById("hotelCost");

const transportCostInput =
    document.getElementById("transportCost");

const foodCostInput =
    document.getElementById("foodCost");

const etcCostInput =
    document.getElementById("etcCost");

const peopleCountInput =
    document.getElementById("peopleCount");

const calculateBudgetButton =
    document.getElementById("calculateBudgetButton");

const budgetResult =
    document.getElementById("budgetResult");

const addCostButton =
    document.getElementById("addCostButton");

const extraCosts =
    document.getElementById("extraCosts");

const goToBudgetButton =
    document.getElementById("goToBudgetButton");


// ==============================
// 여행 일정 데이터를 저장할 배열
// ==============================

let itineraryData = [];


// ==============================
// 시작 버튼
// ==============================

startButton.addEventListener("click", function () {

    // 시작 화면 숨기기
    homePage.style.display = "none";

    // 여행 정보 입력 화면 보여주기
    planPage.style.display = "block";
});


// ==============================
// 다음 버튼
// ==============================

nextButton.addEventListener("click", function () {

    // 입력값 가져오기
    const destination =
        destinationInput.value.trim();

    const startDate =
        startDateInput.value;

    const endDate =
        endDateInput.value;


    // 여행지 입력 확인
    if (destination === "") {

        result.textContent =
            "여행지를 입력해주세요!";

        return;
    }


    // 날짜 입력 확인
    if (startDate === "" || endDate === "") {

        result.textContent =
            "여행 날짜를 입력해주세요!";

        return;
    }


    // 문자열을 날짜로 변환
    const start =
        new Date(startDate);

    const end =
        new Date(endDate);


    // 두 날짜의 차이 계산
    const difference =
        end - start;


    // 밀리초를 일수로 변환 + 시작일 포함
    const travelDays =
        difference / (1000 * 60 * 60 * 24) + 1;


    // 날짜 순서 확인
    if (travelDays <= 0) {

        result.textContent =
            "종료일은 시작일보다 빠를 수 없어요!";

        return;
    }


    // 여행 정보 출력
    result.textContent =
        "✈️ " +
        destination +
        " 여행은 총 " +
        travelDays +
        "일이에요!";


    // 일정 화면 가져오기
    const itineraryPage =
        document.getElementById("itineraryPage");


    // 일정 화면 보여주기
    itineraryPage.style.display = "block";


    // 일정이 들어갈 공간 가져오기
    const itinerary =
        document.getElementById("itinerary");


    // 기존 일정 내용 비우기
    itinerary.innerHTML = "";


    // 여행 일수만큼 DAY 만들기
    for (let i = 1; i <= travelDays; i++) {

        // DAY별 공간 만들기
        const dayContainer =
            document.createElement("div");


        // DAY 제목 만들기
        const day =
            document.createElement("h3");

        day.textContent =
            "DAY " + i;


        // 시간 입력칸 만들기
        const timeInput =
            document.createElement("input");

        timeInput.type = "time";


        // 장소 입력칸 만들기
        const placeInput =
            document.createElement("input");

        placeInput.type = "text";
        placeInput.placeholder =
            "장소를 입력하세요";


        // 일정 추가 버튼
        const addButton =
            document.createElement("button");

        addButton.textContent =
            "+ 일정 추가";


        // 일정 삭제 버튼
        const deleteButton =
            document.createElement("button");

        deleteButton.textContent =
            "삭제";


        // 첫 번째 일정 삭제
        deleteButton.addEventListener(
            "click",
            function () {

                timeInput.remove();
                placeInput.remove();
                deleteButton.remove();
            }
        );


        // 일정 추가 기능
        addButton.addEventListener(
            "click",
            function () {

                // 새로운 시간 입력칸
                const newTimeInput =
                    document.createElement("input");

                newTimeInput.type = "time";


                // 새로운 장소 입력칸
                const newPlaceInput =
                    document.createElement("input");

                newPlaceInput.type = "text";

                newPlaceInput.placeholder =
                    "장소를 입력하세요";


                // 새로운 삭제 버튼
                const newDeleteButton =
                    document.createElement("button");

                newDeleteButton.textContent =
                    "삭제";


                // 새로운 일정 삭제
                newDeleteButton.addEventListener(
                    "click",
                    function () {

                        newTimeInput.remove();
                        newPlaceInput.remove();
                        newDeleteButton.remove();
                    }
                );


                // 새로운 일정 추가
                dayContainer.appendChild(
                    newTimeInput
                );

                dayContainer.appendChild(
                    newPlaceInput
                );

                dayContainer.appendChild(
                    newDeleteButton
                );
            }
        );


        // DAY와 첫 번째 일정 추가
        dayContainer.appendChild(day);

        dayContainer.appendChild(
            timeInput
        );

        dayContainer.appendChild(
            placeInput
        );

        dayContainer.appendChild(
            addButton
        );

        dayContainer.appendChild(
            deleteButton
        );


        // DAY를 전체 일정에 추가
        itinerary.appendChild(
            dayContainer
        );
    }
});


// ==============================
// 일정 저장 버튼
// ==============================

saveItineraryButton.addEventListener(
    "click",
    function () {

        // 기존 일정 데이터 비우기
        itineraryData = [];


        // 모든 DAY 공간 가져오기
        const dayContainers =
            document.querySelectorAll(
                "#itinerary > div"
            );


        // DAY별 일정 확인
        dayContainers.forEach(
            function (dayContainer, index) {

                // 해당 DAY의 입력칸 가져오기
                const inputs =
                    dayContainer.querySelectorAll(
                        "input"
                    );


                // 일정 하나씩 저장
                for (
                    let i = 0;
                    i < inputs.length;
                    i += 2
                ) {

                    const time =
                        inputs[i].value;

                    const place =
                        inputs[i + 1].value;


                    // 일정 하나를 객체로 만들기
                    const schedule = {

                        day: index + 1,

                        time: time,

                        place: place
                    };


                    // 배열에 일정 추가
                    itineraryData.push(
                        schedule
                    );
                }
            }
        );


        // 저장된 일정을 화면에 표시
        savedItinerary.innerHTML = "";


        let currentDay = 0;


        itineraryData.forEach(
            function (schedule) {

                // 새로운 DAY가 시작되면 제목 만들기
                if (
                    schedule.day !== currentDay
                ) {

                    const dayTitle =
                        document.createElement("h3");

                    dayTitle.textContent =
                        "DAY " + schedule.day;


                    savedItinerary.appendChild(
                        dayTitle
                    );


                    currentDay =
                        schedule.day;
                }


                // 일정 한 줄 만들기
                const scheduleText =
                    document.createElement("p");


                scheduleText.textContent =
                    schedule.time +
                    "  " +
                    schedule.place;


                savedItinerary.appendChild(
                    scheduleText
                );
            }
        );


        console.log(itineraryData);

        alert("일정이 저장되었습니다!");
    }
);


// ==============================
// 예산 페이지로 이동
// ==============================

goToBudgetButton.addEventListener(
    "click",
    function () {

        const itineraryPage =
            document.getElementById(
                "itineraryPage"
            );


        // 일정 페이지 숨기기
        itineraryPage.style.display = "none";


        // 예산 페이지 보여주기
        budgetPage.style.display = "block";
    }
);


// ==============================
// 추가 비용 항목 만들기
// ==============================

addCostButton.addEventListener(
    "click",
    function () {

        // 비용 이름 입력칸
        const nameInput =
            document.createElement("input");

        nameInput.type = "text";

        nameInput.placeholder =
            "항목 이름";


        // 비용 입력칸
        const costInput =
            document.createElement("input");

        costInput.type = "number";

        costInput.placeholder =
            "금액";


        // 삭제 버튼
        const deleteButton =
            document.createElement("button");

        deleteButton.textContent =
            "삭제";


        // 한 비용 항목을 담을 공간
        const costRow =
            document.createElement("div");


        // 만든 요소들을 한 줄에 추가
        costRow.appendChild(
            nameInput
        );

        costRow.appendChild(
            costInput
        );

        costRow.appendChild(
            deleteButton
        );


        // 화면에 추가
        extraCosts.appendChild(
            costRow
        );


        // 삭제 기능
        deleteButton.addEventListener(
            "click",
            function () {

                costRow.remove();
            }
        );
    }
);


// ==============================
// 예산 계산
// ==============================

calculateBudgetButton.addEventListener(
    "click",
    function () {

        // 기본 비용 가져오기
        const hotelCost =
            Number(
                hotelCostInput.value
            );

        const transportCost =
            Number(
                transportCostInput.value
            );

        const foodCost =
            Number(
                foodCostInput.value
            );

        const etcCost =
            Number(
                etcCostInput.value
            );


        // 기본 비용 합계
        let totalCost =
            hotelCost +
            transportCost +
            foodCost +
            etcCost;


        // 추가 비용 가져오기
        const extraCostInputs =
            extraCosts.querySelectorAll(
                "input[type='number']"
            );


        // 추가 비용을 총액에 더하기
        extraCostInputs.forEach(
            function (input) {

                const extraCost =
                    Number(input.value);


                if (!isNaN(extraCost)) {

                    totalCost += extraCost;
                }
            }
        );


        // 여행 인원 가져오기
        const peopleCount =
            Number(
                peopleCountInput.value
            );


        // 여행 인원 확인
        if (peopleCount < 1) {

            budgetResult.textContent =
                "여행 인원을 1명 이상 입력해주세요!";

            return;
        }


        // 1인당 비용 계산
        const perPersonCost =
            totalCost / peopleCount;


        // 총 예산과 1인당 비용 출력
        budgetResult.textContent =
            "💰 총 여행 예산: " +
            totalCost.toLocaleString() +
            "원 / 1인당: " +
            perPersonCost.toLocaleString() +
            "원";
    }
);