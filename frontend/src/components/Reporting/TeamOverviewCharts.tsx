import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  LabelList
} from 'recharts';

const WORKLOAD_DATA = [
  { name: 'Priya S.', open: 4, inProgress: 6, review: 2 },
  { name: 'Arjun M.', open: 7, inProgress: 3, review: 1 },
  { name: 'Sneha I.', open: 2, inProgress: 8, review: 4 },
  { name: 'Rohan D.', open: 9, inProgress: 2, review: 0 }
];

const STATUS_DATA = [
  { name: 'To do', value: 22, color: '#94A3B8' },
  { name: 'In progress', value: 19, color: '#4F46E5' },
  { name: 'Peer review', value: 7, color: '#F59E0B' },
  { name: 'Done', value: 48, color: '#10B981' }
];

const TYPE_DATA = [
  { name: 'Task', value: 54, color: '#4F46E5' },
  { name: 'Bug', value: 21, color: '#EF4444' },
  { name: 'Story', value: 22, color: '#8B5CF6' },
  { name: 'Epic', value: 6, color: '#0891B2' }
];

const totalFrom = (rows: Array<{ value: number }>) => rows.reduce((sum, row) => sum + row.value, 0);

const WorkloadYAxisTick: React.FC<any> = ({ x, y, payload }) => {
  const isRohan = payload.value === 'Rohan D.';
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={4} textAnchor="end" className="fill-gray-700 text-xs dark:fill-gray-300">
        {payload.value}
      </text>
      {isRohan && (
        <g transform="translate(10,-7)">
          <rect rx={9} ry={9} width={64} height={16} fill="#FEE2E2" />
          <text x={32} y={11} textAnchor="middle" fontSize="9" fill="#B91C1C" fontWeight={600}>
            Overloaded
          </text>
        </g>
      )}
    </g>
  );
};

const WorkloadTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const open = payload.find((item: any) => item.dataKey === 'open')?.value ?? 0;
  const inProgress = payload.find((item: any) => item.dataKey === 'inProgress')?.value ?? 0;
  const review = payload.find((item: any) => item.dataKey === 'review')?.value ?? 0;
  const total = open + inProgress + review;

  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-md dark:border-gray-600 dark:bg-gray-900">
      <p className="mb-1 font-medium text-gray-900 dark:text-gray-100">{label}</p>
      <p className="text-slate-500">To do: {open}</p>
      <p className="text-indigo-600 dark:text-indigo-400">In progress: {inProgress}</p>
      <p className="text-amber-600 dark:text-amber-400">In review: {review}</p>
      <p className="mt-1 font-semibold text-gray-700 dark:text-gray-200">Total: {total}</p>
    </div>
  );
};

const DonutLegend: React.FC<{ data: Array<{ name: string; value: number; color: string }> }> = ({ data }) => {
  const total = totalFrom(data);
  return (
    <div className="space-y-2">
      {data.map((item) => {
        const pct = total ? Math.round((item.value / total) * 100) : 0;
        return (
          <div key={item.name} className="flex items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-gray-700 dark:text-gray-300">{item.name}</span>
            </div>
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {item.value} ({pct}%)
            </span>
          </div>
        );
      })}
    </div>
  );
};

const DonutCard: React.FC<{
  title: string;
  data: Array<{ name: string; value: number; color: string }>;
  centerLabel: string;
}> = ({ title, data, centerLabel }) => (
  <article className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
    <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_1fr] md:items-center">
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip />
            <Legend wrapperStyle={{ display: 'none' }} />
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} strokeWidth={0}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <text x="50%" y="48%" textAnchor="middle" className="fill-gray-500 text-[11px] uppercase tracking-wide">
              Total
            </text>
            <text x="50%" y="55%" textAnchor="middle" className="fill-gray-900 text-[18px] font-bold dark:fill-gray-100">
              {centerLabel}
            </text>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <DonutLegend data={data} />
    </div>
  </article>
);

