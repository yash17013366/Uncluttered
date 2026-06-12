import React from 'react';

const CONTRIBUTORS = [
  {
    rank: 1, name: 'Sneha Iyer', initials: 'SI', avatarColor: '#059669',
    resolved: 38, comments: 72, attachments: 14, avgDays: 1.9,
    weeklyTrend: [6, 8, 9, 10, 8, 11, 9],
    badge: 'Top performer'
  },
  {
    rank: 2, name: 'Priya Sharma', initials: 'PS', avatarColor: '#4F46E5',
    resolved: 30, comments: 48, attachments: 9, avgDays: 2.4,
    weeklyTrend: [5, 6, 7, 6, 8, 7, 8],
    badge: null
  },
  {
    rank: 3, name: 'Arjun Mehta', initials: 'AM', avatarColor: '#0891B2',
    resolved: 21, comments: 31, attachments: 5, avgDays: 3.8,
    weeklyTrend: [4, 5, 4, 5, 5, 4, 6],
    badge: null
  },
  {
    rank: 4, name: 'Rohan Das', initials: 'RD', avatarColor: '#DC2626',
    resolved: 14, comments: 19, attachments: 2, avgDays: 5.1,
    weeklyTrend: [3, 2, 4, 3, 2, 3, 4],
    badge: 'Needs support'
  }
];

const getRankStyle = (rank: number) => {
  if (rank === 1) return { bg: '#F59E0B', text: 'text-white' };
  if (rank === 2) return { bg: '#94A3B8', text: 'text-white' };
  if (rank === 3) return { bg: '#CD7C2F', text: 'text-white' };
  return { bg: '#E5E7EB', text: 'text-gray-700' };
};

const TrendSparkline: React.FC<{ points: number[] }> = ({ points }) => {
  const width = 60;
  const height = 24;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = Math.max(max - min, 1);
  const step = width / (points.length - 1);
  const lineColor = points[points.length - 1] >= points[0] ? '#16A34A' : '#DC2626';

  const polylinePoints = points
    .map((value, index) => {
      const x = step * index;
      const y = height - ((value - min) / range) * (height - 2) - 1;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <polyline points={polylinePoints} fill="none" stroke={lineColor} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

const ContributorLeaderboard: React.FC = () => {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="border-b border-gray-200 dark:border-gray-700">
            <tr className="text-left text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
              <th className="px-3 py-3">Rank</th>
              <th className="px-3 py-3">Member</th>
              <th className="px-3 py-3">Issues resolved</th>
              <th className="px-3 py-3">Avg resolution</th>
              <th className="px-3 py-3">Comments</th>
              <th className="px-3 py-3">Weekly trend</th>
              <th className="px-3 py-3">Badge</th>
            </tr>
          </thead>
          <tbody>
            {CONTRIBUTORS.map((contributor) => {
              const rankStyle = getRankStyle(contributor.rank);
              return (
                <tr
                  key={contributor.rank}
                  className={`border-b border-gray-100 transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/40 ${
                    contributor.rank === 1 ? 'border-l-4 border-l-amber-400' : ''
                  }`}
                >
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold ${rankStyle.text}`}
                      style={{ backgroundColor: rankStyle.bg }}
                    >
                      #{contributor.rank}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-white"
                        style={{ backgroundColor: contributor.avatarColor }}
                      >
                        {contributor.initials}
                      </div>
                      <span className="font-medium text-gray-900 dark:text-gray-100">{contributor.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-gray-800 dark:text-gray-200">{contributor.resolved}</td>
                  <td className="px-3 py-3 text-gray-800 dark:text-gray-200">{contributor.avgDays}d</td>
                  <td className="px-3 py-3 text-gray-800 dark:text-gray-200">{contributor.comments}</td>
                  <td className="px-3 py-3">
                    <TrendSparkline points={contributor.weeklyTrend} />
                  </td>
                  <td className="px-3 py-3">
                    {contributor.badge === 'Top performer' && (
                      <span className="rounded-full px-2.5 py-1 text-xs font-medium" style={{ backgroundColor: '#DCFCE7', color: '#15803D' }}>
                        Top performer
                      </span>
                    )}
                    {contributor.badge === 'Needs support' && (
                      <span className="rounded-full px-2.5 py-1 text-xs font-medium" style={{ backgroundColor: '#FEE2E2', color: '#DC2626' }}>
                        Needs support
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <span className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700 dark:bg-gray-700 dark:text-gray-200">
          104 total issues resolved this sprint
        </span>
        <span className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700 dark:bg-gray-700 dark:text-gray-200">
          170 comments posted
        </span>
        <span className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700 dark:bg-gray-700 dark:text-gray-200">
          30 files attached
        </span>
        <span className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700 dark:bg-gray-700 dark:text-gray-200">
          2.9d team avg resolution
        </span>
        <span className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700 dark:bg-gray-700 dark:text-gray-200">
          Sneha is 2.1x faster than team avg
        </span>
      </div>
    </section>
  );
};

export default ContributorLeaderboard;
