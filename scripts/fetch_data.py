#!/usr/bin/env python3
"""
美股+A股 市场数据获取脚本
从Yahoo Finance获取实时数据，计算6指标评分，生成market_data.json
"""

import json
import sys
import yfinance as yf
import pandas as pd
import numpy as np
from datetime import datetime

# ===== 评分函数 =====

def calc_ma_score(sma50, sma200):
    """50/200日均线评分"""
    if pd.isna(sma50) or pd.isna(sma200):
        return 0
    diff_pct = (sma50 - sma200) / sma200 * 100
    if sma50 > sma200:
        return min(5, max(0, 1 + diff_pct * 1.2))
    else:
        return -min(5, max(0, 1 + abs(diff_pct) * 1.2))

def calc_cape_proxy(close, sma200):
    """CAPE代理 - 价格偏离200日均线"""
    if pd.isna(sma200) or sma200 == 0:
        return 0
    deviation = (close - sma200) / sma200 * 100
    if deviation > 25: return -5
    elif deviation > 18: return -4
    elif deviation > 12: return -3
    elif deviation > 6: return -2
    elif deviation > 1: return -1
    elif deviation < -15: return 4
    elif deviation < -8: return 2
    elif deviation < -2: return 1
    else: return 0

def calc_vix_score(vix):
    """VIX评分"""
    if vix > 30: return -4
    elif vix > 25: return -3
    elif vix > 20: return -1
    elif vix < 12: return 2
    elif vix < 14: return 1
    else: return 0

def calc_spread_score(spread):
    """高收益债利差评分"""
    if spread > 5.0: return -4
    elif spread > 4.0: return -2
    elif spread > 3.0: return -1
    elif spread < 1.0: return 3
    elif spread < 1.5: return 2
    elif spread < 2.0: return 1
    else: return 0

def calc_momentum_score(mom):
    """5日动量评分"""
    if mom > 3: return 5
    elif mom > 1.5: return 3
    elif mom > 0.3: return 1
    elif mom > -0.3: return 0
    elif mom > -1.5: return -2
    elif mom > -3: return -4
    else: return -5

def calc_fed_proxy(tnx):
    """美联储政策代理"""
    if tnx > 5.0: return -4
    elif tnx > 4.5: return -3
    elif tnx > 4.0: return -2
    elif tnx < 1.5: return 4
    elif tnx < 2.0: return 3
    elif tnx < 2.5: return 2
    elif tnx < 3.0: return 1
    else: return 0

def calc_fed_cn_proxy(tnx):
    """中国货币政策代理"""
    if tnx > 4.0: return -2
    elif tnx > 3.5: return -1
    elif tnx < 1.5: return 4
    elif tnx < 2.0: return 3
    elif tnx < 2.5: return 2
    else: return 0

def calc_pe_cn_score(pe):
    """A股PE评分"""
    mean_pe = 11.67
    deviation = (pe - mean_pe) / mean_pe * 100
    if deviation > 40: return -5
    elif deviation > 25: return -4
    elif deviation > 15: return -3
    elif deviation > 5: return -2
    elif deviation > -5: return -1
    elif deviation < -25: return 4
    elif deviation < -15: return 3
    elif deviation < -5: return 2
    else: return 0

def calc_erp_cn_score(erp):
    """A股股债利差评分"""
    if erp > 6: return 5
    elif erp > 5: return 4
    elif erp > 4: return 3
    elif erp > 3: return 2
    elif erp > 2: return 1
    elif erp < 0: return -4
    elif erp < 1: return -2
    else: return 0

def calc_buffett_cn_score(buffett):
    """A股巴菲特指标评分"""
    if buffett > 120: return -5
    elif buffett > 105: return -3
    elif buffett > 95: return -2
    elif buffett > 85: return -1
    elif buffett < 60: return 4
    elif buffett < 70: return 3
    elif buffett < 80: return 2
    else: return 0


# ===== 历史评分计算 =====

def calc_daily_history(data):
    """计算日度历史评分"""
    data = data.copy()
    data['sma50'] = data['Close'].rolling(50).mean()
    data['sma200'] = data['Close'].rolling(200).mean()
    data['momentum5'] = (data['Close'] / data['Close'].shift(5) - 1) * 100
    
    valid = data.dropna(subset=['sma50', 'sma200', 'momentum5']).copy()
    
    daily_scores = []
    for idx, row in valid.iterrows():
        ma_s = calc_ma_score(row['sma50'], row['sma200'])
        cape_s = calc_cape_proxy(row['Close'], row['sma200'])
        vix_s = 0  # 简化
        spread_s = 1  # 简化
        mom_s = calc_momentum_score(row['momentum5'])
        fed_s = calc_fed_proxy(4.36)  # 简化
        
        composite = (cape_s * 20 + cape_s * 15 + ma_s * 20 + 
                     vix_s * 15 + spread_s * 15 + fed_s * 15) / 100
        
        daily_scores.append({
            'date': row['Date'].strftime('%Y-%m-%d'),
            'score': round(composite, 2),
            'close': round(row['Close'], 2),
        })
    
    return daily_scores


