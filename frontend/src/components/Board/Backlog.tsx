import React from 'react';
import { Issue } from '../../types';
import BoardHeader from './BoardHeader';

interface BacklogProps {
  issues: Issue[];
  projects?: Array<{ _id: string; name: string; key: string }>;
  activeProjectId?: string;
  onProjectChange?: (projectId: string) => void;
  onIssueClick: (issue: Issue) => void;
  onCreateIssue: () => void;
  onNavigate: (tab: 'backlog' | 'board' | 'calendar' | 'reports') => void;
}

const Backlog: React.FC<BacklogProps> = ({ 
  issues, 
  projects = [],
  activeProjectId,
  onProjectChange,
  onIssueClick, 
  onCreateIssue, 
  onNavigate 
}) => {
  const [searchTerm, setSearchTerm] = React.useState('');

  const filtered = React.useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return issues;
    return issues.filter(i =>
      i.title.toLowerCase().includes(q) ||
      i.key.toLowerCase().includes(q) ||
      (i.project?.name || '').toLowerCase().includes(q)
    );
  }, [issues, searchTerm]);

  const grouped = React.useMemo(() => {
    return filtered.reduce<Record<string, Issue[]>>((acc, issue) => {
      (acc[issue.status] ||= []).push(issue);
      return acc;
    }, {});
  }, [filtered]);

  const order: Array<Issue['status']> = ['todo', 'in-progress', 'peer-review', 'done'];

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      <BoardHeader
        projects={projects}
        activeProjectId={activeProjectId}
        onProjectChange={onProjectChange}
        onCreateIssue={onCreateIssue}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        activeTab="backlog"
        onTabChange={onNavigate}
      />

      <div className="px-6 py-6 space-y-6">
        {order.map(status => (
          <div key={status} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div className="text-sm font-semibold text-gray-700 dark:text-gray-200 uppercase tracking-wide">
                {status.replace('-', ' ')} ({grouped[status]?.length || 0})
              </div>
            </div>
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
              {(grouped[status] || []).map(issue => (
                <li key={issue.id} className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer" onClick={() => onIssueClick(issue)}>
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <div className="text-xs text-gray-500 dark:text-gray-400">{issue.key} • {issue.project?.name || 'Unknown Project'}</div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white truncate">{issue.title}</div>
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{new Date(issue.updatedAt || issue.createdAt).toLocaleDateString()}</div>
                  </div>
                </li>
              ))}
              {(!grouped[status] || grouped[status].length === 0) && (
                <li className="px-4 py-6 text-sm text-gray-500 text-center">No issues</li>
              )}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Backlog;


