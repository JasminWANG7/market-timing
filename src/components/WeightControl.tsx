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

const iconMap: Record<string, React.ElementType> = {
  cape: TrendingUp,
  buffett: PieChart,
  ma: Activity,
  vix: Zap,
  spread: BarChart3,
  fed: Landmark,
};

interface WeightControlProps {
  id: string;
  indicator: IndicatorData;
  index: number;
  onIncrease: () => void;
  onDecrease: () => void;
}

const WeightControl = memo(function WeightControl({
  id,
  indicator,
  index,
  onIncrease,
  onDecrease,
}: WeightControlProps) {
  const Icon = iconMap[id] || Activity;
  const maxWeight = 50;
  const minWeight = 5;
  const barPercent = ((indicator.weight - minWeight) / (maxWeight - minWeight)) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
        delay: 0.1 + index * 0.05,
      }}
      className="flex items-center gap-3 rounded-xl px-4 py-3"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      {/* Icon */}
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
        style={{ backgroundColor: 'var(--bg-tertiary)' }}
      >
        <Icon size={15} style={{ color: 'var(--accent)' }} />
      </div>

      {/* Name */}
      <span
        className="text-sm font-medium w-24 sm:w-28 shrink-0 truncate"
        style={{ color: 'var(--text-primary)' }}
      >
        {indicator.name}
      </span>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={onDecrease}
          disabled={indicator.weight <= minWeight}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-lg transition-colors duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-subtle)',
          }}
          onMouseEnter={(e) => {
            if (!e.currentTarget.disabled) {
              e.currentTarget.style.backgroundColor = 'var(--border-active)';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
          }}
          type="button"
        >
          −
        </button>

        {/* Visual bar - read only */}
        <div
          className="w-20 sm:w-28 h-2.5 rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--gauge-track)', pointerEvents: 'none' }}
        >
          <div
            className="h-full rounded-full transition-all duration-300 ease-out"
            style={{
              width: `${barPercent}%`,
              backgroundColor: 'var(--accent)',
              opacity: 0.85,
            }}
          />
        </div>

        <button
          onClick={onIncrease}
          disabled={indicator.weight >= maxWeight}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-lg transition-colors duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-subtle)',
          }}
          onMouseEnter={(e) => {
            if (!e.currentTarget.disabled) {
              e.currentTarget.style.backgroundColor = 'var(--border-active)';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)';
          }}
          type="button"
        >
          +
        </button>
      </div>

      {/* Percentage */}
      <span
        className="text-sm font-medium ml-auto tabular-nums"
        style={{
          color: 'var(--accent)',
          fontFamily: 'var(--font-mono)',
          minWidth: '36px',
          textAlign: 'right',
        }}
      >
        {indicator.weight}%
      </span>
    </motion.div>
  );
});

export default WeightControl;
