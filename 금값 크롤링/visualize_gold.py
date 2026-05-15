import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import matplotlib.dates as mdates
import os

def create_visualizations():
    # Configure matplotlib for Korean font on Windows
    plt.rcParams['font.family'] = 'Malgun Gothic'
    plt.rcParams['axes.unicode_minus'] = False
    
    # Read the data
    df = pd.read_csv('gold_prices_1y.csv')
    
    # Clean and prepare data
    df['Date'] = pd.to_datetime(df['Date'])
    
    # Handle multiple points in a day by grouping by date and taking the last value of the day
    df['Date_only'] = df['Date'].dt.date
    daily_df = df.sort_values('Date').groupby('Date_only').last().reset_index()
    daily_df['Date'] = pd.to_datetime(daily_df['Date_only'])
    
    # Set seaborn style
    sns.set_theme(style="whitegrid", rc={"font.family": "Malgun Gothic", "axes.unicode_minus": False})
    
    # 1. Historical Trend Line Chart
    plt.figure(figsize=(14, 7))
    sns.lineplot(data=daily_df, x='Date', y='Buy_Pure_Gold', label='내가 살 때 (Buy)', color='#e74c3c', linewidth=2.5)
    sns.lineplot(data=daily_df, x='Date', y='Sell_Pure_Gold', label='내가 팔 때 (Sell)', color='#3498db', linewidth=2.5)
    
    # Fill between buy and sell
    plt.fill_between(daily_df['Date'], daily_df['Sell_Pure_Gold'], daily_df['Buy_Pure_Gold'], color='#9b59b6', alpha=0.15)
    
    plt.title('최근 1년 순금 시세 추이 (3.75g 기준)', fontsize=20, fontweight='bold', pad=20)
    plt.xlabel('날짜', fontsize=14)
    plt.ylabel('가격 (원)', fontsize=14)
    plt.gca().yaxis.set_major_formatter(plt.FuncFormatter(lambda x, p: format(int(x), ',')))
    plt.legend(fontsize=12)
    plt.tight_layout()
    plt.savefig('gold_price_trend.png', dpi=300, facecolor='white')
    plt.close()
    
    # 2. Moving Average Chart (Sell Price)
    daily_df['MA_20'] = daily_df['Sell_Pure_Gold'].rolling(window=20).mean()
    daily_df['MA_60'] = daily_df['Sell_Pure_Gold'].rolling(window=60).mean()
    
    plt.figure(figsize=(14, 7))
    sns.lineplot(data=daily_df, x='Date', y='Sell_Pure_Gold', label='일별 시세 (팔 때)', color='#95a5a6', alpha=0.6)
    sns.lineplot(data=daily_df, x='Date', y='MA_20', label='20일 이동평균', color='#f39c12', linewidth=2.5)
    sns.lineplot(data=daily_df, x='Date', y='MA_60', label='60일 이동평균', color='#c0392b', linewidth=2.5)
    
    plt.title('금 시세 20일 / 60일 이동평균선', fontsize=20, fontweight='bold', pad=20)
    plt.xlabel('날짜', fontsize=14)
    plt.ylabel('가격 (원)', fontsize=14)
    plt.gca().yaxis.set_major_formatter(plt.FuncFormatter(lambda x, p: format(int(x), ',')))
    plt.legend(fontsize=12)
    plt.tight_layout()
    plt.savefig('gold_price_ma.png', dpi=300, facecolor='white')
    plt.close()
    
    # 3. Price Distribution (Histogram + KDE)
    plt.figure(figsize=(14, 7))
    sns.histplot(daily_df['Buy_Pure_Gold'], kde=True, color='#e74c3c', label='내가 살 때', binwidth=5000, alpha=0.5, line_kws={'linewidth': 2})
    sns.histplot(daily_df['Sell_Pure_Gold'], kde=True, color='#3498db', label='내가 팔 때', binwidth=5000, alpha=0.5, line_kws={'linewidth': 2})
    
    plt.title('최근 1년 금 시세 분포도', fontsize=20, fontweight='bold', pad=20)
    plt.xlabel('가격 (원)', fontsize=14)
    plt.ylabel('빈도 (일)', fontsize=14)
    plt.gca().xaxis.set_major_formatter(plt.FuncFormatter(lambda x, p: format(int(x), ',')))
    plt.legend(fontsize=12)
    plt.tight_layout()
    plt.savefig('gold_price_dist.png', dpi=300, facecolor='white')
    plt.close()

    print("Successfully generated visualization images:")
    print("1. gold_price_trend.png (추이 그래프)")
    print("2. gold_price_ma.png (이동평균선)")
    print("3. gold_price_dist.png (시세 분포도)")

if __name__ == "__main__":
    if not os.path.exists('gold_prices_1y.csv'):
        print("Error: gold_prices_1y.csv not found!")
    else:
        create_visualizations()