const TeamOverviewCharts: React.FC = () => {
  const [activeWorkloadSeries, setActiveWorkloadSeries] = useState<'all' | 'open' | 'inProgress' | 'review'>('all');
  const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const statusTotal = totalFrom(STATUS_DATA);
  const typeTotal = totalFrom(TYPE_DATA);
  const isWorkloadVisible = (series: 'open' | 'inProgress' | 'review') =>
    activeWorkloadSeries === 'all' || activeWorkloadSeries === series;
  const toggleWorkloadSeries = (series: 'open' | 'inProgress' | 'review') => {
    setActiveWorkloadSeries((prev) => (prev === series ? 'all' : series));
  };
  const visibleSeriesOrder: Array<'open' | 'inProgress' | 'review'> = ['open', 'inProgress', 'review'].filter((series) =>
    isWorkloadVisible(series)
  );
  const finalVisibleSeries = visibleSeriesOrder[visibleSeriesOrder.length - 1];

  return (
    <section className="space-y-5 [font-family:Inter,system-ui,sans-serif]">
      <div className="flex items-center justify-end gap-3">
        <span className="text-sm text-gray-500 dark:text-gray-400">{today}</span>
      </div>

      <article className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Current workload by member</h3>
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={WORKLOAD_DATA} layout="vertical" margin={{ top: 6, right: 42, left: 42, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.3} />
              <XAxis type="number" tick={{ fill: '#6B7280', fontSize: 12 }} />
              <YAxis type="category" dataKey="name" width={86} tick={<WorkloadYAxisTick />} />
              <Tooltip content={<WorkloadTooltip />} cursor={{ fill: 'transparent' }} />
              <Legend
                verticalAlign="bottom"
                content={() => (
                  <div className="mt-2 flex items-center justify-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => toggleWorkloadSeries('open')}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition ${
                        isWorkloadVisible('open')
                          ? 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-500/50 dark:bg-slate-500/20 dark:text-slate-300'
                          : 'border-gray-300 bg-white text-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400'
                      }`}
                    >
                      <span className="h-2.5 w-2.5 rounded-sm bg-slate-400" />
                      To do
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWorkloadSeries('inProgress')}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition ${
                        isWorkloadVisible('inProgress')
                          ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/50 dark:bg-indigo-500/20 dark:text-indigo-300'
                          : 'border-gray-300 bg-white text-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400'
                      }`}
                    >
                      <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" />
                      In progress
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWorkloadSeries('review')}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition ${
                        isWorkloadVisible('review')
                          ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/50 dark:bg-amber-500/20 dark:text-amber-300'
                          : 'border-gray-300 bg-white text-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400'
                      }`}
                    >
                      <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />
                      In review
                    </button>
                  </div>
                )}
              />
              {isWorkloadVisible('open') && (
                <Bar dataKey="open" stackId="workload" fill="#94A3B8" name="To do" radius={[0, 0, 0, 0]}>
                  <LabelList
                    dataKey="open"
                    content={(props: any) => {
                      const { x, y, width, payload } = props;
                      if (payload?.name !== 'Rohan D.') return null;
                      return (
                        <g>
                          <line x1={x - 6} x2={x - 6} y1={y} y2={y + 18} stroke="#EF4444" strokeWidth={2} />
                          <text x={x + width + 8} y={y + 12} fontSize={10} fill="#EF4444" fontWeight={600}>
                            High open count
                          </text>
                        </g>
                      );
                    }}
                  />
                  {finalVisibleSeries === 'open' && (
                    <LabelList
                      dataKey="open"
                      content={(props: any) => {
                        const { x, y, width, payload } = props;
                        const total = (payload?.open ?? 0) + (payload?.inProgress ?? 0) + (payload?.review ?? 0);
                        return (
                          <text x={x + width + 8} y={y + 12} fontSize={11} fill="#374151" className="dark:fill-gray-200" fontWeight={600}>
                            {total}
                          </text>
                        );
                      }}
                    />
                  )}
                </Bar>
              )}
              {isWorkloadVisible('inProgress') && (
                <Bar dataKey="inProgress" stackId="workload" fill="#4F46E5" name="In progress">
                  {finalVisibleSeries === 'inProgress' && (
                    <LabelList
                      dataKey="inProgress"
                      content={(props: any) => {
                        const { x, y, width, payload } = props;
                        const total = (payload?.open ?? 0) + (payload?.inProgress ?? 0) + (payload?.review ?? 0);
                        return (
                          <text x={x + width + 8} y={y + 12} fontSize={11} fill="#374151" className="dark:fill-gray-200" fontWeight={600}>
                            {total}
                          </text>
                        );
                      }}
                    />
                  )}
                </Bar>
              )}
              {isWorkloadVisible('review') && (
                <Bar dataKey="review" stackId="workload" fill="#F59E0B" name="In review" radius={[0, 4, 4, 0]}>
                  {finalVisibleSeries === 'review' && (
                    <LabelList
                      dataKey="review"
                      content={(props: any) => {
                        const { x, y, width, payload } = props;
                        const total = (payload?.open ?? 0) + (payload?.inProgress ?? 0) + (payload?.review ?? 0);
                        return (
                          <text x={x + width + 8} y={y + 12} fontSize={11} fill="#374151" className="dark:fill-gray-200" fontWeight={600}>
                            {total}
                          </text>
                        );
                      }}
                    />
                  )}
                </Bar>
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <DonutCard title="Status distribution" data={STATUS_DATA} centerLabel={`${statusTotal} issues`} />
        <DonutCard title="Issue types" data={TYPE_DATA} centerLabel={`${typeTotal} issues`} />
      </div>
    </section>
  );
};

export default TeamOverviewCharts;