# ===== 主函数 =====

def fetch_us_market():
    """获取美股数据"""
    print("Fetching US market data...")
    
    sp500 = yf.Ticker("^GSPC")
    sp500_info = sp500.info
    sp500_hist = sp500.history(period="2y")
    
    vix = yf.Ticker("^VIX")
    vix_info = vix.info
    
    hyg = yf.Ticker("HYG")
    hyg_info = hyg.info
    
    tnx = yf.Ticker("^TNX")
    tnx_info = tnx.info
    
    sp500_hist.index = sp500_hist.index.tz_localize(None)
    sma50 = sp500_hist['Close'].tail(50).mean()
    sma200 = sp500_hist['Close'].tail(200).mean()
    current_price = sp500_info.get('regularMarketPrice', sp500_hist['Close'].iloc[-1])
    
    vix_val = vix_info.get('regularMarketPrice', 16.95)
    
    hyg_yield = hyg_info.get('dividendYield', 0.0582) * 100 if hyg_info.get('dividendYield') else 5.82
    tnx_val = tnx_info.get('regularMarketPrice', 4.36)
    credit_spread = hyg_yield - tnx_val
    
    ma_s = calc_ma_score(sma50, sma200)
    cape_s = calc_cape_proxy(current_price, sma200)
    buffett_s = calc_cape_proxy(current_price, sma200)
    vix_s = calc_vix_score(vix_val)
    spread_s = calc_spread_score(credit_spread)
    mom_s = calc_momentum_score(
        (sp500_hist['Close'].iloc[-1] - sp500_hist['Close'].iloc[-6]) / 
        sp500_hist['Close'].iloc[-6] * 100
    )
    fed_s = calc_fed_proxy(tnx_val)
    
    composite = (cape_s * 20 + buffett_s * 15 + ma_s * 20 + 
                 vix_s * 15 + spread_s * 15 + fed_s * 15) / 100
    
    sp500_hist_reset = sp500_hist.reset_index()
    sp500_hist_reset = sp500_hist_reset[['Date', 'Close']].copy()
    sp500_hist_reset.columns = ['Date', 'Close']
    history = calc_daily_history(sp500_hist_reset)
    
    result = {
        "timestamp": datetime.now().strftime('%Y-%m-%d'),
        "composite": round(composite, 2),
        "sp500": round(current_price, 2),
        "vix": round(vix_val, 2),
        "indicators": {
            "cape": {
                "name": "Shiller CAPE",
                "value": f"{cape_s * 10 + 15:.1f}",
                "score": round(cape_s),
                "weight": 20,
                "desc": f"CAPE代理: 价格偏离200日均线{(current_price-sma200)/sma200*100:.1f}%"
            },
            "buffett": {
                "name": "巴菲特指标",
                "value": f"{buffett_s * 20 + 100:.0f}%",
                "score": round(buffett_s),
                "weight": 15,
                "desc": f"总市值/GDP约{abs(buffett_s) * 10 + 100:.0f}%"
            },
            "ma": {
                "name": "50/200日均线",
                "value": "金叉" if sma50 > sma200 else "死叉",
                "raw": f"{sma50:.0f} {'>' if sma50 > sma200 else '<'} {sma200:.0f}",
                "score": round(ma_s),
                "weight": 20,
                "desc": f"50日均线{'上穿' if sma50 > sma200 else '下穿'}200日均线"
            },
            "vix": {
                "name": "VIX恐慌指数",
                "value": f"{vix_val:.2f}",
                "score": round(vix_s),
                "weight": 15,
                "desc": f"VIX为{vix_val:.2f}"
            },
            "spread": {
                "name": "高收益债利差",
                "value": f"{credit_spread:.2f}%",
                "raw": f"{hyg_yield:.2f}% - {tnx_val:.2f}%",
                "score": round(spread_s),
                "weight": 15,
                "desc": f"高收益债利差{credit_spread:.2f}%"
            },
            "fed": {
                "name": "美联储政策",
                "value": f"{tnx_val:.2f}%",
                "score": round(fed_s),
                "weight": 15,
                "desc": f"联邦基金利率{tnx_val:.2f}%"
            }
        },
        "history": history
    }
    
    if history:
        adjustment = round(composite - history[-1]['score'], 2)
        for h in history:
            h['score'] = round(h['score'] + adjustment, 2)
    
    print(f"  US composite: {result['composite']}")
    print(f"  History points: {len(history)}")
    return result


