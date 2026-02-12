import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Clock, Target, Download, Calendar, Filter } from 'lucide-react';
import { mockIssues, mockUsers } from '../../data/mockData';
import { http } from '../../api/http';
import { listProjects } from '../../api/projects';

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

const ReportingDashboard: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState('all');
  const [dateRange, setDateRange] = useState('30d');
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

  return (
    <div className="p-6 space-y-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Analytics & Reports</h1>
          <p className="text-gray-600 dark:text-gray-400">Track project performance and team productivity</p>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Filters */}
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus-ring bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            >
              <option value="all">All Projects</option>
              {projects.map(project => (
                <option key={(project as any)._id} value={(project as any)._id}>
                  {project.name}
                </option>
              ))}
            </select>
            
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus-ring bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
          </div>
          
          <button className="btn-secondary flex items-center space-x-2">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <div key={index} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-soft transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${metric.color}`}>
                {metric.icon}
              </div>
              <div className={`flex items-center space-x-1 text-sm ${
                metric.trend === 'up' ? 'text-green-600' : 
                metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'
              }`}>
                <TrendingUp className={`w-4 h-4 ${
                  metric.trend === 'down' ? 'rotate-180' : ''
                }`} />
                <span>{Math.abs(metric.change)}%</span>
              </div>
            </div>
            
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{metric.value}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{metric.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <SimpleBarChart 
          data={getStatusDistribution()} 
          title="Issues by Status" 
        />
        
        {/* Priority Distribution */}
        <SimpleBarChart 
          data={getPriorityDistribution()} 
          title="Issues by Priority" 
        />
      </div>

      {/* Team Performance */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Team Performance</h3>
          <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
            <Users className="w-4 h-4" />
            <span>{teamPerformance.length} team members</span>
          </div>
        </div>
        
        <div className="space-y-4">
          {teamPerformance.map((member, index) => (
            <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <img
                src={member.avatar}
                alt={member.name}
                className="w-10 h-10 rounded-full"
              />
              
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900 dark:text-white">{member.name}</h4>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {member.completionRate}% completion rate
                  </span>
                </div>
                
                <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                  <span>{member.total} total issues</span>
                  <span>{member.completed} completed</span>
                  <span>{member.inProgress} in progress</span>
                </div>
                
                <div className="mt-2 w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${member.completionRate}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h3>
        
        <div className="space-y-3">
          {recentIssues.slice(0, 5).map((row: any, index: number) => (
            <div key={index} className="flex items-center space-x-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors">
              <div className={`w-2 h-2 rounded-full bg-purple-500`} />
              
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {row._id}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Trend sample
                </p>
              </div>
              
              <span className={`px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400`}>
                Activity
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ReportingDashboard;

