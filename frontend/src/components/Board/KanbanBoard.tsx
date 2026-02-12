import React from 'react';
import { Issue } from '../../types';
import IssueCard from './IssueCard';
import { Plus } from 'lucide-react';
import BoardHeader from './BoardHeader';

interface KanbanBoardProps {
  issues: Issue[];
  projects?: Array<{ _id: string; name: string; key: string }>;
  activeProjectId?: string;
  onProjectChange?: (projectId: string) => void;
  onIssueClick: (issue: Issue) => void;
  onCreateIssue: () => void;
  selectedIssues?: Issue[];
  onIssueSelect?: (issue: Issue, selected: boolean) => void;
  onDeselectAll?: () => void;
  onIssueUpdate?: (issue: Issue) => void;
  onNavigate?: (tab: 'backlog' | 'board' | 'calendar' | 'reports') => void;
}

const KanbanBoard: React.FC<KanbanBoardProps> = ({ 
  issues,
  projects = [],
  activeProjectId,
  onProjectChange,
  onIssueClick, 
  onCreateIssue, 
  selectedIssues = [], 
  onIssueSelect,
  onDeselectAll,
  onIssueUpdate,
  onNavigate
}) => {

  const columns = [
    { id: 'todo', title: 'To Do', status: 'todo' as const },
    { id: 'in-progress', title: 'In Progress', status: 'in-progress' as const },
    { id: 'peer-review', title: 'Peer Review', status: 'peer-review' as const },
    { id: 'done', title: 'Done', status: 'done' as const }
  ];

  const [searchTerm, setSearchTerm] = React.useState('');

  const getIssuesByStatus = (status: string) => {
    return issues
      .filter(issue => issue.status === status)
      .filter(issue => {
        const q = searchTerm.trim().toLowerCase();
        if (!q) return true;
        return (
          issue.title.toLowerCase().includes(q) ||
          issue.key.toLowerCase().includes(q) ||
          (issue.project?.name || '').toLowerCase().includes(q)
        );
      });
  };

  const [draggedIssueId, setDraggedIssueId] = React.useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = React.useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, issue: Issue) => {
    const issueId = (issue as any)._id || issue.id;
    setDraggedIssueId(issueId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', issueId);
  };

  const handleDragEnd = (e?: React.DragEvent) => {
    // Reset opacity of dragged element
    if (e?.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = '1';
    }
    setDraggedIssueId(null);
    setDragOverColumn(null);
  };

  const handleDragOver = (e: React.DragEvent, columnId: string) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    setDragOverColumn(columnId);
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, newStatus: Issue['status']) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverColumn(null);
    
    const issueId = e.dataTransfer.getData('text/plain');
    if (!issueId) {
      console.warn('No issue ID found in drop data');
      return;
    }
    
    // Find issue by matching both id and _id formats
    const updatedIssue = issues.find(issue => {
      const currentId = (issue as any)._id || issue.id;
      return currentId === issueId || currentId?.toString() === issueId;
    });
    
    if (!updatedIssue) {
      console.warn('Issue not found:', issueId);
      setDraggedIssueId(null);
      return;
    }
    
    if (updatedIssue.status === newStatus) {
      // No change needed
      setDraggedIssueId(null);
      return;
    }
    
    if (onIssueUpdate) {
      onIssueUpdate({
        ...updatedIssue,
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
    }
    
    setDraggedIssueId(null);
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      <BoardHeader 
        projects={projects}
        activeProjectId={activeProjectId}
        onProjectChange={onProjectChange}
        onCreateIssue={onCreateIssue} 
        searchTerm={searchTerm} 
        onSearchChange={setSearchTerm} 
        activeTab="board" 
        onTabChange={onNavigate} 
      />

      {/* Vertical Kanban Board Layout */}
      <div className="px-6 pt-6 pb-6 flex gap-4 overflow-x-auto">
        {columns.map((column) => {
          const columnIssues = getIssuesByStatus(column.status);
          
          return (
            <div 
              key={column.id} 
              className={`flex-shrink-0 w-[320px] bg-white dark:bg-gray-800 rounded-lg border-2 transition-all flex flex-col ${
                dragOverColumn === column.id 
                  ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/10 shadow-lg' 
                  : 'border-gray-200 dark:border-gray-700 shadow-sm'
              }`}
            >
              {/* Column Header - Fixed at top */}
              <div className="flex-shrink-0 bg-white dark:bg-gray-800 px-4 py-3 border-b border-gray-200 dark:border-gray-700 rounded-t-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <h2 className="font-semibold text-gray-900 dark:text-white text-sm uppercase tracking-wide">
                      {column.title}
                    </h2>
                    <span className="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-medium px-2 py-1 rounded-full">
                      {columnIssues.length}
                    </span>
                  </div>
                  <button
                    onClick={onCreateIssue}
                    className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                    title="Add issue"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {/* Column Content - Scrollable vertical list */}
              <div
                className={`flex-1 p-3 space-y-3 overflow-y-auto transition-colors ${
                  dragOverColumn === column.id ? 'bg-purple-50/50 dark:bg-purple-900/5' : ''
                }`}
                style={{ minHeight: '400px', maxHeight: 'calc(100vh - 280px)' }}
                onDragOver={(e) => handleDragOver(e, column.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, column.status)}
              >
                {columnIssues.map((issue, index) => {
                  const issueId = (issue as any)._id || issue.id;
                  // Ensure unique key by combining ID with column and index to prevent duplicates
                  const uniqueKey = issueId ? `${issueId}-${column.id}-${index}` : `issue-${column.id}-${index}`;
                  return (
                    <IssueCard 
                      key={uniqueKey}
                      issue={issue} 
                      onClick={() => onIssueClick(issue)}
                      selected={selectedIssues.some(selected => {
                        const selectedId = (selected as any)._id || selected.id;
                        return selectedId === issueId || selectedId?.toString() === issueId?.toString();
                      })}
                      onSelect={(selected) => onIssueSelect?.(issue, selected)}
                      onDragStart={(e) => handleDragStart(e, issue)}
                      onDragEnd={handleDragEnd}
                    />
                  );
                })}
                
                {/* Empty state for columns */}
                {columnIssues.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-16 text-gray-400 dark:text-gray-500">
                    <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center mb-3">
                      <Plus className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">No issues</p>
                    <p className="text-xs text-center mt-1 text-gray-400 dark:text-gray-500">
                      Drag issues here or click the + button to add
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Board Footer with Summary */}
      <div className="mx-6 mt-6 flex items-center justify-between text-sm text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="flex items-center space-x-6">
          <span className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
            <span>To Do: {getIssuesByStatus('todo').length}</span>
          </span>
          <span className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
            <span>In Progress: {getIssuesByStatus('in-progress').length}</span>
          </span>
          <span className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
            <span>Peer Review: {getIssuesByStatus('peer-review').length}</span>
          </span>
          <span className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-400 rounded-full"></div>
            <span>Done: {getIssuesByStatus('done').length}</span>
          </span>
        </div>
        <div>
          Total Issues: {issues.length}
        </div>
      </div>
    </div>
  );
};

export default KanbanBoard;