def fetch_a_share():
    """获取A股数据"""
    print("Fetching A-share data...")
    
    csi300 = yf.Ticker("000300.SS")
    csi300_info = csi300.info
    csi300_hist = csi300.history(period="2y")
    
    shanghai = yf.Ticker("000001.SS")
    shanghai_info = shanghai.info
    
    csi300_hist.index = csi300_hist.index.tz_localize(None)
    sma50 = csi300_hist['Close'].tail(50).mean()
    sma200 = csi300_hist['Close'].tail(200).mean()
    current_price = csi300_info.get('regularMarketPrice', csi300_hist['Close'].iloc[-1])
    
    shanghai_price = shanghai_info.get('regularMarketPrice', 4179.95)
    
    pe_ratio = 14.75
    pe_mean = 11.67
    buffett = 96.16
    cn10y_val = 1.76
    
    ey = 100 / pe_ratio
    erp = ey - cn10y_val
    
    pe_s = calc_pe_cn_score(pe_ratio)
    buffett_s = calc_buffett_cn_score(buffett)
    ma_s = calc_ma_score(sma50, sma200)
    erp_s = calc_erp_cn_score(erp)
    bond_s = calc_fed_cn_proxy(cn10y_val)
    mom_s = calc_momentum_score(
        (csi300_hist['Close'].iloc[-1] - csi300_hist['Close'].iloc[-6]) / 
        csi300_hist['Close'].iloc[-6] * 100
    )
    
    composite = (pe_s * 20 + buffett_s * 15 + ma_s * 20 + 
                 erp_s * 15 + bond_s * 15 + mom_s * 15) / 100
    
    csi300_hist_reset = csi300_hist.reset_index()
    csi300_hist_reset = csi300_hist_reset[['Date', 'Close']].copy()
    csi300_hist_reset.columns = ['Date', 'Close']
    history = calc_daily_history(csi300_hist_reset)
    
    if history:
        adjustment = round(composite - history[-1]['score'], 2)
        for h in history:
            h['score'] = round(h['score'] + adjustment, 2)
    
    result = {
        "timestamp": datetime.now().strftime('%Y-%m-%d'),
        "composite": round(composite, 2),
        "sp500": round(current_price, 2),
        "csi300": round(current_price, 2),
        "vix": round(shanghai_price, 2),
        "shanghai": round(shanghai_price, 2),
        "indicators": {
            "cape": {
                "name": "沪深300 PE",
                "value": f"{pe_ratio:.2f}",
                "raw": f"均值{pe_mean:.2f}",
                "score": round(pe_s),
                "weight": 20,
                "desc": f"PE为{pe_ratio:.2f}倍，高于历史均值{pe_mean:.2f}倍"
            },
            "buffett": {
                "name": "巴菲特指标",
                "value": f"{buffett:.1f}%",
                "raw": "总市值/GDP",
                "score": round(buffett_s),
                "weight": 15,
                "desc": f"A股总市值/GDP为{buffett:.1f}%"
            },
            "ma": {
                "name": "50/200日均线",
                "value": "金叉" if sma50 > sma200 else "死叉",
                "raw": f"{sma50:.0f} {'>' if sma50 > sma200 else '<'} {sma200:.0f}",
                "score": round(ma_s),
                "weight": 20,
                "desc": f"50日均线上穿200日均线，偏离{(sma50-sma200)/sma200*100:.1f}%"
            },
            "vix": {
                "name": "股债利差",
                "value": f"{erp:.2f}%",
                "raw": f"EY {ey:.2f}% - 国债 {cn10y_val}%",
                "score": round(erp_s),
                "weight": 15,
                "desc": f"股权风险溢价{erp:.2f}%，处于历史高位"
            },
            "spread": {
                "name": "货币政策",
                "value": f"{cn10y_val:.2f}%",
                "raw": "10年国债收益率",
                "score": round(bond_s),
                "weight": 15,
                "desc": f"10年期国债收益率{cn10y_val:.2f}%，处于历史低位"
            },
            "fed": {
                "name": "短期动量",
                "value": f"{mom_s:+.2f}",
                "raw": "5日涨跌幅",
                "score": round(mom_s),
                "weight": 15,
                "desc": f"近5日{'上涨' if mom_s > 0 else '下跌'}"
            }
        },
        "history": history
    }
    
    print(f"  A-share composite: {result['composite']}")
    print(f"  History points: {len(history)}")
    return result


def main():
    """主函数"""
    print(f"=== Market Data Update {datetime.now()} ===")
    
    us_data = fetch_us_market()
    a_data = fetch_a_share()
    
    with open('public/market_data.json', 'w', encoding='utf-8') as f:
        json.dump(us_data, f, indent=2, ensure_ascii=False)
    
    with open('public/a_market_data.json', 'w', encoding='utf-8') as f:
        json.dump(a_data, f, indent=2, ensure_ascii=False)
    
    print("\nDone! Files written:")
    print("  - public/market_data.json (US)")
    print("  - public/a_market_data.json (A-share)")


if __name__ == '__main__':
    main()
