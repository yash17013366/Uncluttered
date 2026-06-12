import React from 'react';
import { mockProjects } from '../../data/mockData';
import { Issue } from '../../types';
import { Clock, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { getPriorityBadgeClasses, getTypeBadgeClasses } from '../../utils/issueUi';

interface DashboardProps {
  issues: Issue[];
  userName?: string;
  onCreateIssue?: () => void;
  onViewProjects?: () => void;
  onGenerateReport?: () => void;
}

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

interface ReportMetric {
  label: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  icon: React.ReactNode;
  color: string;
}

const Dashboard: React.FC<DashboardProps> = ({ issues, userName, onCreateIssue, onViewProjects, onGenerateReport }) => {
  const todayIssues = issues.filter(issue => 
    new Date(issue.updatedAt).toDateString() === new Date().toDateString()
  );

  const stats = [
    {
      label: 'Total Issues',
      value: issues.length,
      icon: AlertCircle,
      color: 'bg-blue-50 text-blue-600'
    },
    {
      label: 'In Progress',
      value: issues.filter(i => i.status === 'in-progress').length,
      icon: Clock,
      color: 'bg-yellow-50 text-yellow-600'
    },
    {
      label: 'Completed',
      value: issues.filter(i => i.status === 'done').length,
      icon: CheckCircle,
      color: 'bg-green-50 text-green-600'
    },
    {
      label: 'Active Projects',
      value: mockProjects.length,
      icon: TrendingUp,
      color: 'bg-purple-50 text-purple-600'
    }
  ];

  const getPriorityColor = getPriorityBadgeClasses;
  const getTypeColor = getTypeBadgeClasses;

  const statusCounts = {
    todo: issues.filter((issue) => issue.status === 'todo').length,
    'in-progress': issues.filter((issue) => issue.status === 'in-progress').length,
    'peer-review': issues.filter((issue) => issue.status === 'peer-review').length,
    done: issues.filter((issue) => issue.status === 'done').length
  };

  const priorityCounts = {
    low: issues.filter((issue) => issue.priority === 'low').length,
    medium: issues.filter((issue) => issue.priority === 'medium').length,
    high: issues.filter((issue) => issue.priority === 'high').length,
    critical: issues.filter((issue) => issue.priority === 'critical').length
  };

  const total = issues.length;
  const completed = statusCounts.done;
  const inProgress = statusCounts['in-progress'];
  const avgResolutionTime = 0;

  const reportMetrics: ReportMetric[] = [
    {
      label: 'Total Issues',
      value: total,
      change: 12,
      trend: 'up',
      icon: <AlertCircle className="w-5 h-5" />,
      color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20'
    },
    {
      label: 'Completed',
      value: completed,
      change: 8,
      trend: 'up',
      icon: <CheckCircle className="w-5 h-5" />,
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

  const getStatusDistribution = (): ChartData => ({
    labels: ['To Do', 'In Progress', 'Peer Review', 'Done'],
    datasets: [{
      label: 'Issues',
      data: [statusCounts.todo, statusCounts['in-progress'], statusCounts['peer-review'], statusCounts.done],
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
  });

  const getPriorityDistribution = (): ChartData => ({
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
  });

  const SimpleBarChart: React.FC<{ data: ChartData; title: string }> = ({ data, title }) => {
    const maxValue = Math.max(...data.datasets[0].data, 1);
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{title}</h3>
        <div className="space-y-3">
          {data.labels.map((label, index) => {
            const value = data.datasets[0].data[index];
            const percentage = (value / maxValue) * 100;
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

  return (
    <div className="p-6 space-y-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Welcome back{userName ? `, ${userName}` : ''}!</h1>
        <p className="text-gray-600 dark:text-gray-400">Here's what's happening with your projects today.</p>
      </div>

      {/* Reports Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {reportMetrics.map((metric, index) => {
          return (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-soft transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{metric.value}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{metric.label}</p>
                </div>
                <div className={`p-3 rounded-lg ${metric.color}`}>
                  {metric.icon}
                </div>
              </div>
              <div className={`flex items-center space-x-1 text-sm ${
                metric.trend === 'up' ? 'text-green-600' :
                metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'
              }`}>
                <TrendingUp className={`w-4 h-4 ${metric.trend === 'down' ? 'rotate-180' : ''}`} />
                <span>{Math.abs(metric.change)}%</span>
                <span className="text-gray-500 dark:text-gray-400">trend</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Status and Priority Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SimpleBarChart data={getStatusDistribution()} title="Issues by Status" />
        <SimpleBarChart data={getPriorityDistribution()} title="Issues by Priority" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {todayIssues.map((issue) => (
                <div key={issue.id} className="flex items-start space-x-3">
                  <img
                    src={issue.assignee?.avatar}
                    alt={issue.assignee?.name}
                    className="w-8 h-8 rounded-full"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 dark:text-white">
                      <span className="font-medium">{issue.assignee?.name}</span>
                      {' '}updated{' '}
                      <span className="font-medium">{issue.key}</span>
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{issue.title}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">2 hours ago</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Assigned to Me */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Assigned to Me</h2>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {issues
                .filter(issue => issue.assignee?.id === '1')
                .map((issue) => (
                  <div key={issue.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getTypeColor(issue.type)}`}>
                          {issue.type.toUpperCase()}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(issue.priority)}`}>
                          {issue.priority.toUpperCase()}
                        </span>
                      </div>
                      <h3 className="text-sm font-medium text-gray-900 dark:text-white mt-1">{issue.key}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{issue.title}</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={onCreateIssue}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors"
          >
            Create Issue
          </button>
          <button 
            onClick={onViewProjects}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            View All Projects
          </button>
          <button 
            onClick={onGenerateReport}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Generate Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;