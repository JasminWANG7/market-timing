import { motion } from 'framer-motion';
import { getRecommendation, getScoreColor } from '@/data/marketData';

interface ActionPanelProps {
  score: number;
}

export default function ActionPanel({ score }: ActionPanelProps) {
  const rec = getRecommendation(score);
  const scoreColor = getScoreColor(score);
  const scoreBg = scoreColor + '10';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number], delay: 0.35 }}
      className="rounded-xl overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        borderLeft: `3px solid ${scoreColor}`,
      }}
    >
      {/* Header */}
      <div
        className="px-4 sm:px-6 py-4"
        style={{ backgroundColor: scoreBg }}
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">{rec.emoji}</span>
          <span
            className="text-sm font-semibold"
            style={{ color: scoreColor }}
          >
            {rec.label} — 操作建议
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 sm:px-6 py-4 flex flex-col gap-4">
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {rec.text}
        </p>

        {/* Dual Position Sizing */}
        <div className="grid grid-cols-3 gap-3">
          <div
            className="rounded-lg px-3 py-3 flex flex-col items-center text-center"
            style={{ backgroundColor: 'var(--bg-tertiary)' }}
          >
            <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              股票仓位
            </span>
            <span
              className="text-sm font-bold mt-1"
              style={{ color: scoreColor, fontFamily: 'var(--font-mono)' }}
            >
              {rec.stockPosition.replace('股票仓位 ', '')}
            </span>
          </div>
          <div
            className="rounded-lg px-3 py-3 flex flex-col items-center text-center"
            style={{ backgroundColor: 'var(--bg-tertiary)' }}
          >
            <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              保证金仓位
            </span>
            <span
              className="text-sm font-bold mt-1"
              style={{ color: scoreColor, fontFamily: 'var(--font-mono)' }}
            >
              {rec.marginPosition.replace('保证金仓位 ', '')}
            </span>
          </div>
          <div
            className="rounded-lg px-3 py-3 flex flex-col items-center text-center"
            style={{ backgroundColor: 'var(--bg-tertiary)' }}
          >
            <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              建议杠杆
            </span>
            <span
              className="text-sm font-bold mt-1"
              style={{ color: scoreColor, fontFamily: 'var(--font-mono)' }}
            >
              {rec.leverage.replace('建议杠杆 ', '').replace('（做空）', '')}
            </span>
          </div>
        </div>

        {/* Key points */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            关键要点
          </span>
          {rec.keyPoints.map((point, i) => (
            <div key={i} className="flex items-start gap-2">
              <span
                className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                style={{ backgroundColor: scoreColor }}
              />
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {point}
              </span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            建议操作
          </span>
          <div className="flex flex-wrap gap-2">
            {rec.actions.map((action, i) => (
              <span
                key={i}
                className="text-xs px-3 py-1.5 rounded-lg"
                style={{
                  backgroundColor: 'var(--bg-tertiary)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {action}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
