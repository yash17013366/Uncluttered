import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import RadarChart from './RadarChart';

interface EmployeeAppraisalCardProps {
  onDownloadReport?: (memberId?: string) => void;
}

type MemberRole = 'owner' | 'maintainer' | 'member';

type MemberStats = {
  efficiencyScore: number;
  issuesAssigned: number;
  issuesResolved: number;
  avgResolutionDays: number;
  bugRate: number;
  throughputPerWeek: number;
  commentCount: number;
  priorityBreakdown: { high: number; medium: number; low: number };
  typeBreakdown: { bug: number; task: number; story: number; epic: number };
  monthlyScores: number[];
};

type Member = {
  id: string;
  name: string;
  initials: string;
  role: MemberRole;
  avatarColor: string;
  stats: MemberStats;
};

const MOCK_MEMBERS: Member[] = [
  {
    id: '1', name: 'Priya Sharma', initials: 'PS', role: 'member',
    avatarColor: '#4F46E5',
    stats: {
      efficiencyScore: 87,
      issuesAssigned: 34, issuesResolved: 30,
      avgResolutionDays: 2.4,
      bugRate: 12,
      throughputPerWeek: 7.5,
      commentCount: 48,
      priorityBreakdown: { high: 10, medium: 14, low: 6 },
      typeBreakdown: { bug: 4, task: 18, story: 6, epic: 2 },
      monthlyScores: [72, 75, 80, 78, 85, 87]
    }
  },
  {
    id: '2', name: 'Arjun Mehta', initials: 'AM', role: 'maintainer',
    avatarColor: '#0891B2',
    stats: {
      efficiencyScore: 74,
      issuesAssigned: 28, issuesResolved: 21,
      avgResolutionDays: 3.8,
      bugRate: 21,
      throughputPerWeek: 5.2,
      commentCount: 31,
      priorityBreakdown: { high: 8, medium: 10, low: 3 },
      typeBreakdown: { bug: 6, task: 10, story: 4, epic: 1 },
      monthlyScores: [68, 70, 69, 73, 72, 74]
    }
  },
  {
    id: '3', name: 'Sneha Iyer', initials: 'SI', role: 'member',
    avatarColor: '#059669',
    stats: {
      efficiencyScore: 93,
      issuesAssigned: 40, issuesResolved: 38,
      avgResolutionDays: 1.9,
      bugRate: 7,
      throughputPerWeek: 9.5,
      commentCount: 72,
      priorityBreakdown: { high: 15, medium: 18, low: 5 },
      typeBreakdown: { bug: 3, task: 22, story: 10, epic: 3 },
      monthlyScores: [85, 88, 89, 91, 92, 93]
    }
  },
  {
    id: '4', name: 'Rohan Das', initials: 'RD', role: 'member',
    avatarColor: '#DC2626',
    stats: {
      efficiencyScore: 61,
      issuesAssigned: 22, issuesResolved: 14,
      avgResolutionDays: 5.1,
      bugRate: 34,
      throughputPerWeek: 3.5,
      commentCount: 19,
      priorityBreakdown: { high: 3, medium: 8, low: 3 },
      typeBreakdown: { bug: 8, task: 4, story: 2, epic: 0 },
      monthlyScores: [55, 58, 60, 57, 62, 61]
    }
  }
];

const clamp = (value: number, min = 0, max = 100) => Math.max(min, Math.min(max, value));

const calculateEfficiencyScore = (stats: MemberStats): number => {
  const rawScore = Math.round(
    (stats.issuesResolved / stats.issuesAssigned) * 0.5 * 100 +
    (1 / stats.avgResolutionDays) * 10 * 0.3 * 100 +
    (1 - stats.bugRate / 100) * 0.2 * 100
  );
  return clamp(rawScore);
};

const roleLabel = (role: MemberRole) => {
  if (role === 'owner') return 'Owner';
  if (role === 'maintainer') return 'Maintainer';
  return 'Member';
};

const scoreColor = (score: number) => {
  if (score >= 80) return '#059669';
  if (score >= 60) return '#D97706';
  return '#DC2626';
};

