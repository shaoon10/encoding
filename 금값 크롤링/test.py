import urllib.request
import re

url = "https://koreagoldx.co.kr/price/gold"
headers = {'User-Agent': 'Mozilla/5.0'}
req = urllib.request.Request(url, headers=headers)
html = urllib.request.urlopen(req).read().decode('utf-8')

scripts = re.findall(r'<script.*?>\s*(.*?)\s*</script>', html, re.DOTALL)
for idx, script in enumerate(scripts):
    if '/api/price/chart/list' in script:
        print(f"--- Script {idx} ---")
        print(script.strip())
