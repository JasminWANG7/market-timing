import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { getScoreColor, getScoreLabel } from '@/data/marketData';

interface GaugeProps {
  score: number;
}

export default function Gauge({ score }: GaugeProps) {
  const gaugeConfig = useMemo(() => {
    const cx = 170;
    const cy = 155;
    const r = 110;
    const startAngle = 135;   // bottom-left
    const totalAngle = 270;   // 270° sweep = 3/4 circle

    const polarToCartesian = (angle: number) => {
      const rad = ((angle - 90) * Math.PI) / 180;
      return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    };

    const describeArc = (start: number, sweep: number) => {
      const startPt = polarToCartesian(start);
      const endPt = polarToCartesian(start + sweep);
      const largeArc = sweep > 180 ? 1 : 0;
      return `M ${startPt.x} ${startPt.y} A ${r} ${r} 0 ${largeArc} 1 ${endPt.x} ${endPt.y}`;
    };

    // Normalize score [-2, +2] → [0, 1]
    const normalizedScore = Math.max(-2, Math.min(2, score));
    const scoreFraction = (normalizedScore + 2) / 4;
    const fillSweep = scoreFraction * totalAngle;
    const needleAngle = startAngle + fillSweep;

    const trackPath = describeArc(startAngle, totalAngle);
    const fillPath = describeArc(startAngle, fillSweep);
    const needlePos = polarToCartesian(needleAngle);

    const gradientStops = [
      { offset: '0%', color: '#EF4444' },    // red (strong bear)
      { offset: '25%', color: '#F97316' },   // orange
      { offset: '50%', color: '#EAB308' },   // yellow (neutral)
      { offset: '75%', color: '#84CC16' },   // lime
      { offset: '100%', color: '#22C55E' },  // green (strong bull)
    ];

    // Tick marks + labels around the outer edge
    const tickCount = 9; // -2, -1.5, -1, -0.5, 0, +0.5, +1, +1.5, +2
    const tickValues = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2];
    const tickLen = 8;
    const tickLabelR = r + 20;

    const ticks = tickValues.map((val, i) => {
      const angle = startAngle + (i / (tickCount - 1)) * totalAngle;
      const rad = ((angle - 90) * Math.PI) / 180;
      const outerR = r + tickLen;
      return {
        x1: cx + r * Math.cos(rad),
        y1: cy + r * Math.sin(rad),
        x2: cx + outerR * Math.cos(rad),
        y2: cy + outerR * Math.sin(rad),
        labelX: cx + tickLabelR * Math.cos(rad),
        labelY: cy + tickLabelR * Math.sin(rad),
        label: val === 0 ? '0' : (val > 0 ? `+${val}` : `${val}`),
        isMajor: Number.isInteger(val),
      };
    });

    return { cx, cy, r, trackPath, fillPath, needlePos, needleAngle, gradientStops, ticks, startAngle, totalAngle };
  }, [score]);

  const scoreColor = getScoreColor(score);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number], delay: 0.1 }}
      className="flex flex-col items-center py-4"
    >
      <svg viewBox="0 0 340 195" className="w-full max-w-[360px] sm:max-w-[420px]">
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            {gaugeConfig.gradientStops.map((stop) => (
              <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} />
            ))}
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Tick marks */}
        {gaugeConfig.ticks.map((tick, i) => (
          <g key={i}>
            <line
              x1={tick.x1} y1={tick.y1} x2={tick.x2} y2={tick.y2}
              stroke={tick.isMajor ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.12)'}
              strokeWidth={tick.isMajor ? 2 : 1}
              strokeLinecap="round"
            />
            <text
              x={tick.labelX} y={tick.labelY}
              textAnchor="middle"
              dominantBaseline="central"
              fill={tick.isMajor ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.25)'}
              fontSize={tick.isMajor ? 10 : 8}
              fontFamily="var(--font-mono)"
            >
              {tick.label}
            </text>
          </g>
        ))}

        {/* Background track arc */}
        <path
          d={gaugeConfig.trackPath}
          fill="none"
          stroke="var(--gauge-track)"
          strokeWidth="20"
          strokeLinecap="round"
        />

        {/* Inner shadow rings for depth */}
        <path
          d={gaugeConfig.trackPath}
          fill="none"
          stroke="rgba(255,255,255,0.03)"
          strokeWidth="26"
          strokeLinecap="round"
        />
        <path
          d={gaugeConfig.trackPath}
          fill="none"
          stroke="rgba(0,0,0,0.3)"
          strokeWidth="14"
          strokeLinecap="round"
        />

        {/* Colored fill arc — ONLY up to current score */}
        <motion.path
          d={gaugeConfig.fillPath}
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth="20"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        />

        {/* Bright cap at the fill endpoint */}
        <circle
          cx={gaugeConfig.needlePos.x}
          cy={gaugeConfig.needlePos.y}
          r="5"
          fill={scoreColor}
          opacity="0.9"
        />
        <circle
          cx={gaugeConfig.needlePos.x}
          cy={gaugeConfig.needlePos.y}
          r="2.5"
          fill="#fff"
        />

        {/* Needle */}
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.3 }}
        >
          <line
            x1={gaugeConfig.cx}
            y1={gaugeConfig.cy}
            x2={gaugeConfig.needlePos.x}
            y2={gaugeConfig.needlePos.y}
            stroke={scoreColor}
            strokeWidth="3"
            strokeLinecap="round"
            filter="url(#glow)"
          />
          {/* Center pivot */}
          <circle cx={gaugeConfig.cx} cy={gaugeConfig.cy} r="10" fill="var(--bg-secondary)" stroke={scoreColor} strokeWidth="2" />
          <circle cx={gaugeConfig.cx} cy={gaugeConfig.cy} r="5" fill={scoreColor} />
          <circle cx={gaugeConfig.cx} cy={gaugeConfig.cy} r="2" fill="#fff" />
        </motion.g>

        {/* Score label inside gauge */}
        <text
          x={gaugeConfig.cx}
          y={gaugeConfig.cy + 22}
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="11"
          fontFamily="var(--font-head)"
        >
          {getScoreLabel(score)}
        </text>
      </svg>

      {/* Score display below gauge */}
      <div className="flex flex-col items-center -mt-1">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="text-4xl sm:text-5xl font-bold tabular-nums"
          style={{ color: scoreColor, fontFamily: 'var(--font-mono)' }}
        >
          {score.toFixed(2)}
        </motion.span>
        <span className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
          综合评分
        </span>
      </div>
    </motion.div>
  );
}