type RangeFilter = 'this-month' | 'last-3-months' | 'all-time';
type PerformanceCategory = 'Outstanding' | 'Strong' | 'Developing' | 'At risk';

const RANGE_OPTIONS: Array<{ value: RangeFilter; label: string; months: number }> = [
  { value: 'this-month', label: 'This month', months: 1 },
  { value: 'last-3-months', label: 'Last 3 months', months: 3 },
  { value: 'all-time', label: 'All time', months: 6 }
];

const MOCK_APPRAISAL_SCORES: Record<string, Record<RangeFilter, number>> = {
  '1': { 'this-month': 95, 'last-3-months': 90, 'all-time': 87 },
  '2': { 'this-month': 82, 'last-3-months': 78, 'all-time': 74 },
  '3': { 'this-month': 97, 'last-3-months': 93, 'all-time': 90 },
  '4': { 'this-month': 68, 'last-3-months': 64, 'all-time': 61 }
};

const round1 = (value: number) => Math.round(value * 10) / 10;

const getRangeConfig = (rangeFilter: RangeFilter) =>
  RANGE_OPTIONS.find((option) => option.value === rangeFilter) ?? RANGE_OPTIONS[0];

const getScoreForRange = (memberId: string, range: RangeFilter) => {
  return MOCK_APPRAISAL_SCORES[memberId]?.[range] ?? 70;
};

const getPerformanceCategory = (score: number): PerformanceCategory => {
  if (score >= 90) return 'Outstanding';
  if (score >= 75) return 'Strong';
  if (score >= 60) return 'Developing';
  return 'At risk';
};

const getCategoryPillClass = (category: PerformanceCategory) => {
  if (category === 'Outstanding') return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300';
  if (category === 'Strong') return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300';
  if (category === 'Developing') return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300';
  return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
};

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const scaleBreakdown = <T extends Record<string, number>>(breakdown: T, ratio: number): T => {
  const keys = Object.keys(breakdown) as Array<keyof T>;
  const scaled = {} as T;
  keys.forEach((key) => {
    scaled[key] = Math.max(0, Math.round(breakdown[key] * ratio));
  });
  return scaled;
};

const getDerivedStatsForRange = (stats: MemberStats, months: number): MemberStats => {
  const ratio = months / 6;
  const slicedScores = stats.monthlyScores.slice(-months);
  const recentAverage = slicedScores.length ? sum(slicedScores) / slicedScores.length : 0;
  const overallAverage = stats.monthlyScores.length ? sum(stats.monthlyScores) / stats.monthlyScores.length : 0;
  const trendDelta = (recentAverage - overallAverage) / 100;

  const issuesAssigned = Math.max(1, Math.round(stats.issuesAssigned * ratio));
  const issuesResolved = clamp(
    Math.round(stats.issuesResolved * ratio + trendDelta * 3),
    0,
    issuesAssigned
  );
  const avgResolutionDays = round1(clamp(stats.avgResolutionDays * (1 - trendDelta * 0.25), 0.6, 30));
  const bugRate = clamp(Math.round(stats.bugRate - trendDelta * 10), 1, 99);
  const throughputPerWeek = round1(issuesResolved / Math.max(months * 4, 1));
  const commentCount = Math.max(1, Math.round(stats.commentCount * ratio + trendDelta * 10));

  return {
    ...stats,
    efficiencyScore: 0,
    issuesAssigned,
    issuesResolved,
    avgResolutionDays,
    bugRate,
    throughputPerWeek,
    commentCount,
    priorityBreakdown: scaleBreakdown(stats.priorityBreakdown, ratio),
    typeBreakdown: scaleBreakdown(stats.typeBreakdown, ratio),
    monthlyScores: slicedScores
  };
};

