import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area
} from 'recharts';

const THROUGHPUT_DATA = [
  { week: 'Week 1', resolved: 12, created: 15 },
  { week: 'Week 2', resolved: 18, created: 14 },
  { week: 'Week 3', resolved: 9, created: 20 },
  { week: 'Week 4', resolved: 22, created: 16 },
  { week: 'Week 5', resolved: 17, created: 13 },
  { week: 'Week 6', resolved: 25, created: 18 },
  { week: 'Week 7', resolved: 20, created: 11 },
  { week: 'Week 8', resolved: 28, created: 22 }
];

const BURNDOWN_DATA = [
  { day: 'Day 1', open: 80, ideal: 80 },
  { day: 'Day 3', open: 76, ideal: 70 },
  { day: 'Day 5', open: 71, ideal: 60 },
  { day: 'Day 7', open: 65, ideal: 50 },
  { day: 'Day 9', open: 60, ideal: 40 },
  { day: 'Day 11', open: 52, ideal: 30 },
  { day: 'Day 13', open: 48, ideal: 20 },
  { day: 'Day 15', open: 38, ideal: 10 },
  { day: 'Day 17', open: 30, ideal: 0 }
];

const ThroughputTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const resolved = payload.find((item: any) => item.dataKey === 'resolved')?.value ?? 0;
  const created = payload.find((item: any) => item.dataKey === 'created')?.value ?? 0;

  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-md dark:border-gray-600 dark:bg-gray-900">
      <p className="mb-1 font-medium text-gray-900 dark:text-gray-100">{label}</p>
      <p className="text-indigo-600 dark:text-indigo-400">Resolved: {resolved}</p>
      <p className="text-slate-600 dark:text-slate-300">Created: {created}</p>
    </div>
  );
};

const BurndownTooltip: React.FC<any> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const open = payload.find((item: any) => item.dataKey === 'open')?.value ?? 0;
  const ideal = payload.find((item: any) => item.dataKey === 'ideal')?.value ?? 0;

  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-md dark:border-gray-600 dark:bg-gray-900">
      <p className="mb-1 font-medium text-gray-900 dark:text-gray-100">{label}</p>
      <p className="text-red-500">Actual open issues: {open}</p>
      <p className="text-slate-600 dark:text-slate-300">Ideal burndown: {ideal}</p>
    </div>
  );
};

