import React, { useMemo, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

const MONTHS = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'];

const TREND_DATA = MONTHS.map((month, i) => ({
  month,
  'Sneha Iyer': [85, 88, 89, 91, 92, 93][i],
  'Priya Sharma': [72, 75, 80, 78, 85, 87][i],
  'Arjun Mehta': [68, 70, 69, 73, 72, 74][i],
  'Rohan Das': [55, 58, 60, 57, 62, 61][i]
}));

const MEMBER_COLORS: Record<string, string> = {
  'Sneha Iyer': '#059669',
  'Priya Sharma': '#4F46E5',
  'Arjun Mehta': '#0891B2',
  'Rohan Das': '#DC2626'
};

const MEMBERS = Object.keys(MEMBER_COLORS);
type TrendRange = '3m' | '6m' | 'all';

const TrendsTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-md dark:border-gray-600 dark:bg-gray-900">
      <p className="mb-2 font-medium text-gray-900 dark:text-gray-100">{label}</p>
      <div className="space-y-1">
        {MEMBERS.map((member) => {
          const value = payload.find((item: any) => item.dataKey === member)?.value;
          return (
            <div key={member} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: MEMBER_COLORS[member] }} />
                {member}
              </span>
              <span className="font-semibold text-gray-900 dark:text-gray-100">{value}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const PerformanceTrends: React.FC = () => {
  const [selectedRange, setSelectedRange] = useState<TrendRange>('6m');

  const filteredData = useMemo(() => {
    if (selectedRange === '3m') return TREND_DATA.slice(-3);
    return TREND_DATA;
  }, [selectedRange]);

  const finalIndex = filteredData.length - 1;

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Efficiency score trends</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Monthly efficiency score per team member</p>
        </div>
        <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-1 dark:border-gray-600 dark:bg-gray-700/40">
          <button
            type="button"
            onClick={() => setSelectedRange('3m')}
            className={`rounded-md px-3 py-1.5 text-sm ${
              selectedRange === '3m'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-600 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            3 months
          </button>
          <button
            type="button"
            onClick={() => setSelectedRange('6m')}
            className={`rounded-md px-3 py-1.5 text-sm ${
              selectedRange === '6m'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-600 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            6 months
          </button>
          <button
            type="button"
            onClick={() => setSelectedRange('all')}
            className={`rounded-md px-3 py-1.5 text-sm ${
              selectedRange === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-600 dark:bg-gray-800 dark:text-gray-300'
            }`}
          >
            All time
          </button>
        </div>
      </div>

      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={filteredData} margin={{ top: 14, right: 70, left: 10, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.3} />
            <XAxis dataKey="month" tick={{ fill: '#6B7280', fontSize: 12 }} />
            <YAxis domain={[0, 100]} tick={{ fill: '#6B7280', fontSize: 12 }} />
            <Tooltip content={<TrendsTooltip />} cursor={{ stroke: 'transparent', fill: 'transparent' }} />
            <Legend />
            <ReferenceLine
              y={75}
              stroke="#9CA3AF"
              strokeDasharray="4 4"
              label={{ value: 'Team target', position: 'right', fill: '#6B7280', fontSize: 11 }}
            />

            {MEMBERS.map((member) => (
              <Line
                key={member}
                type="monotone"
                dataKey={member}
                stroke={MEMBER_COLORS[member]}
                strokeWidth={2.5}
                dot={(props: any) => {
                  const { cx, cy, index, value } = props;
                  const isFinal = index === finalIndex;
                  const needsAnnotation = isFinal && (value > 90 || value < 65);
                  const annotation = value > 90 ? 'Exceeds target' : 'Needs review';
                  const annotationColor = value > 90 ? '#15803D' : '#DC2626';

                  return (
                    <g>
                      <circle cx={cx} cy={cy} r={4} fill="#FFFFFF" stroke={MEMBER_COLORS[member]} strokeWidth={2} />
                      {needsAnnotation && (
                        <text x={cx + 8} y={cy - 10} fontSize={10} fill={annotationColor} fontWeight={600}>
                          {annotation}
                        </text>
                      )}
                    </g>
                  );
                }}
                activeDot={{ r: 6, fill: '#FFFFFF', stroke: MEMBER_COLORS[member], strokeWidth: 2 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
};

export default PerformanceTrends;
