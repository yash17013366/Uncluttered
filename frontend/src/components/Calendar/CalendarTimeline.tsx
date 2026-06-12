import React, { useMemo, useState } from 'react';
import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameDay,
  isWithinInterval,
  parseISO,
  startOfMonth,
  startOfWeek
} from 'date-fns';
import { X } from 'lucide-react';

const MOCK_ISSUES = [
  { id: '1', title: 'Fix login redirect bug', type: 'bug', priority: 'high',
    status: 'resolved', assignee: 'Sneha Iyer', assigneeInitials: 'SI',
    assigneeColor: '#059669', createdDate: '2026-04-03', dueDate: '2026-04-07',
    resolvedDate: '2026-04-06' },
  { id: '2', title: 'Design onboarding flow', type: 'task', priority: 'medium',
    status: 'in-progress', assignee: 'Priya Sharma', assigneeInitials: 'PS',
    assigneeColor: '#4F46E5', createdDate: '2026-04-05', dueDate: '2026-04-14',
    resolvedDate: null },
  { id: '3', title: 'API rate limiting', type: 'task', priority: 'high',
    status: 'resolved', assignee: 'Arjun Mehta', assigneeInitials: 'AM',
    assigneeColor: '#0891B2', createdDate: '2026-04-07', dueDate: '2026-04-10',
    resolvedDate: '2026-04-11' },
  { id: '4', title: 'Write test suite for auth', type: 'story', priority: 'medium',
    status: 'todo', assignee: 'Rohan Das', assigneeInitials: 'RD',
    assigneeColor: '#DC2626', createdDate: '2026-04-08', dueDate: '2026-04-18',
    resolvedDate: null },
  { id: '5', title: 'Dashboard performance audit', type: 'task', priority: 'low',
    status: 'in-progress', assignee: 'Sneha Iyer', assigneeInitials: 'SI',
    assigneeColor: '#059669', createdDate: '2026-04-10', dueDate: '2026-04-22',
    resolvedDate: null },
  { id: '6', title: 'Mobile nav overflow fix', type: 'bug', priority: 'high',
    status: 'resolved', assignee: 'Priya Sharma', assigneeInitials: 'PS',
    assigneeColor: '#4F46E5', createdDate: '2026-04-12', dueDate: '2026-04-15',
    resolvedDate: '2026-04-14' },
  { id: '7', title: 'Refactor settings page', type: 'task', priority: 'low',
    status: 'todo', assignee: 'Arjun Mehta', assigneeInitials: 'AM',
    assigneeColor: '#0891B2', createdDate: '2026-04-14', dueDate: '2026-04-28',
    resolvedDate: null },
  { id: '8', title: 'Export CSV feature', type: 'story', priority: 'medium',
    status: 'in-progress', assignee: 'Rohan Das', assigneeInitials: 'RD',
    assigneeColor: '#DC2626', createdDate: '2026-04-16', dueDate: '2026-04-30',
    resolvedDate: null },
  { id: '9', title: 'Notification bell wiring', type: 'task', priority: 'medium',
    status: 'todo', assignee: 'Sneha Iyer', assigneeInitials: 'SI',
    assigneeColor: '#059669', createdDate: '2026-04-18', dueDate: '2026-04-25',
    resolvedDate: null },
  { id: '10', title: 'High priority crash on board', type: 'bug', priority: 'high',
    status: 'todo', assignee: 'Rohan Das', assigneeInitials: 'RD',
    assigneeColor: '#DC2626', createdDate: '2026-04-20', dueDate: '2026-04-24',
    resolvedDate: null },
];

const SPRINT_BANDS = [
  { label: 'Sprint 5', start: '2026-04-01', end: '2026-04-14', color: '#4F46E520' },
  { label: 'Sprint 6', start: '2026-04-15', end: '2026-04-30', color: '#059669twentieth' },
];

type FilterState = {
  assignee: string;
  priority: string;
  status: string;
  type: string;
};

const calendarMonth = parseISO('2026-04-01');
const today = parseISO('2026-04-24');
const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const toBandColor = (value: string) => value.replace('twentieth', '20');

const truncateTitle = (title: string) => (title.length > 18 ? `${title.slice(0, 18)}...` : title);

const statusDotClass = (status: string) => {
  if (status === 'resolved') return 'bg-emerald-500';
  if (status === 'in-progress') return 'bg-blue-500';
  return 'bg-gray-400';
};

const priorityBorder = (priority: string) => {
  if (priority === 'high') return '#DC2626';
  if (priority === 'medium') return '#F59E0B';
  return '#94A3B8';
};

