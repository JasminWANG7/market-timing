import { motion } from 'framer-motion';

interface TableRow {
  range: string;
  score: string;
  outlook: string;
  stockPos: string;
  marginPos: string;
  leverage: string;
  color: string;
}

const rows: TableRow[] = [
  {
    range: '+2.0 ~ +5.0',
    score: '强烈看涨',
    outlook: '上涨动能强劲',
    stockPos: '100%',
    marginPos: '60-100%',
    leverage: '总200%',
    color: 'var(--positive)',
  },
  {
    range: '+0.5 ~ +1.9',
    score: '看涨',
    outlook: '趋势向好',
    stockPos: '100%',
    marginPos: '30-60%',
    leverage: '总160%',
    color: '#84CC16',
  },
  {
    range: '-0.5 ~ +0.4',
    score: '观望',
    outlook: '方向不明',
    stockPos: '60-80%',
    marginPos: '0%',
    leverage: '总80%',
    color: 'var(--warning)',
  },
  {
    range: '-2.0 ~ -0.6',
    score: '看跌',
    outlook: '风险上升',
    stockPos: '20-40%',
    marginPos: '0%',
    leverage: '总40%',
    color: '#F97316',
  },
  {
    range: '-5.0 ~ -2.1',
    score: '强烈看跌',
    outlook: '下行压力大',
    stockPos: '0-10%',
    marginPos: '0%',
    leverage: '总10%',
    color: 'var(--negative)',
  },
];

export default function ReferenceTable() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number], delay: 0.4 }}
      className="rounded-xl overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      {/* Header */}
      <div className="px-4 sm:px-6 py-4 flex items-center gap-2">
        <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          评分标准参考
        </span>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          (含保证金仓位)
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <th className="text-left px-4 sm:px-6 py-2.5 text-xs font-medium whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                评分区间
              </th>
              <th className="text-left px-4 py-2.5 text-xs font-medium whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                评级
              </th>
              <th className="text-left px-4 py-2.5 text-xs font-medium whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                股票仓位
              </th>
              <th className="text-left px-4 py-2.5 text-xs font-medium whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                保证金仓位
              </th>
              <th className="text-left px-4 py-2.5 text-xs font-medium whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                杠杆
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                style={{
                  borderTop: '1px solid var(--border-subtle)',
                }}
              >
                <td className="px-4 sm:px-6 py-3 whitespace-nowrap" style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                  {row.range}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span
                    className="text-xs font-medium px-2 py-0.5 rounded-full"
                    style={{
                      color: row.color,
                      backgroundColor: row.color + '15',
                    }}
                  >
                    {row.score}
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap font-medium" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                  {row.stockPos}
                </td>
                <td className="px-4 py-3 whitespace-nowrap font-medium" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                  {row.marginPos}
                </td>
                <td className="px-4 py-3 whitespace-nowrap" style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                  {row.leverage}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="px-4 sm:px-6 py-3 text-xs" style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)' }}>
        适用盈透证券（IBKR）：股票仓位为本金投入比例（最高100%），用尽后可开保证金仓位，最大1倍杠杆（总仓位≤200%）。
      </div>
    </motion.div>
  );
}
