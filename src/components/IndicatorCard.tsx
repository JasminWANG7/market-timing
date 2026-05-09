import { memo } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  PieChart,
  Activity,
  Zap,
  BarChart3,
  Landmark,
} from 'lucide-react';
import type { IndicatorData } from '@/data/marketData';
import { getScoreColor } from '@/data/marketData';

const iconMap: Record<string, React.ElementType> = {
  cape: TrendingUp,
  buffett: PieChart,
  ma: Activity,
  vix: Zap,
  spread: BarChart3,
  fed: Landmark,
};

function getIndicatorLabel(score: number): string {
  if (score <= -5) return '极度看跌';
  if (score <= -4) return '强看跌';
  if (score <= -3) return '看跌';
  if (score <= -2) return '偏弱';
  if (score <= -1) return '轻看跌';
  if (score >= 5) return '极度看涨';
  if (score >= 4) return '强看涨';
  if (score >= 3) return '看涨';
  if (score >= 2) return '偏强';
  if (score >= 1) return '轻看涨';
  return '中性';
}

interface IndicatorCardProps {
  id: string;
  indicator: IndicatorData;
  index: number;
}

// Map score [-5, +5] to percentage [0%, 100%]
function scoreToPct(score: number): number {
  return ((score + 5) / 10) * 100;
}

const IndicatorCard = memo(function IndicatorCard({ id, indicator, index }: IndicatorCardProps) {
  const Icon = iconMap[id] || Activity;
  const scoreColor = getScoreColor(indicator.score);
  const fillPct = scoreToPct(indicator.score);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
        delay: 0.15 + index * 0.06,
      }}
      className="rounded-xl p-4 sm:p-5 flex flex-col gap-3"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      {/* Top row: icon + name + weight badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: 'var(--bg-tertiary)' }}
          >
            <Icon size={16} style={{ color: 'var(--accent)' }} />
          </div>
          <span
            className="text-sm font-medium"
            style={{ color: 'var(--text-primary)' }}
          >
            {indicator.name}
          </span>
        </div>
        <span
          className="text-xs font-medium px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: 'var(--accent-dim)',
            color: 'var(--accent)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {indicator.weight}%
        </span>
      </div>

      {/* Value */}
      <div className="flex flex-col gap-0.5">
        <span
          className="text-2xl font-bold tabular-nums"
          style={{ color: scoreColor, fontFamily: 'var(--font-mono)' }}
        >
          {indicator.value}
        </span>
        {indicator.raw && (
          <span
            className="text-xs"
            style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}
          >
            {indicator.raw}
          </span>
        )}
      </div>

      {/* Description */}
      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
        {indicator.desc}
      </p>

      {/* Score bar */}
      <div className="flex flex-col gap-1.5 pt-1">
        <div className="flex items-center justify-between">
          <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            -5
          </span>
          <span
            className="text-xs font-medium"
            style={{ color: scoreColor, fontFamily: 'var(--font-mono)' }}
          >
            {indicator.score > 0 ? `+${indicator.score}` : indicator.score}
            {' '}
            <span style={{ color: 'var(--text-muted)' }}>
              ({getIndicatorLabel(indicator.score)})
            </span>
          </span>
          <span className="text-xs" style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            +5
          </span>
        </div>
        {/* Track */}
        <div
          className="relative h-1.5 rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--bg-tertiary)' }}
        >
          {/* Center marker (0) */}
          <div
            className="absolute top-0 bottom-0 w-px"
            style={{ left: '50%', backgroundColor: 'rgba(255,255,255,0.1)' }}
          />
          {/* Fill */}
          <motion.div
            className="absolute top-0 bottom-0 rounded-full"
            style={{
              backgroundColor: scoreColor,
              left: indicator.score >= 0 ? '50%' : `${fillPct}%`,
              right: indicator.score >= 0 ? `${100 - fillPct}%` : '50%',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.9 }}
            transition={{ duration: 0.5, delay: 0.3 + index * 0.06 }}
          />
          {/* Thumb */}
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2"
            style={{
              left: `calc(${fillPct}% - 6px)`,
              backgroundColor: 'var(--bg-secondary)',
              borderColor: scoreColor,
            }}
          />
        </div>
      </div>
    </motion.div>
  );
});

export default IndicatorCard;
