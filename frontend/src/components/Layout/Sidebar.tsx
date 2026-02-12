import React from 'react';
import { 
  Home, 
  FolderOpen, 
  BarChart3, 
  Settings, 
  Users, 
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon
} from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  isCollapsed: boolean;
  onToggle: () => void;
  onCreateProject?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onPageChange, isCollapsed, onToggle, onCreateProject }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'projects', label: 'Board', icon: FolderOpen },
    { id: 'backlog', label: 'Backlog', icon: FolderOpen },
    { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'teams', label: 'Teams', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className={`bg-white dark:bg-white/5 border-r border-gray-200 dark:border-white/10 h-full flex flex-col transition-all duration-300 ease-in-out ${
      isCollapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Logo & Toggle */}
      <div className="p-6 border-b border-gray-200 dark:border-white/10 flex items-center justify-between">
        {!isCollapsed && (
          <h1 className="text-xl font-bold text-purple-600 dark:text-purple-400">UNCLUTTERED</h1>
        )}
        <button
          onClick={onToggle}
          className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      {/* Search */}
      {!isCollapsed && (
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search issues..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-white/10 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-white/10 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-4">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  onClick={() => onPageChange(item.id)}
                  className={`w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors group relative ${
                    currentPage === item.id
                      ? 'bg-purple-50 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/10'
                  }`}
                  title={isCollapsed ? item.label : ''}
                >
                  <Icon className={`w-4 h-4 ${isCollapsed ? '' : 'mr-3'}`} />
                  {!isCollapsed && item.label}
                  
                  {/* Tooltip for collapsed state */}
                  {isCollapsed && (
                    <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                      {item.label}
                    </div>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 pt-8 border-t border-gray-200 dark:border-white/10 space-y-2">
          {onCreateProject && (
            <button
              onClick={onCreateProject}
              className={`w-full flex items-center justify-center px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors group relative ${
                isCollapsed ? 'px-2' : ''
              }`}
              title={isCollapsed ? 'Create Project' : ''}
            >
              <Plus className={`w-4 h-4 ${isCollapsed ? '' : 'mr-2'}`} />
              {!isCollapsed && 'Create Project'}
              
              {/* Tooltip for collapsed state */}
              {isCollapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                  Create Project
                </div>
              )}
            </button>
          )}
          <button
            onClick={() => onPageChange('create-issue')}
            className={`w-full flex items-center justify-center px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors group relative ${
              isCollapsed ? 'px-2' : ''
            }`}
            title={isCollapsed ? 'Create Issue' : ''}
          >
            <Plus className={`w-4 h-4 ${isCollapsed ? '' : 'mr-2'}`} />
            {!isCollapsed && 'Create Issue'}
            
            {/* Tooltip for collapsed state */}
            {isCollapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                Create Issue
              </div>
            )}
          </button>
        </div>
      </nav>
    </div>
  );
};

export default Sidebar