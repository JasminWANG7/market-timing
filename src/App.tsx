import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/Header';
import IndicatorCard from '@/components/IndicatorCard';
import WeightControl from '@/components/WeightControl';
import HistoryChart from '@/components/HistoryChart';
import ActionPanel from '@/components/ActionPanel';
import ReferenceTable from '@/components/ReferenceTable';
import type { MarketData } from '@/data/marketData';
import { fetchMarketData, getRecommendation, getScoreColor, getScoreLabel } from '@/data/marketData';

function WarningBanner() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.05 }}
      className="px-4 sm:px-6 py-3 flex items-start gap-2.5 text-xs leading-relaxed"
      style={{
        backgroundColor: 'var(--bg-tertiary)',
        borderBottom: '1px solid var(--border-subtle)',
        color: 'var(--text-secondary)',
      }}
    >
      <span className="shrink-0 mt-0.5">📋</span>
      <span>
        数据为手动更新快照，非实时数据。仅供研究参考，不构成投资建议。
      </span>
    </motion.div>
  );
}

function ScoreCard({ score }: { score: number }) {
  const rec = getRecommendation(score);
  const color = getScoreColor(score);
  const label = getScoreLabel(score);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number], delay: 0.1 }}
      className="px-4 sm:px-6"
    >
      <div
        className="rounded-xl p-5 sm:p-6 flex flex-col gap-4"
        style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {/* Score row */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="text-5xl sm:text-6xl font-bold tabular-nums"
              style={{ color, fontFamily: 'var(--font-mono)', lineHeight: 1 }}
            >
              {score > 0 ? '+' : ''}{score.toFixed(2)}
            </motion.span>
            <span className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>综合评分</span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span
              className="text-lg font-semibold px-3 py-1 rounded-full"
              style={{ color, backgroundColor: rec.color + '15' }}
            >
              {label}
            </span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {rec.stockPosition} / {rec.marginPosition}
            </span>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, backgroundColor: 'var(--border-subtle)' }} />

        {/* Recommendation */}
        <div className="flex items-start gap-3">
          <span className="text-xl shrink-0 mt-0.5">{rec.emoji}</span>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {rec.text}
          </p>
        </div>
      </div>
    </motion.section>
  );
}

function Footer({ data }: { data: MarketData }) {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, delay: 0.5 }}
      className="px-4 sm:px-6 py-6 flex flex-col gap-2"
      style={{
        borderTop: '1px solid var(--border-subtle)',
      }}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs" style={{ color: 'var(--text-muted)' }}>
        <span>
          数据来源: Yahoo Finance
        </span>
        <span>
          更新时间: {data.timestamp} 16:00 ET
        </span>
      </div>
      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)', opacity: 0.7 }}>
        免责声明：本工具基于历史数据和预设模型生成分析结果，仅供参考研究使用，不构成任何投资建议。投资有风险，入市需谨慎。过往表现不代表未来收益。
      </p>
    </motion.footer>
  );
}

export default function App() {
  const [data, setData] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [weights, setWeights] = useState<Record<string, number>>({});

  useEffect(() => {
    fetchMarketData()
      .then((d) => {
        setData(d);
        const initialWeights: Record<string, number> = {};
        Object.entries(d.indicators).forEach(([key, ind]) => {
          initialWeights[key] = ind.weight;
        });
        setWeights(initialWeights);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const compositeScore = useMemo(() => {
    if (!data) return 0;
    const entries = Object.entries(data.indicators);
    if (entries.length === 0) return 0;

    let totalWeight = 0;
    let weightedSum = 0;

    entries.forEach(([key, ind]) => {
      const w = weights[key] ?? ind.weight;
      totalWeight += w;
      weightedSum += ind.score * w;
    });

    if (totalWeight === 0) return 0;
    return weightedSum / totalWeight;
  }, [data, weights]);

  const handleWeightChange = useCallback((key: string, delta: number) => {
    setWeights((prev) => {
      const current = prev[key] ?? 15;
      const next = Math.max(5, Math.min(50, current + delta));
      if (next === current) return prev;
      return { ...prev, [key]: next };
    });
  }, []);

  if (loading) {
    return (
      <div
        className="min-h-[100dvh] flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg-primary)' }}
      >
        <div className="flex flex-col items-center gap-3">
          <div
            className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: 'var(--accent)', borderTopColor: 'transparent' }}
          />
          <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
            加载中...
          </span>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div
        className="min-h-[100dvh] flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg-primary)' }}
      >
        <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
          数据加载失败
        </span>
      </div>
    );
  }

  const indicatorEntries = Object.entries(data.indicators);

  return (
    <div
      className="min-h-[100dvh] flex flex-col"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      <Header data={data} />
      <WarningBanner />

      <main className="flex-1 flex flex-col gap-6 py-6">
        {/* Score Card */}
        <ScoreCard score={compositeScore} />

        {/* History Chart */}
        <section className="px-4 sm:px-6">
          <HistoryChart data={data} />
        </section>

        {/* Indicator Cards Grid */}
        <section className="px-4 sm:px-6">
          <h2
            className="text-sm font-semibold mb-4 px-1"
            style={{ color: 'var(--text-primary)' }}
          >
            分项指标
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {indicatorEntries.map(([key, ind], i) => (
              <IndicatorCard
                key={key}
                id={key}
                indicator={ind}
                index={i}
              />
            ))}
          </div>
        </section>

        {/* Scenario / Weight Controls */}
        <section className="px-4 sm:px-6">
          <div className="flex flex-col gap-3 mb-4 px-1">
            <div className="flex items-center gap-2">
              <span className="text-base">📊</span>
              <h2
                className="text-sm font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                权重自定义
              </h2>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              调整各项指标权重，模型将实时重新计算综合评分
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            {indicatorEntries.map(([key, ind], i) => (
              <WeightControl
                key={key}
                id={key}
                indicator={{ ...ind, weight: weights[key] ?? ind.weight }}
                index={i}
                onIncrease={() => handleWeightChange(key, 5)}
                onDecrease={() => handleWeightChange(key, -5)}
              />
            ))}
          </div>
        </section>

        {/* Action Panel */}
        <section className="px-4 sm:px-6">
          <ActionPanel score={compositeScore} />
        </section>

        {/* Reference Table */}
        <section className="px-4 sm:px-6">
          <ReferenceTable />
        </section>
      </main>

      <Footer data={data} />
    </div>
  );
}
