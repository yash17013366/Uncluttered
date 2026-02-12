import React, { useState } from 'react';
import { Check, X, Edit, User, Tag, Archive, Trash2, Copy, Move } from 'lucide-react';
import { Issue } from '../../types';
import { mockUsers } from '../../data/mockData';

interface BulkOperationsBarProps {
  selectedIssues: Issue[];
  onDeselectAll: () => void;
  onBulkUpdate: (updates: Partial<Issue>) => void;
  onBulkDelete: (issueIds: string[]) => void;
  onBulkMove: (issueIds: string[], newStatus: Issue['status']) => void;
}

const BulkOperationsBar: React.FC<BulkOperationsBarProps> = ({
  selectedIssues,
  onDeselectAll,
  onBulkUpdate,
  onBulkDelete,
  onBulkMove
}) => {
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const statusOptions: { value: Issue['status']; label: string; color: string }[] = [
    { value: 'todo', label: 'To Do', color: 'text-gray-600 bg-gray-100' },
    { value: 'in-progress', label: 'In Progress', color: 'text-blue-600 bg-blue-100' },
    { value: 'peer-review', label: 'Peer Review', color: 'text-purple-600 bg-purple-100' },
    { value: 'done', label: 'Done', color: 'text-green-600 bg-green-100' }
  ];

  const priorityOptions: { value: Issue['priority']; label: string; color: string }[] = [
    { value: 'low', label: 'Low', color: 'text-green-600 bg-green-50' },
    { value: 'medium', label: 'Medium', color: 'text-yellow-600 bg-yellow-50' },
    { value: 'high', label: 'High', color: 'text-orange-600 bg-orange-50' },
    { value: 'critical', label: 'Critical', color: 'text-red-600 bg-red-50' }
  ];

  const handleBulkAssignee = (assigneeId: string) => {
    const assignee = mockUsers.find(u => u.id === assigneeId);
    onBulkUpdate({ assignee });
    setShowAssigneeDropdown(false);
  };

  const handleBulkStatus = (status: Issue['status']) => {
    onBulkMove(selectedIssues.map(i => i.id), status);
    setShowStatusDropdown(false);
  };

  const handleBulkPriority = (priority: Issue['priority']) => {
    onBulkUpdate({ priority });
    setShowPriorityDropdown(false);
  };

  const handleBulkDelete = () => {
    onBulkDelete(selectedIssues.map(i => i.id));
    setShowDeleteConfirm(false);
    onDeselectAll();
  };

  const copyIssueKeys = () => {
    const keys = selectedIssues.map(issue => issue.key).join(', ');
    navigator.clipboard.writeText(keys);
    // You could add a toast notification here
  };

  if (selectedIssues.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-soft-lg p-4 z-40 animate-slide-up">
        <div className="flex items-center space-x-4">
          {/* Selection Info */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center">
              <Check className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            </div>
            <span className="font-medium text-gray-900 dark:text-white">
              {selectedIssues.length} {selectedIssues.length === 1 ? 'issue' : 'issues'} selected
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2">
            {/* Assign */}
            <div className="relative">
              <button
                onClick={() => setShowAssigneeDropdown(!showAssigneeDropdown)}
                className="flex items-center space-x-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
              >
                <User className="w-4 h-4" />
                <span className="text-sm font-medium">Assign</span>
              </button>

              {showAssigneeDropdown && (
                <div className="absolute bottom-full left-0 mb-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-soft-lg z-50">
                  <div className="p-2">
                    <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2 px-2">Assign to</div>
                    {mockUsers.map(user => (
                      <button
                        key={user.id}
                        onClick={() => handleBulkAssignee(user.id)}
                        className="w-full flex items-center space-x-3 px-2 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 rounded transition-colors"
                      >
                        <img src={user.avatar} alt={user.name} className="w-6 h-6 rounded-full" />
                        <span className="text-sm text-gray-900 dark:text-white">{user.name}</span>
                      </button>
                    ))}
                    <button
                      onClick={() => handleBulkAssignee('')}
                      className="w-full flex items-center space-x-3 px-2 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 rounded transition-colors text-sm text-gray-500 dark:text-gray-400"
                    >
                      <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                        <X className="w-3 h-3" />
                      </div>
                      <span>Unassign</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Change Status */}
            <div className="relative">
              <button
                onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                className="flex items-center space-x-2 px-3 py-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
              >
                <Move className="w-4 h-4" />
                <span className="text-sm font-medium">Move</span>
              </button>

              {showStatusDropdown && (
                <div className="absolute bottom-full left-0 mb-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-soft-lg z-50">
                  <div className="p-2">
                    <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2 px-2">Move to status</div>
                    {statusOptions.map(status => (
                      <button
                        key={status.value}
                        onClick={() => handleBulkStatus(status.value)}
                        className="w-full flex items-center space-x-3 px-2 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 rounded transition-colors"
                      >
                        <span className={`px-2 py-1 rounded text-xs font-medium ${status.color}`}>
                          {status.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Change Priority */}
            <div className="relative">
              <button
                onClick={() => setShowPriorityDropdown(!showPriorityDropdown)}
                className="flex items-center space-x-2 px-3 py-2 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors"
              >
                <Tag className="w-4 h-4" />
                <span className="text-sm font-medium">Priority</span>
              </button>

              {showPriorityDropdown && (
                <div className="absolute bottom-full left-0 mb-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-soft-lg z-50">
                  <div className="p-2">
                    <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2 px-2">Set priority</div>
                    {priorityOptions.map(priority => (
                      <button
                        key={priority.value}
                        onClick={() => handleBulkPriority(priority.value)}
                        className="w-full flex items-center space-x-3 px-2 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700 rounded transition-colors"
                      >
                        <span className={`px-2 py-1 rounded text-xs font-medium ${priority.color}`}>
                          {priority.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Copy Keys */}
            <button
              onClick={copyIssueKeys}
              className="flex items-center space-x-2 px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              title="Copy issue keys"
            >
              <Copy className="w-4 h-4" />
              <span className="text-sm font-medium">Copy</span>
            </button>

            {/* Delete */}
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center space-x-2 px-3 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span className="text-sm font-medium">Delete</span>
            </button>

            {/* Close */}
            <button
              onClick={onDeselectAll}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-soft-lg p-6 max-w-md w-full mx-4 animate-scale-in">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Delete Issues</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  This action cannot be undone
                </p>
              </div>
            </div>

            <p className="text-gray-700 dark:text-gray-300 mb-6">
              Are you sure you want to delete {selectedIssues.length} {selectedIssues.length === 1 ? 'issue' : 'issues'}? 
              This will permanently remove {selectedIssues.length === 1 ? 'it' : 'them'} from the project.
            </p>

            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleBulkDelete}
                className="bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-lg transition-colors"
              >
                Delete {selectedIssues.length} {selectedIssues.length === 1 ? 'Issue' : 'Issues'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BulkOperationsBar;

