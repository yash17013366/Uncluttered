import React, { useState, useRef, useEffect } from 'react';
import { Layout, ChevronDown, Users, CalendarClock, LineChart, Plus, MoreHorizontal, Share2, Filter, Search } from 'lucide-react';

interface BoardHeaderProps {
  projects?: Array<{ _id: string; name: string; key: string }>;
  activeProjectId?: string;
  onProjectChange?: (projectId: string) => void;
  onCreateIssue: () => void;
  searchTerm?: string;
  onSearchChange?: (value: string) => void;
  activeTab?: 'backlog' | 'board' | 'calendar' | 'reports';
  onTabChange?: (tab: 'backlog' | 'board' | 'calendar' | 'reports') => void;
}

const BoardHeader: React.FC<BoardHeaderProps> = ({ 
  projects = [], 
  activeProjectId, 
  onProjectChange,
  onCreateIssue, 
  searchTerm = '', 
  onSearchChange, 
  activeTab = 'board', 
  onTabChange 
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeProject = projects.find(p => (p._id || (p as any).id) === activeProjectId);
  const projectName = activeProject?.name || 'Select Project';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);
  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <div className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
            <Layout className="w-5 h-5 text-blue-600 dark:text-blue-300" />
          </div>
          <div className="relative" ref={dropdownRef}>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center space-x-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg px-2 py-1 transition-colors"
              >
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">{projectName}</h1>
                <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>
            
            {/* Project Dropdown */}
            {isDropdownOpen && (
              <div className="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 max-h-96 overflow-y-auto">
                <div className="p-2">
                  {projects.length === 0 ? (
                    <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">No projects available</div>
                  ) : (
                    projects.map((project) => {
                      const projectId = (project._id || (project as any).id);
                      const isActive = projectId === activeProjectId;
                      return (
                        <button
                          key={projectId}
                          onClick={() => {
                            onProjectChange?.(projectId);
                            setIsDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                            isActive
                              ? 'bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300'
                              : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-white'
                          }`}
                        >
                          <div className="font-medium">{project.name}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{project.key}</div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
            <div className="flex items-center space-x-2 text-sm mt-1">
              {([
                { id: 'backlog', label: 'Backlog' },
                { id: 'board', label: 'Board' },
                { id: 'calendar', label: 'Calendar' },
                { id: 'reports', label: 'Reports' },
              ] as const).map(tab => (
                <button
                  key={tab.id}
                  onClick={() => onTabChange?.(tab.id)}
                  className={`px-3 py-1.5 rounded-md ${activeTab === tab.id ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button className="btn-secondary flex items-center space-x-2">
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </button>
          <button onClick={onCreateIssue} className="btn-primary flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Create</span>
          </button>
          <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            <MoreHorizontal className="w-5 h-5 text-gray-500" />
          </button>
        </div>
      </div>

      <div className="px-6 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm">
            <button className="px-3 py-1.5 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 flex items-center space-x-2">
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>
            <button className="px-3 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300">
              Group by
            </button>
            <button className="px-3 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300">
              Sort
            </button>
            <button className="px-3 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300">
              Display
            </button>
          </div>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Search issues..."
                className="pl-9 pr-3 py-1.5 text-sm rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 w-56 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div className="flex -space-x-2">
            {[1,2,3,4,5].map(i => (
              <img key={i} className="w-7 h-7 rounded-full border-2 border-white dark:border-gray-800" src={`https://i.pravatar.cc/32?img=${i}`} alt="" />
            ))}
            <button className="w-7 h-7 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-xs ml-2">+</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BoardHeader;


