import urllib.request
import urllib.parse
import json
import datetime
import sys
import re

def get_jawoon_meal(date_str=None):
    # 서울시 교육청 코드 (B10)
    ATPT_OFCDC_SC_CODE = "B10"
    # 자운고등학교 표준학교 코드 (7010703)
    SD_SCHUL_CODE = "7010703"
    
    if not date_str:
        # 인자가 없으면 오늘 날짜를 기준으로 가져옵니다. (YYYYMMDD 형식)
        date_str = datetime.datetime.now().strftime("%Y%m%d")
        
    # 나이스 교육정보 개방 포털 API URL (급식 식단 정보)
    url = f"https://open.neis.go.kr/hub/mealServiceDietInfo?Type=json&ATPT_OFCDC_SC_CODE={ATPT_OFCDC_SC_CODE}&SD_SCHUL_CODE={SD_SCHUL_CODE}&MLSV_YMD={date_str}"
    
    try:
        req = urllib.request.Request(url)
        with urllib.request.urlopen(req) as res:
            # API 응답을 JSON 형태로 파싱 (UTF-8 인코딩)
            data = json.loads(res.read().decode('utf-8'))
            
            # 응답에 mealServiceDietInfo 키가 없으면 데이터가 없는 것 (주말/방학/급식 없는 날 등)
            if "mealServiceDietInfo" not in data:
                print(f"[알림] {date_str[:4]}년 {date_str[4:6]}월 {date_str[6:]}일의 급식 정보가 없거나, 제공되지 않는 날(주말/공휴일 등)입니다.")
                return
                
            meal_rows = data["mealServiceDietInfo"][1]["row"]
            
            for meal in meal_rows:
                meal_type = meal.get("MMEAL_SC_NM", "급식")
                calories = meal.get("CAL_INFO", "정보 없음")
                
                raw_dish = meal.get("DDISH_NM", "")
                
                # HTML <br/> 태그를 줄바꿈(\n)으로 변경합니다.
                dish_text = raw_dish.replace("<br/>", "\n")
                
                # [선택사항] 요리 이름 뒤에 붙는 알레르기 유발 물질 번호 (예: (5.6.13)) 를 정규식으로 제거하려면 아래 주석을 해제하세요.
                # dish_text = re.sub(r'\([^)]*\)', '', dish_text)
                
                print(f"========================================")
                print(f" [ {date_str[:4]}년 {date_str[4:6]}월 {date_str[6:]}일 | 자운고등학교 {meal_type} ]")
                print(f"========================================")
                print(dish_text)
                print(f"----------------------------------------")
                print(f" * 총 칼로리: {calories}")
                print(f"========================================\n")
                
    except Exception as e:
        print("[오류] 급식 정보를 가져오는 중 API 오류나 네트워크 문제가 발생했습니다:", e)

if __name__ == "__main__":
    # 사용자가 명령줄 인수(Date)를 입력했는지 확인
    # 예: python jawoon_meal.py 20260515
    if len(sys.argv) > 1:
        target_date = sys.argv[1]
        # 날짜 길이 검증
        if len(target_date) != 8 or not target_date.isdigit():
            print("[오류] 날짜 형식은 YYYYMMDD(예: 20260515)의 8자리 숫자로 입력해주세요.")
            sys.exit(1)
    else:
        target_date = None
        
    get_jawoon_meal(target_date)