const CalendarTimeline: React.FC = () => {
  const [filters, setFilters] = useState<FilterState>({
    assignee: 'all',
    priority: 'all',
    status: 'all',
    type: 'all'
  });
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthStart = startOfMonth(calendarMonth);
  const monthEnd = endOfMonth(calendarMonth);
  const gridStart = startOfWeek(monthStart);
  const gridEnd = endOfWeek(monthEnd);
  const allDays = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const weeks = useMemo(() => {
    const result: Date[][] = [];
    for (let i = 0; i < allDays.length; i += 7) result.push(allDays.slice(i, i + 7));
    return result;
  }, [allDays]);

  const filteredIssues = useMemo(() => {
    return MOCK_ISSUES.filter((issue) => {
      if (filters.assignee !== 'all' && issue.assignee !== filters.assignee) return false;
      if (filters.priority !== 'all' && issue.priority !== filters.priority) return false;
      if (filters.status !== 'all' && issue.status !== filters.status) return false;
      if (filters.type !== 'all' && issue.type !== filters.type) return false;
      return true;
    });
  }, [filters]);

  const issuesByDate = useMemo(() => {
    const map = new Map<string, typeof MOCK_ISSUES>();
    allDays.forEach((day) => {
      const key = format(day, 'yyyy-MM-dd');
      map.set(
        key,
        filteredIssues.filter((issue) => issue.dueDate === key)
      );
    });
    return map;
  }, [allDays, filteredIssues]);

  const selectedDateIssues = selectedDate
    ? issuesByDate.get(format(selectedDate, 'yyyy-MM-dd')) ?? []
    : [];

  const resolvedCount = MOCK_ISSUES.filter((issue) => issue.status === 'resolved').length;
  const notResolvedCount = MOCK_ISSUES.filter((issue) => issue.status !== 'resolved').length;
  const overdueCount = MOCK_ISSUES.filter((issue) => {
    const due = parseISO(issue.dueDate);
    return isBefore(due, today) && issue.status !== 'resolved';
  }).length;

  const clearFilters = () => {
    setFilters({ assignee: 'all', priority: 'all', status: 'all', type: 'all' });
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen dark:bg-transparent">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Calendar</h1>
        <p className="text-gray-600 dark:text-gray-400">Issue due-date overlays with sprint context.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <span className="rounded-full border border-gray-200 bg-white px-3 py-1 text-sm text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200">
          10 issues this month
        </span>
        <span className="rounded-full border border-gray-200 bg-white px-3 py-1 text-sm text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200">
          {resolvedCount} resolved
        </span>
        <span className="rounded-full border border-gray-200 bg-white px-3 py-1 text-sm text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200">
          {notResolvedCount} in progress / to do
        </span>
        <span className="rounded-full border border-gray-200 bg-white px-3 py-1 text-sm dark:border-gray-600 dark:bg-gray-800">
          <span className={overdueCount > 0 ? 'text-red-600' : 'text-gray-700 dark:text-gray-200'}>{overdueCount} overdue</span>
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-800">
        <div className="flex flex-wrap items-center gap-2">
          <select value={filters.assignee} onChange={(e) => setFilters((prev) => ({ ...prev, assignee: e.target.value }))} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200">
            <option value="all">Assignee: All</option>
            <option value="Sneha Iyer">Sneha Iyer</option>
            <option value="Priya Sharma">Priya Sharma</option>
            <option value="Arjun Mehta">Arjun Mehta</option>
            <option value="Rohan Das">Rohan Das</option>
          </select>
          <select value={filters.priority} onChange={(e) => setFilters((prev) => ({ ...prev, priority: e.target.value }))} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200">
            <option value="all">Priority: All</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select value={filters.status} onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200">
            <option value="all">Status: All</option>
            <option value="todo">To do</option>
            <option value="in-progress">In progress</option>
            <option value="resolved">Resolved</option>
          </select>
          <select value={filters.type} onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value }))} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200">
            <option value="all">Type: All</option>
            <option value="bug">Bug</option>
            <option value="task">Task</option>
            <option value="story">Story</option>
          </select>
          <button type="button" onClick={clearFilters} className="px-2 py-1 text-sm font-medium text-indigo-600 hover:text-indigo-700">
            Clear filters
          </button>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-300">Showing {filteredIssues.length} issues</p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
        <div className="mb-2 grid grid-cols-7">
          {weekDays.map((day) => (
            <div key={day} className="px-2 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              {day}
            </div>
          ))}
        </div>

        <div className="space-y-2">
          {weeks.map((week, weekIndex) => {
            const weekStart = week[0];
            const weekEnd = week[6];
            const overlappingBands = SPRINT_BANDS.filter((band) =>
              isWithinInterval(parseISO(band.start), { start: weekStart, end: weekEnd }) ||
              isWithinInterval(parseISO(band.end), { start: weekStart, end: weekEnd }) ||
              (isBefore(parseISO(band.start), weekStart) && isBefore(weekEnd, parseISO(band.end)))
            );

            return (
              <div key={`week-${weekIndex}`} className="relative">
                {overlappingBands.length > 0 && (
                  <div className="mb-1 space-y-1">
                    {overlappingBands.map((band) => {
                      const start = parseISO(band.start);
                      const end = parseISO(band.end);
                      const startIndex = Math.max(0, Math.floor((start.getTime() - weekStart.getTime()) / (1000 * 60 * 60 * 24)));
                      const endIndex = Math.min(6, Math.floor((end.getTime() - weekStart.getTime()) / (1000 * 60 * 60 * 24)));
                      const widthPct = ((endIndex - startIndex + 1) / 7) * 100;
                      const leftPct = (startIndex / 7) * 100;

                      return (
                        <div
                          key={`${band.label}-${weekIndex}`}
                          className="absolute top-0 h-1.5 rounded-full"
                          style={{ left: `${leftPct}%`, width: `${widthPct}%`, backgroundColor: toBandColor(band.color) }}
                          title={band.label}
                        >
                          <span className="absolute -top-4 left-0 text-[10px] font-medium text-gray-500 dark:text-gray-300">
                            {band.label}
                          </span>
                        </div>
                      );
                    })}
                    <div className="h-4" />
                  </div>
                )}

                <div className="grid grid-cols-7 gap-2">
                  {week.map((day) => {
                    const key = format(day, 'yyyy-MM-dd');
                    const dayIssues = issuesByDate.get(key) ?? [];
                    const visibleIssues = dayIssues.slice(0, 2);
                    const moreCount = Math.max(0, dayIssues.length - 2);
                    const isCurrentMonth = format(day, 'MM') === format(calendarMonth, 'MM');
                    const isToday = isSameDay(day, today);
                    const isPast = isBefore(day, today) && !isToday;

                    return (
                      <button
                        type="button"
                        key={key}
                        onClick={() => setSelectedDate(day)}
                        className={`min-h-[120px] rounded-lg border p-2 text-left transition hover:border-indigo-300 ${
                          isToday
                            ? 'border-indigo-300 bg-indigo-50/40 dark:border-indigo-500/70 dark:bg-indigo-900/20'
                            : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
                        } ${!isCurrentMonth ? 'bg-gray-50 dark:bg-gray-800/50' : ''}`}
                      >
                        <div className={isPast ? 'opacity-60' : ''}>
                          <div className="mb-2">
                            {isToday ? (
                              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white">
                                {format(day, 'd')}
                              </span>
                            ) : (
                              <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{format(day, 'd')}</span>
                            )}
                          </div>

                          <div className="space-y-1">
                            {visibleIssues.map((issue) => {
                              const isOverdue = isBefore(parseISO(issue.dueDate), today) && issue.status !== 'resolved';
                              return (
                                <div
                                  key={issue.id}
                                  className={`group relative flex items-center gap-1 rounded px-1.5 py-1 text-[10px] text-gray-700 dark:text-gray-200 ${
                                    isOverdue ? 'bg-red-50 dark:bg-red-900/20' : 'bg-gray-100/80 dark:bg-gray-700/80'
                                  }`}
                                  style={{ borderLeft: `3px solid ${priorityBorder(issue.priority)}` }}
                                >
                                  <span
                                    className="flex h-4 w-4 items-center justify-center rounded-full text-[8px] font-semibold text-white"
                                    style={{ backgroundColor: issue.assigneeColor }}
                                  >
                                    {issue.assigneeInitials}
                                  </span>
                                  <span className="max-w-[90px] truncate">{truncateTitle(issue.title)}</span>
                                  <span className={`ml-auto h-1.5 w-1.5 rounded-full ${statusDotClass(issue.status)}`} />

                                  <div className="pointer-events-none absolute left-0 top-6 z-20 hidden w-56 rounded-md border border-gray-200 bg-white p-2 text-[11px] text-gray-700 shadow-lg group-hover:block dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200">
                                    <p className="font-semibold">{issue.title}</p>
                                    <p>Assignee: {issue.assignee}</p>
                                    <p>Due: {format(parseISO(issue.dueDate), 'MMM d, yyyy')}</p>
                                    <p className="capitalize">Status: {issue.status}</p>
                                    <p className="capitalize">Priority: {issue.priority}</p>
                                  </div>
                                </div>
                              );
                            })}
                            {moreCount > 0 && <p className="text-[11px] text-gray-500 dark:text-gray-400">+{moreCount} more</p>}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedDate && (
        <div className="fixed inset-0 z-50 bg-black/30" onClick={() => setSelectedDate(null)}>
          <aside
            className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl dark:bg-gray-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-700">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">{format(selectedDate, 'EEEE, MMMM d')}</h2>
              <button type="button" onClick={() => setSelectedDate(null)} className="text-gray-500 hover:text-gray-700 dark:text-gray-300">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 p-4">
              {selectedDateIssues.length === 0 && <p className="text-sm text-gray-500 dark:text-gray-400">No issues due</p>}
              {selectedDateIssues.map((issue) => (
                <div key={issue.id} className="rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                  <p className="font-medium text-gray-900 dark:text-gray-100">{issue.title}</p>
                  <div className="mt-2 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-semibold text-white" style={{ backgroundColor: issue.assigneeColor }}>
                      {issue.assigneeInitials}
                    </span>
                    <span>{issue.assignee}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs capitalize text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                      {issue.type}
                    </span>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs capitalize text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                      {issue.priority}
                    </span>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs capitalize text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                      {issue.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default CalendarTimeline;

