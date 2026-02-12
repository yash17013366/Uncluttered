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

  return (
    <div className="p-6 space-y-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Welcome back{userName ? `, ${userName}` : ''}!</h1>
        <p className="text-gray-600 dark:text-gray-400">Here's what's happening with your projects today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          );
        })}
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