const ProjectCharts: React.FC = () => {
  const [activeThroughputSeries, setActiveThroughputSeries] = useState<'all' | 'resolved' | 'created'>('all');
  const [activeBurndownSeries, setActiveBurndownSeries] = useState<'all' | 'open' | 'ideal'>('all');

  const totalResolved = THROUGHPUT_DATA.reduce((sum, row) => sum + row.resolved, 0);
  const avgPerWeek = (totalResolved / THROUGHPUT_DATA.length).toFixed(1);
  const sprintClosed = BURNDOWN_DATA[0].open - BURNDOWN_DATA[BURNDOWN_DATA.length - 1].open;
  const sprintStart = BURNDOWN_DATA[0].open;
  const isBehindSchedule = BURNDOWN_DATA.some((row) => row.open > row.ideal);

  const isThroughputVisible = (series: 'resolved' | 'created') =>
    activeThroughputSeries === 'all' || activeThroughputSeries === series;
  const isBurndownVisible = (series: 'open' | 'ideal') =>
    activeBurndownSeries === 'all' || activeBurndownSeries === series;

  const toggleThroughputSeries = (series: 'resolved' | 'created') => {
    setActiveThroughputSeries((prev) => (prev === series ? 'all' : series));
  };

  const toggleBurndownSeries = (series: 'open' | 'ideal') => {
    setActiveBurndownSeries((prev) => (prev === series ? 'all' : series));
  };

  return (
    <section className="space-y-5 [font-family:Inter,system-ui,sans-serif]">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Total resolved</p>
          <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">151</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Avg per week</p>
          <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{avgPerWeek}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Sprint progress</p>
          <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{sprintClosed} / {sprintStart} closed</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Trend</p>
          <p className="mt-1 text-2xl font-bold text-green-600 dark:text-green-400">+14% vs last sprint</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <article className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Weekly throughput</h3>
          <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">Issues created vs resolved per week</p>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={THROUGHPUT_DATA} margin={{ top: 10, right: 16, left: 0, bottom: 18 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.3} />
                <XAxis dataKey="week" tick={{ fill: '#6B7280', fontSize: 12 }} />
                <YAxis tick={{ fill: '#6B7280', fontSize: 12 }} />
                <Tooltip content={<ThroughputTooltip />} cursor={{ fill: 'transparent' }} />
                <Legend
                  verticalAlign="bottom"
                  wrapperStyle={{ paddingTop: '8px' }}
                  content={() => (
                    <div className="mt-2 flex items-center justify-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => toggleThroughputSeries('resolved')}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition ${
                          isThroughputVisible('resolved')
                            ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-500/50 dark:bg-indigo-500/20 dark:text-indigo-300'
                            : 'border-gray-300 bg-white text-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}
                      >
                        <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" />
                        Resolved
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleThroughputSeries('created')}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition ${
                          isThroughputVisible('created')
                            ? 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-500/50 dark:bg-slate-500/20 dark:text-slate-300'
                            : 'border-gray-300 bg-white text-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}
                      >
                        <span className="h-2.5 w-2.5 rounded-sm bg-slate-400" />
                        Created
                      </button>
                    </div>
                  )}
                />
                {isThroughputVisible('resolved') && (
                  <Bar dataKey="resolved" fill="#4F46E5" name="Resolved" radius={[4, 4, 0, 0]} />
                )}
                {isThroughputVisible('created') && (
                  <Bar dataKey="created" fill="#94A3B8" name="Created" radius={[4, 4, 0, 0]} />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Sprint burndown</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Remaining open issues vs ideal trajectory</p>
            </div>
            {isBehindSchedule && (
              <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-600 dark:bg-red-900/30 dark:text-red-300">
                Behind schedule
              </span>
            )}
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={BURNDOWN_DATA} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.3} />
                <XAxis dataKey="day" tick={{ fill: '#6B7280', fontSize: 12 }} />
                <YAxis label={{ value: 'Open issues', angle: -90, position: 'insideLeft', fill: '#6B7280' }} tick={{ fill: '#6B7280', fontSize: 12 }} />
                <Tooltip content={<BurndownTooltip />} cursor={{ stroke: 'transparent', fill: 'transparent' }} />
                <Legend
                  verticalAlign="bottom"
                  wrapperStyle={{ paddingTop: '8px' }}
                  content={() => (
                    <div className="mt-2 flex items-center justify-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => toggleBurndownSeries('open')}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition ${
                          isBurndownVisible('open')
                            ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-500/50 dark:bg-red-500/20 dark:text-red-300'
                            : 'border-gray-300 bg-white text-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}
                      >
                        <span className="h-2.5 w-2.5 rounded-sm bg-red-500" />
                        Actual open issues
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBurndownSeries('ideal')}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition ${
                          isBurndownVisible('ideal')
                            ? 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-500/50 dark:bg-slate-500/20 dark:text-slate-300'
                            : 'border-gray-300 bg-white text-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}
                      >
                        <span className="h-2.5 w-2.5 rounded-sm bg-slate-400" />
                        Ideal burndown
                      </button>
                    </div>
                  )}
                />
                {isBurndownVisible('open') && (
                  <Area
                    type="monotone"
                    dataKey="open"
                    stroke="none"
                    fill="#EF4444"
                    fillOpacity={0.08}
                    legendType="none"
                  />
                )}
                {isBurndownVisible('ideal') && (
                  <Area
                    type="monotone"
                    dataKey="ideal"
                    stroke="none"
                    fill="#94A3B8"
                    fillOpacity={0.08}
                    legendType="none"
                  />
                )}
                {isBurndownVisible('open') && (
                  <Line
                    type="monotone"
                    dataKey="open"
                    name="Actual open issues"
                    stroke="#EF4444"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                )}
                {isBurndownVisible('ideal') && (
                  <Line
                    type="monotone"
                    dataKey="ideal"
                    name="Ideal burndown"
                    stroke="#94A3B8"
                    strokeWidth={1.5}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>
    </section>
  );
};

export default ProjectCharts;
