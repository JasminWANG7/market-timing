import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { MarketData } from '@/data/marketData';
import { getScoreHexColor } from '@/data/marketData';

interface HistoryChartProps {
  data: MarketData;
}

type TimeRange = '1M' | '3M' | '6M' | '1Y';

const rangeMonths: Record<TimeRange, number> = {
  '1M': 1,
  '3M': 3,
  '6M': 6,
  '1Y': 12,
};

export default function HistoryChart({ data }: HistoryChartProps) {
  const [range, setRange] = useState<TimeRange>('1Y');

  const filteredData = useMemo(() => {
    if (!data.history || data.history.length === 0) return [];
    const now = new Date(data.timestamp + 'T00:00:00');
    const monthsBack = rangeMonths[range];
    const cutoff = new Date(now);
    cutoff.setMonth(cutoff.getMonth() - monthsBack);

    return data.history.filter((h) => {
      const d = new Date(h.date + 'T00:00:00');
      return d >= cutoff;
    });
  }, [data, range]);

  const scoreColor = getScoreHexColor(data.composite);

  const timeRanges: TimeRange[] = ['1M', '3M', '6M', '1Y'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number], delay: 0.3 }}
      className="rounded-xl p-4 sm:p-6"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h3
          className="text-sm font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          历史综合评分走势
        </h3>
        <div className="flex items-center gap-1">
          {timeRanges.map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className="text-xs px-2.5 py-1 rounded-md transition-all duration-200"
              style={{
                backgroundColor: range === r ? 'var(--accent-dim)' : 'transparent',
                color: range === r ? 'var(--accent)' : 'var(--text-muted)',
                fontFamily: 'var(--font-mono)',
                border: range === r ? '1px solid var(--accent)' : '1px solid transparent',
              }}
              type="button"
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="w-full" style={{ height: 260 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={filteredData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={scoreColor} stopOpacity={0.3} />
                <stop offset="100%" stopColor={scoreColor} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tickFormatter={(val: string) => {
                const d = new Date(val + 'T00:00:00');
                return `${d.getMonth() + 1}/${d.getDate()}`;
              }}
              tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
              tickLine={false}
            />
            <YAxis
              domain={[-1, 1]}
              ticks={[-1, -0.5, 0, 0.5, 1]}
              tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-active)',
                borderRadius: '8px',
                padding: '10px 14px',
              }}
              labelStyle={{
                color: 'var(--text-muted)',
                fontSize: 12,
                fontFamily: 'var(--font-mono)',
                marginBottom: 4,
              }}
              itemStyle={{
                color: 'var(--text-primary)',
                fontSize: 13,
                fontFamily: 'var(--font-mono)',
              }}
              formatter={(value: number) => [`${value.toFixed(2)}`, '综合评分']}
              labelFormatter={(label: string) => label}
            />
            <Area
              type="monotone"
              dataKey="score"
              stroke={scoreColor}
              strokeWidth={2}
              fill="url(#scoreGradient)"
              dot={false}
              activeDot={{
                r: 5,
                fill: scoreColor,
                stroke: 'var(--bg-primary)',
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
