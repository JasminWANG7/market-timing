export interface MarketData {
  timestamp: string;
  composite: number;
  sp500: number;
  csi300?: number;
  vix: number;
  shanghai?: number;
  indicators: Record<string, IndicatorData>;
  history: HistoryPoint[];
}

export interface IndicatorData {
  name: string;
  value: string;
  raw?: string;
  score: number;
  weight: number;
  desc: string;
}

export interface HistoryPoint {
  date: string;
  score: number;
  close: number;
}

export interface Recommendation {
  label: string;
  emoji: string;
  color: string;
  text: string;
  stockPosition: string;
  marginPosition: string;
  leverage: string;
  keyPoints: string[];
  actions: string[];
}

let cachedData: MarketData | null = null;

export async function fetchMarketData(): Promise<MarketData> {
  if (cachedData) return cachedData;
  // 根据URL决定加载哪个数据文件
  const isAShare = window.location.pathname.includes('a');
  const dataFile = isAShare ? 'a_market_data.json' : 'market_data.json';
  const response = await fetch('/' + dataFile + '?v=' + Date.now());
  if (!response.ok) {
    throw new Error('Failed to fetch market data');
  }
  cachedData = await response.json();
  return cachedData!;
}

export function formatDate(ts: string): string {
  try {
    const d = new Date(ts + 'T00:00:00');
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${weekdays[d.getDay()]}`;
  } catch {
    return ts;
  }
}

export function getScoreColor(score: number): string {
  if (score >= 2.0) return '#22C55E';
  if (score >= 0.5) return '#84CC16';
  if (score >= -0.5) return '#EAB308';
  if (score >= -2.0) return '#F97316';
  return '#EF4444';
}

export function getScoreHexColor(score: number): string {
  return getScoreColor(score);
}

export function getScoreLabel(score: number): string {
  if (score >= 2.0) return '强烈看涨';
  if (score >= 0.5) return '看涨';
  if (score >= -0.5) return '观望';
  if (score >= -2.0) return '看跌';
  return '强烈看跌';
}

export function getRecommendation(score: number): Recommendation {
  if (score >= 2.0) {
    return {
      label: '强烈看涨',
      emoji: '🟢',
      color: '#22C55E',
      text: `综合评分${score.toFixed(2)}处于强烈看涨区间。趋势强劲，估值合理，本金全部投入并适度融资。`,
      stockPosition: '股票仓位 100%',
      marginPosition: '保证金仓位 60-100%',
      leverage: '总仓位 160-200%',
      keyPoints: [
        '趋势确认向上，技术面与基本面共振',
        '估值合理或偏低，安全边际充足',
        '本金100%投入后，再用保证金加仓60-100%',
        '总名义仓位控制在160-200%（≤1倍杠杆）',
      ],
      actions: ['本金100%买入核心资产', '融资加仓60-100%', '配置龙头ETF/强势股', '设定移动止盈'],
    };
  }
  if (score >= 0.5) {
    return {
      label: '看涨',
      emoji: '🟢',
      color: '#84CC16',
      text: `综合评分${score.toFixed(2)}处于看涨区间。趋势向好，本金满仓，适度融资。`,
      stockPosition: '股票仓位 100%',
      marginPosition: '保证金仓位 30-60%',
      leverage: '总仓位 130-160%',
      keyPoints: [
        '多数指标偏向积极，趋势确立',
        '估值略有偏高，需控制融资规模',
        '本金100%投入后，再用保证金加仓30-60%',
        '总名义仓位控制在130-160%',
      ],
      actions: ['本金100%买入', '融资加仓30-60%', '分批建仓', '设置止损'],
    };
  }
  if (score >= -0.5) {
    return {
      label: '观望',
      emoji: '🟡',
      color: '#EAB308',
      text: `综合评分${score.toFixed(2)}处于中性区间。方向不明，保留部分现金，慎用融资。`,
      stockPosition: '股票仓位 60-80%',
      marginPosition: '保证金仓位 0%',
      leverage: '总仓位 60-80%',
      keyPoints: [
        '指标信号混杂，多空因素交织',
        '估值处于历史较高水平',
        '本金只投入60-80%，保留20-40%现金',
        '不使用保证金，不融资',
      ],
      actions: ['本金投入60-80%', '保留现金不融资', '等待方向明朗', '少操作'],
    };
  }
  if (score >= -2.0) {
    return {
      label: '看跌',
      emoji: '🔴',
      color: '#F97316',
      text: `综合评分${score.toFixed(2)}处于看跌区间。估值高企，大幅减仓，清仓融资。`,
      stockPosition: '股票仓位 20-40%',
      marginPosition: '保证金仓位 0%',
      leverage: '总仓位 20-40%',
      keyPoints: [
        '多项指标发出警告信号',
        '估值处于历史极端高位',
        '大幅减仓至20-40%，清仓所有融资仓位',
        '不使用保证金，保留60-80%现金',
      ],
      actions: ['大幅减仓至20-40%', '清仓所有融资', '增持现金/短债', '考虑VIX/PUT对冲'],
    };
  }
  return {
    label: '强烈看跌',
    emoji: '🔴',
    color: '#EF4444',
    text: `综合评分${score.toFixed(2)}处于强烈看跌区间。全面看空，清仓避险。`,
    stockPosition: '股票仓位 0-10%',
    marginPosition: '保证金仓位 0%',
    leverage: '总仓位 0-10%',
    keyPoints: [
      '全面看空信号确认',
      '市场泡沫特征显著',
      '清仓或仅保留10%以下仓位',
      '全力持有现金，等待底部',
    ],
    actions: ['清仓所有股票', '保留90-100%现金', '全力持有短债/货币基金', '等待抄底时机'],
  };
}
