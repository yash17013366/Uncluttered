import React from 'react';
import { Issue } from '../../types';
import { Bug, BookOpen, CheckSquare, Zap, Check, MessageSquare, Paperclip } from 'lucide-react';
import { getPriorityBadgeClasses } from '../../utils/issueUi';

interface IssueCardProps {
  issue: Issue;
  onClick: () => void;
  selected?: boolean;
  onSelect?: (selected: boolean) => void;
  onDragStart?: (e: React.DragEvent, issue: Issue) => void;
  onDragEnd?: () => void;
}

const IssueCard: React.FC<IssueCardProps> = ({ issue, onClick, selected = false, onSelect, onDragStart, onDragEnd }) => {
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'bug': return <Bug className="w-4 h-4 text-red-600" />;
      case 'story': return <BookOpen className="w-4 h-4 text-blue-600" />;
      case 'task': return <CheckSquare className="w-4 h-4 text-green-600" />;
      case 'epic': return <Zap className="w-4 h-4 text-purple-600" />;
      default: return <CheckSquare className="w-4 h-4 text-gray-600" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'border-l-red-500';
      case 'high': return 'border-l-orange-500';
      case 'medium': return 'border-l-yellow-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-500';
    }
  };

  const isDragging = React.useRef(false);

  const handleDragStart = (e: React.DragEvent) => {
    isDragging.current = true;
    // Make the dragged element semi-transparent
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = '0.5';
    }
    // Always set the data transfer with the issue ID
    const issueId = (issue as any)._id || issue.id;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', issueId);
    // Call parent handler if provided
    if (onDragStart) {
      onDragStart(e, issue);
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    // Reset opacity
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.opacity = '1';
    }
    // Small delay to prevent click from firing immediately after drag
    setTimeout(() => {
      isDragging.current = false;
    }, 50);
    // Call parent's onDragEnd if provided
    if (onDragEnd) {
      onDragEnd();
    }
  };

  const handleClick = () => {
    // Only trigger click if we're not dragging
    if (!isDragging.current) {
      onClick();
    }
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={handleClick}
      className={`bg-white dark:bg-gray-800 p-4 rounded-lg border border-l-4 ${getPriorityColor(issue.priority)} shadow-sm hover:shadow-md transition-all duration-200 cursor-move hover:scale-[1.02] relative ${
        selected 
          ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/10' 
          : 'border-gray-200 dark:border-gray-700'
      }`}
    >
      {/* Selection Checkbox */}
      {onSelect && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect(!selected);
          }}
          className={`absolute top-3 right-3 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
            selected
              ? 'bg-purple-600 border-purple-600 text-white'
              : 'border-gray-300 dark:border-gray-600 hover:border-purple-500'
          }`}
        >
          {selected && <Check className="w-3 h-3" />}
        </button>
      )}
      {/* Issue Header */}
      <div className="flex items-start justify-between mb-1">
        <div className="flex items-center space-x-2">
          {getTypeIcon(issue.type)}
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">{issue.key}</span>
        </div>
        <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${getPriorityBadgeClasses(issue.priority)}`}>{issue.priority.toUpperCase()}</span>
      </div>
      
      <h3 className="text-[13px] font-medium text-gray-900 dark:text-white mb-2 line-clamp-2 leading-relaxed">
        {issue.title}
      </h3>
      
      {/* Issue Footer */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center -space-x-2">
          {issue.assignee && (
            <div className="flex items-center space-x-1">
              <img
                src={issue.assignee.avatar || '/default-avatar.png'}
                alt={issue.assignee.name || 'Unassigned'}
                className="w-6 h-6 rounded-full border border-gray-200 dark:border-gray-600"
                title={issue.assignee.name || 'Unassigned'}
              />
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-3 text-xs text-gray-400">
          <span className="inline-flex items-center space-x-1"><MessageSquare className="w-3 h-3" /><span>0</span></span>
          <span className="inline-flex items-center space-x-1"><Paperclip className="w-3 h-3" /><span>0</span></span>
        </div>
      </div>
    </div>
  );
};

export default IssueCard;