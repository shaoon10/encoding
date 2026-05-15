const ATPT_OFCDC_SC_CODE = "B10";
const SD_SCHUL_CODE = "7010703";

// 나이스 급식 알레르기 유발물질 정보
const ALLERGY_MAP = {
    1: '난류', 2: '우유', 3: '메밀', 4: '땅콩', 5: '대두', 6: '밀', 
    7: '고등어', 8: '게', 9: '새우', 10: '돼지고기', 11: '복숭아', 12: '토마토', 
    13: '아황산염', 14: '호두', 15: '닭고기', 16: '쇠고기', 17: '오징어', 18: '조개류', 19: '잣'
};

document.addEventListener('DOMContentLoaded', () => {
    const defaultDate = new Date();
    const datePicker = document.getElementById('datePicker');
    const searchBtn = document.getElementById('searchBtn');
    
    // Set datepicker to local today
    const yyyy = defaultDate.getFullYear();
    const mm = String(defaultDate.getMonth() + 1).padStart(2, '0');
    const dd = String(defaultDate.getDate()).padStart(2, '0');
    datePicker.value = `${yyyy}-${mm}-${dd}`;

    searchBtn.addEventListener('click', () => {
        fetchMeals(datePicker.value);
    });

    datePicker.addEventListener('keypress', (e) => {
        if(e.key === 'Enter') {
            fetchMeals(datePicker.value);
        }
    });

    // Initial fetch on page load
    fetchMeals(datePicker.value);
});

async function fetchMeals(dateString) {
    if (!dateString) return;

    const mealContainer = document.getElementById('mealContainer');
    const loading = document.getElementById('loading');
    const errorMsg = document.getElementById('error');

    // Reset UI
    mealContainer.innerHTML = '';
    mealContainer.classList.add('hidden');
    errorMsg.classList.add('hidden');
    loading.classList.remove('hidden');

    const formattedDate = dateString.replace(/-/g, '');
    const url = `https://open.neis.go.kr/hub/mealServiceDietInfo?Type=json&ATPT_OFCDC_SC_CODE=${ATPT_OFCDC_SC_CODE}&SD_SCHUL_CODE=${SD_SCHUL_CODE}&MLSV_YMD=${formattedDate}`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('네트워크 응답이 정상이 아닙니다. ('+response.status+')');
        
        const data = await response.json();
        loading.classList.add('hidden');

        if (data.RESULT && data.RESULT.CODE !== 'INFO-000') {
            showError(`API 정보를 확인해주세요: ${data.RESULT.MESSAGE}`);
            return;
        }

        if (!data.mealServiceDietInfo) {
            showError('해당 날짜의 급식 정보가 없거나 제공되지 않는 날(주말/방학 등)입니다.');
            return;
        }

        const meals = data.mealServiceDietInfo[1].row;
        renderMeals(meals);

    } catch (error) {
        loading.classList.add('hidden');
        showError('급식 정보를 불러오는 중 오류가 발생했습니다: ' + error.message);
    }
}

function renderMeals(meals) {
    const mealContainer = document.getElementById('mealContainer');
    
    meals.forEach((meal, index) => {
        const mealType = meal.MMEAL_SC_NM || '급식';
        const calories = meal.CAL_INFO || '정보 없음';
        
        // Parse dishes
        const rawDishes = meal.DDISH_NM.split('<br/>');
        const dishItems = rawDishes.map(dish => {
            // "돈육강정 (5.6.10)" 같은 데이터에서 이름과 알레르기 수치를 분리합니다
            const match = dish.match(/(.+?)\s*\(([\d\.]+)\)/);
            if (match) {
                const dishName = match[1].trim();
                const allergyNumbers = match[2].split('.');
                const allergyNames = allergyNumbers.map(n => ALLERGY_MAP[n] || n).join(', ');
                
                return `
                    <li class="meal-item">
                        <span class="dish-name">${dishName}</span>
                        <span class="allergy-info" title="알레르기 정보">(${allergyNames})</span>
                    </li>
                `;
            } else {
                return `
                    <li class="meal-item">
                        <span class="dish-name">${dish.trim()}</span>
                    </li>
                `;
            }
        }).join('');

        const card = document.createElement('div');
        card.className = 'meal-card';
        card.style.animationDelay = `${index * 0.15}s`;
        
        card.innerHTML = `
            <div class="meal-type">${mealType}</div>
            <ul class="meal-list">
                ${dishItems}
            </ul>
            <div class="calories">🔥 ${calories}</div>
        `;
        
        mealContainer.appendChild(card);
    });

    mealContainer.classList.remove('hidden');
}

function showError(message) {
    const errorMsg = document.getElementById('error');
    errorMsg.textContent = message;
    errorMsg.classList.remove('hidden');
}
