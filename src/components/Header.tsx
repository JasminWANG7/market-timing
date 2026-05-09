import { motion } from 'framer-motion';
import type { MarketData } from '@/data/marketData';
import { formatDate } from '@/data/marketData';

interface HeaderProps {
  data: MarketData;
}

export default function Header({ data }: HeaderProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className="flex items-center justify-between px-4 sm:px-6 py-4"
      style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-subtle)' }}
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: 'var(--accent)' }}
          />
          <div
            className="absolute inset-0 w-3 h-3 rounded-full"
            style={{
              backgroundColor: 'var(--accent)',
              animation: 'pulse-dot 2s ease-in-out infinite',
            }}
          />
        </div>
        <h1
          className="text-lg sm:text-xl font-semibold tracking-tight"
          style={{ fontFamily: 'var(--font-head)', color: 'var(--text-primary)' }}
        >
          美股择时模型
        </h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>S&P 500</span>
          <span className="font-medium" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
            {data.sp500.toLocaleString()}
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>VIX</span>
          <span className="font-medium" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
            {data.vix}
          </span>
        </div>
        <span
          className="text-xs sm:text-sm"
          style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}
        >
          {formatDate(data.timestamp)}
        </span>
      </div>
    </motion.header>
  );
}
