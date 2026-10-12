import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Clock, Target, Download, Filter, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { mockIssues, mockUsers } from '../../data/mockData';
import { http } from '../../api/http';
import { listProjects } from '../../api/projects';
import EmployeeAppraisalCard from './EmployeeAppraisalCard';
import ProjectCharts from './ProjectCharts';
import PerformanceTrends from './PerformanceTrends';
import TeamOverviewCharts from './TeamOverviewCharts';
import ContributorLeaderboard from './ContributorLeaderboard';
import EmployeeReportModal from './EmployeeReportModal';

interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor: string[];
    borderColor: string[];
    borderWidth: number;
  }[];
}

interface Metric {
  label: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  icon: React.ReactNode;
  color: string;
}

interface ReportingDashboardProps {
  userRole?: string;
}

const ReportingDashboard: React.FC<ReportingDashboardProps> = ({ userRole }) => {
  const isAdmin = userRole === 'admin';
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReportMemberId, setSelectedReportMemberId] = useState<string | undefined>(undefined);
  const [selectedProject, setSelectedProject] = useState('all');
  const [dateRange, setDateRange] = useState('30d');
  const [showProjectCharts, setShowProjectCharts] = useState(true);
  const [showPerformanceTrends, setShowPerformanceTrends] = useState(true);
  const [showTeamOverview, setShowTeamOverview] = useState(true);
  const [showEmployeePerformance, setShowEmployeePerformance] = useState(true);
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [statusCounts, setStatusCounts] = useState<any>({ todo:0, 'in-progress':0, 'peer-review':0, done:0 });
  const [priorityCounts, setPriorityCounts] = useState<any>({ low:0, medium:0, high:0, critical:0 });
  const [recentIssues, setRecentIssues] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const projs = await listProjects();
        setProjects(projs as any);
      } catch(e) { console.error(e); }
    })();
  }, []);

  // Calculate metrics based on current filters
  useEffect(() => {
    (async () => {
      try {
        const params: any = {};
        if (selectedProject !== 'all') params.projectId = selectedProject;
        const [summary, throughput] = await Promise.all([
          http.get('/reports/summary', { params }),
          http.get('/reports/throughput', { params })
        ]);
        const counts: any = { 'todo':0, 'in-progress':0, 'peer-review':0, 'done':0 };
        (summary.data.data as Array<{ _id: string; count: number }>).forEach((row) => counts[row._id] = row.count);
        setStatusCounts(counts);
        setPriorityCounts({ low:0, medium:0, high:0, critical:0 });
        const total = Object.values(counts).reduce((a: number,b: any)=> a + (b as number), 0);
        const completed = counts['done'] || 0;
        const inProgress = counts['in-progress'] || 0;
        const avgResolutionTime = 0;

    const newMetrics: Metric[] = [
      {
        label: 'Total Issues',
        value: total,
        change: 12,
        trend: 'up',
        icon: <BarChart3 className="w-5 h-5" />,
        color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20'
      },
      {
        label: 'Completed',
        value: completed,
        change: 8,
        trend: 'up',
        icon: <Target className="w-5 h-5" />,
        color: 'text-green-600 bg-green-50 dark:bg-green-900/20'
      },
      {
        label: 'In Progress',
        value: inProgress,
        change: -3,
        trend: 'down',
        icon: <Clock className="w-5 h-5" />,
        color: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20'
      },
      {
        label: 'Avg Resolution',
        value: `${avgResolutionTime}d`,
        change: -2,
        trend: 'down',
        icon: <TrendingUp className="w-5 h-5" />,
        color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20'
      }
    ];

        setMetrics(newMetrics);
        setRecentIssues(throughput.data.data || []);
      } catch(e) { console.error(e); }
    })();
  }, [selectedProject, dateRange]);

  const calculateAverageResolutionTime = (issues: any[]) => {
    if (issues.length === 0) return 0;
    
    const totalDays = issues.reduce((sum, issue) => {
      const created = new Date(issue.createdAt);
      const updated = new Date(issue.updatedAt);
      const diffTime = Math.abs(updated.getTime() - created.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return sum + diffDays;
    }, 0);
    
    return Math.round(totalDays / issues.length);
  };

  const getStatusDistribution = () => {
    const sc = statusCounts;
    return {
      labels: ['To Do', 'In Progress', 'Peer Review', 'Done'],
      datasets: [{
        label: 'Issues',
        data: [sc['todo']||0, sc['in-progress']||0, sc['peer-review']||0, sc['done']||0],
        backgroundColor: [
          'rgba(156, 163, 175, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(147, 51, 234, 0.8)',
          'rgba(34, 197, 94, 0.8)'
        ],
        borderColor: [
          'rgb(156, 163, 175)',
          'rgb(59, 130, 246)',
          'rgb(147, 51, 234)',
          'rgb(34, 197, 94)'
        ],
        borderWidth: 2
      }]
    };
  };

  const getPriorityDistribution = () => {
    return {
      labels: ['Low', 'Medium', 'High', 'Critical'],
      datasets: [{
        label: 'Issues',
        data: [priorityCounts.low, priorityCounts.medium, priorityCounts.high, priorityCounts.critical],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(234, 179, 8, 0.8)',
          'rgba(249, 115, 22, 0.8)',
          'rgba(239, 68, 68, 0.8)'
        ],
        borderColor: [
          'rgb(34, 197, 94)',
          'rgb(234, 179, 8)',
          'rgb(249, 115, 22)',
          'rgb(239, 68, 68)'
        ],
        borderWidth: 2
      }]
    };
  };

  const getTeamPerformance = () => {
    const userStats = mockUsers.map(user => {
      const userIssues = mockIssues.filter(issue => issue.assignee?.id === user.id);
      const completed = userIssues.filter(issue => issue.status === 'done').length;
      const inProgress = userIssues.filter(issue => issue.status === 'in-progress').length;
      
      return {
        name: user.name,
        avatar: user.avatar,
        total: userIssues.length,
        completed,
        inProgress,
        completionRate: userIssues.length > 0 ? Math.round((completed / userIssues.length) * 100) : 0
      };
    });

    return userStats.sort((a, b) => b.completionRate - a.completionRate);
  };

  const SimpleBarChart: React.FC<{ data: ChartData; title: string }> = ({ data, title }) => {
    const maxValue = Math.max(...data.datasets[0].data);
    
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{title}</h3>
        <div className="space-y-3">
          {data.labels.map((label, index) => {
            const value = data.datasets[0].data[index];
            const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;
            
            return (
              <div key={label} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-700 dark:text-gray-300">{label}</span>
                  <span className="font-medium text-gray-900 dark:text-white">{value}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all duration-500"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: data.datasets[0].backgroundColor[index]
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const teamPerformance = getTeamPerformance();

  const toggleSectionVisibility = (section: 'project' | 'performanceTrends' | 'teamOverview' | 'employee') => {
    if (section === 'project') {
      setShowProjectCharts((prev) => !prev);
      return;
    }
    if (section === 'performanceTrends') {
      setShowPerformanceTrends((prev) => !prev);
      return;
    }
    if (section === 'teamOverview') {
      setShowTeamOverview((prev) => !prev);
      return;
    }
    setShowEmployeePerformance((prev) => !prev);
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Employee Report Modal */}
      {showReportModal && (
        <EmployeeReportModal
          initialMemberId={selectedReportMemberId}
          onClose={() => setShowReportModal(false)}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Analytics &amp; reporting</h1>
          <p className="text-gray-600 dark:text-gray-400">Project: Alpha Dashboard  |  Sprint 6  |  Apr 2025</p>
        </div>
        <button
          type="button"
          id="admin-download-report-btn"
          onClick={() => {
            setSelectedReportMemberId(undefined);
            setShowReportModal(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-700 hover:to-purple-700 hover:shadow-indigo-500/40 active:scale-95 cursor-pointer"
        >
          <ShieldCheck className="h-4 w-4" />
          <Download className="h-4 w-4" />
          <span>Download Employee Report</span>
        </button>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Contributor leaderboard</h2>
        <ContributorLeaderboard />
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Project charts</h2>
          <button
            type="button"
            onClick={() => toggleSectionVisibility('project')}
            className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white p-2 text-gray-600 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            aria-label={showProjectCharts ? 'Collapse project charts' : 'Expand project charts'}
          >
            {showProjectCharts ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
        {showProjectCharts && <ProjectCharts />}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Performance trends</h2>
          <button
            type="button"
            onClick={() => toggleSectionVisibility('performanceTrends')}
            className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white p-2 text-gray-600 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            aria-label={showPerformanceTrends ? 'Collapse performance trends' : 'Expand performance trends'}
          >
            {showPerformanceTrends ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
        {showPerformanceTrends && <PerformanceTrends />}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Team overview</h2>
          <button
            type="button"
            onClick={() => toggleSectionVisibility('teamOverview')}
            className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white p-2 text-gray-600 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            aria-label={showTeamOverview ? 'Collapse team overview' : 'Expand team overview'}
          >
            {showTeamOverview ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
        {showTeamOverview && <TeamOverviewCharts />}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Employee performance</h2>
          <button
            type="button"
            onClick={() => toggleSectionVisibility('employee')}
            className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white p-2 text-gray-600 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            aria-label={showEmployeePerformance ? 'Collapse employee performance' : 'Expand employee performance'}
          >
            {showEmployeePerformance ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
        {showEmployeePerformance && (
          <EmployeeAppraisalCard
            onDownloadReport={(memberId) => {
              setSelectedReportMemberId(memberId);
              setShowReportModal(true);
            }}
          />
        )}
      </section>
    </div>
  );
};

export default ReportingDashboard;

