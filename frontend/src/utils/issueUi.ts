export type IssueStatus = 'todo' | 'in-progress' | 'peer-review' | 'done';
export type IssuePriority = 'low' | 'medium' | 'high' | 'critical';
export type IssueType = 'story' | 'bug' | 'task' | 'epic';

export function getStatusBadgeClasses(status: IssueStatus): string {
  switch (status) {
    case 'done':
      return 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400';
    case 'in-progress':
      return 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400';
    case 'peer-review':
      return 'bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-400';
    case 'todo':
    default:
      return 'bg-gray-100 text-gray-600 dark:bg-gray-900 dark:text-gray-400';
  }
}

export function getPriorityBadgeClasses(priority: IssuePriority): string {
  switch (priority) {
    case 'critical':
      return 'text-red-600 bg-red-50';
    case 'high':
      return 'text-orange-600 bg-orange-50';
    case 'medium':
      return 'text-yellow-600 bg-yellow-50';
    case 'low':
    default:
      return 'text-green-600 bg-green-50';
  }
}

export function getTypeBadgeClasses(type: IssueType): string {
  switch (type) {
    case 'bug':
      return 'text-red-600 bg-red-50';
    case 'story':
      return 'text-blue-600 bg-blue-50';
    case 'task':
      return 'text-green-600 bg-green-50';
    case 'epic':
    default:
      return 'text-purple-600 bg-purple-50';
  }
}