const EmployeeAppraisalCard: React.FC<EmployeeAppraisalCardProps> = ({ onDownloadReport }) => {
  const [expandedMemberIds, setExpandedMemberIds] = useState<Record<string, boolean>>({});
  const [selectedMonthByMember, setSelectedMonthByMember] = useState<Record<string, number>>({});
  const [rangeFilter, setRangeFilter] = useState<RangeFilter>('this-month');

  const rangeConfig = useMemo(() => getRangeConfig(rangeFilter), [rangeFilter]);

  const membersForRange = useMemo(() => {
    return MOCK_MEMBERS.map((member) => {
      const derivedStats = getDerivedStatsForRange(member.stats, rangeConfig.months);
      return { ...member, stats: derivedStats };
    });
  }, [rangeConfig.months]);

  const teamSummary = useMemo(() => {
    const totalMembers = membersForRange.length;
    const avgEfficiency = totalMembers
      ? Math.round(membersForRange.reduce((total, member) => total + getScoreForRange(member.id, rangeFilter), 0) / totalMembers)
      : 0;
    const avgResolution = totalMembers
      ? round1(membersForRange.reduce((total, member) => total + member.stats.avgResolutionDays, 0) / totalMembers).toFixed(1)
      : '0.0';
    const totalResolved = membersForRange.reduce((total, member) => total + member.stats.issuesResolved, 0);

    return { avgEfficiency, avgResolution, totalResolved };
  }, [membersForRange, rangeFilter]);

  const toggleExpanded = (memberId: string) => {
    setExpandedMemberIds((prev) => ({ ...prev, [memberId]: !prev[memberId] }));
  };

  return (
    <section className="space-y-5 [font-family:Inter,system-ui,sans-serif]">
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Team appraisals</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Performance overview for the current delivery cycle.</p>
        </div>
        <div className="flex items-center gap-3">
          {onDownloadReport && (
            <button
              type="button"
              onClick={() => onDownloadReport()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300 dark:hover:bg-indigo-900/50"
            >
              <Download className="h-4 w-4" />
              <span>Download Report</span>
            </button>
          )}
          <select
            value={rangeFilter}
            onChange={(event) => setRangeFilter(event.target.value as RangeFilter)}
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200 md:w-52"
          >
            {RANGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800 md:grid-cols-3">
        <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/60">
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Avg efficiency</p>
          <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{teamSummary.avgEfficiency}</p>
        </div>
        <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/60">
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Avg resolution time</p>
          <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{teamSummary.avgResolution}d</p>
        </div>
        <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/60">
          <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Total resolved ({rangeConfig.label.toLowerCase()})</p>
          <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">{teamSummary.totalResolved}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {membersForRange.map((member) => {
          const computedScore = getScoreForRange(member.id, rangeFilter);
          const ringColor = scoreColor(computedScore);
          const category = getPerformanceCategory(computedScore);
          const percentage = computedScore;
          const isExpanded = !!expandedMemberIds[member.id];

          const priorityTotal = member.stats.priorityBreakdown.high + member.stats.priorityBreakdown.medium + member.stats.priorityBreakdown.low;
          const typeTotal = member.stats.typeBreakdown.bug + member.stats.typeBreakdown.task + member.stats.typeBreakdown.story + member.stats.typeBreakdown.epic;

          const sparklineBarWidth = 12;
          const sparklineGap = 6;
          const sparklineHeight = 42;
          const selectedMonthIndex = selectedMonthByMember[member.id] ?? member.stats.monthlyScores.length - 1;
          const selectedMonthScore = member.stats.monthlyScores[selectedMonthIndex] ?? member.stats.monthlyScores[member.stats.monthlyScores.length - 1] ?? 0;

          return (
            <article key={member.id} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-semibold text-white"
                    style={{ backgroundColor: member.avatarColor }}
                  >
                    {member.initials}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-gray-100">{member.name}</p>
                    <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                      {roleLabel(member.role)}
                    </span>
                    <span className={`ml-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getCategoryPillClass(category)}`}>
                      {category}
                    </span>
                  </div>
                </div>

                <div className="relative h-20 w-20">
                  <svg viewBox="0 0 42 42" className="h-20 w-20 -rotate-90">
                    <circle cx="21" cy="21" r="16" fill="none" stroke="#6B7280" strokeOpacity={0.25} strokeWidth="4" />
                    <circle
                      cx="21"
                      cy="21"
                      r="16"
                      fill="none"
                      stroke={ringColor}
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={`${(percentage / 100) * 100.5} 100.5`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-lg font-bold text-gray-900 dark:text-gray-100">
                    {computedScore}
                  </div>
                </div>
              </div>

              <div className="mb-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                  {member.stats.issuesResolved}/{member.stats.issuesAssigned} resolved
                </span>
                <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                  {member.stats.avgResolutionDays}d avg
                </span>
                <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                  {member.stats.bugRate}% bugs
                </span>
                <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                  {member.stats.throughputPerWeek}/wk
                </span>
              </div>

              <div className="mb-4 rounded-lg bg-gray-50 p-3 dark:bg-gray-700/60">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">Monthly trend</p>
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                    Month {selectedMonthIndex + 1}: {selectedMonthScore}
                  </span>
                </div>
                <svg
                  viewBox={`0 0 ${(sparklineBarWidth + sparklineGap) * member.stats.monthlyScores.length} ${sparklineHeight}`}
                  className="h-14 w-full"
                >
                  {member.stats.monthlyScores.map((score, index) => {
                    const normalized = clamp(score);
                    const barHeight = (normalized / 100) * sparklineHeight;
                    const x = index * (sparklineBarWidth + sparklineGap);
                    const y = sparklineHeight - barHeight;
                    const isSelected = index === selectedMonthIndex;
                    return (
                      <rect
                        key={`${member.id}-month-${index}`}
                        x={x}
                        y={y}
                        width={sparklineBarWidth}
                        height={barHeight}
                        rx={2}
                        fill={member.avatarColor}
                        fillOpacity={isSelected ? 1 : 0.6}
                        className="cursor-pointer transition-opacity"
                        onClick={() => setSelectedMonthByMember((prev) => ({ ...prev, [member.id]: index }))}
                      />
                    );
                  })}
                </svg>
              </div>

              <div className="mb-3">
                <div className="mb-1 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>Priority breakdown</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                  <div className="flex h-full w-full">
                    <div
                      className="h-full bg-red-500"
                      style={{ width: `${priorityTotal ? (member.stats.priorityBreakdown.high / priorityTotal) * 100 : 0}%` }}
                    />
                    <div
                      className="h-full bg-amber-500"
                      style={{ width: `${priorityTotal ? (member.stats.priorityBreakdown.medium / priorityTotal) * 100 : 0}%` }}
                    />
                    <div
                      className="h-full bg-gray-400"
                      style={{ width: `${priorityTotal ? (member.stats.priorityBreakdown.low / priorityTotal) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mb-5">
                <div className="mb-1 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>Type breakdown</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                  <div className="flex h-full w-full">
                    <div
                      className="h-full bg-red-500"
                      style={{ width: `${typeTotal ? (member.stats.typeBreakdown.bug / typeTotal) * 100 : 0}%` }}
                    />
                    <div
                      className="h-full bg-blue-500"
                      style={{ width: `${typeTotal ? (member.stats.typeBreakdown.task / typeTotal) * 100 : 0}%` }}
                    />
                    <div
                      className="h-full bg-purple-500"
                      style={{ width: `${typeTotal ? (member.stats.typeBreakdown.story / typeTotal) * 100 : 0}%` }}
                    />
                    <div
                      className="h-full bg-teal-500"
                      style={{ width: `${typeTotal ? (member.stats.typeBreakdown.epic / typeTotal) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleExpanded(member.id)}
                  className="flex-1 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                  {isExpanded ? 'Hide full appraisal' : 'View full appraisal'}
                </button>
                {onDownloadReport && (
                  <button
                    type="button"
                    onClick={() => onDownloadReport(member.id)}
                    title={'Download ' + member.name + "'s PDF Report"}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300 dark:hover:bg-indigo-900/50"
                  >
                    <Download className="h-4 w-4" />
                    <span>PDF</span>
                  </button>
                )}
              </div>

              {isExpanded && (
                <div className="mt-5 rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/30">
                  <RadarChart stats={member.stats} color={member.avatarColor} />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default EmployeeAppraisalCard;
