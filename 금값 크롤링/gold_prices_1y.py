import urllib.request
import json
from datetime import datetime, timedelta

def get_gold_prices_1y():
    url = "https://koreagoldx.co.kr/api/price/chart/list"
    
    # Calculate dates: today and 1 year ago
    end_date = datetime.now()
    start_date = end_date - timedelta(days=365)
    
    data_date_start = start_date.strftime("%Y.%m.%d")
    data_date_end = end_date.strftime("%Y.%m.%d")
    
    payload = {
        "srchDt": "1Y",
        "type": "Au",
        "dataDateStart": data_date_start,
        "dataDateEnd": data_date_end
    }
    
    headers = {
        "User-Agent": "Mozilla/5.0",
        "Content-Type": "application/json; charset=utf-8",
        "Referer": "https://koreagoldx.co.kr/price/gold"
    }

    try:
        print(f"Fetching gold prices from {data_date_start} to {data_date_end}...")
        
        data = json.dumps(payload).encode('utf-8')
        req = urllib.request.Request(url, data=data, headers=headers)
        
        with urllib.request.urlopen(req) as response:
            res_body = response.read().decode('utf-8')
            data = json.loads(res_body)
        
        if 'list' in data and len(data['list']) > 0:
            print(f"Successfully retrieved {len(data['list'])} records.")
            print("-" * 65)
            print(f"{'Date':<15} | {'Buy (Pure Gold)':<20} | {'Sell (Pure Gold)':<20}")
            print("-" * 65)
            
            # Print the first 5 and last 5 records
            records = data['list']
            for item in records[:5]:
                print(f"{item.get('date', ''):<15} | {int(item.get('s_pure', 0)):<20,d} | {int(item.get('p_pure', 0)):<20,d}")
            
            print("...")
            
            for item in records[-5:]:
                print(f"{item.get('date', ''):<15} | {int(item.get('s_pure', 0)):<20,d} | {int(item.get('p_pure', 0)):<20,d}")
            print("-" * 65)
            
            return records
        else:
            print("No data found or unexpected response format.")
            print(data)
            return None
            
    except Exception as e:
        print(f"Error fetching data: {e}")
        return None

if __name__ == "__main__":
    records = get_gold_prices_1y()
    
    # Example of saving to a CSV file
    if records:
        import csv
        csv_filename = "gold_prices_1y.csv"
        with open(csv_filename, 'w', newline='', encoding='utf-8-sig') as f:
            writer = csv.writer(f)
            writer.writerow(['Date', 'Buy_Pure_Gold', 'Sell_Pure_Gold', 'Sell_18K', 'Sell_14K'])
            for row in records:
                writer.writerow([
                    row.get('date', ''),
                    row.get('s_pure', ''),
                    row.get('p_pure', ''),
                    row.get('p_18k', ''),
                    row.get('p_14k', '')
                ])
        print(f"Data successfully saved to {csv_filename}")
