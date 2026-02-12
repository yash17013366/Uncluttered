import React, { useState, useEffect, useRef } from 'react';
import { Search, Filter, X, Clock, User, Tag, Calendar, Save, Loader2 } from 'lucide-react';
import { Issue, Project, User as UserType } from '../../types';
import { mockProjects, mockUsers } from '../../data/mockData';
import { http } from '../../api/http';

interface AdvancedSearchProps {
  onSearchResults: (results: Issue[]) => void;
  onClose: () => void;
}

interface SearchFilters {
  query: string;
  status: string[];
  priority: string[];
  type: string[];
  assignee: string[];
  project: string[];
  dateRange: {
    from: string;
    to: string;
  };
  reporter: string[];
}

interface SavedSearch {
  id: string;
  name: string;
  filters: SearchFilters;
  createdAt: string;
}

const AdvancedSearch: React.FC<AdvancedSearchProps> = ({ onSearchResults, onClose }) => {
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    status: [],
    priority: [],
    type: [],
    assignee: [],
    project: [],
    dateRange: { from: '', to: '' },
    reporter: []
  });

  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const statusOptions = ['todo', 'in-progress', 'peer-review', 'done'];
  const priorityOptions = ['low', 'medium', 'high', 'critical'];
  const typeOptions = ['story', 'bug', 'task', 'epic'];

  useEffect(() => {
    // Load saved searches from localStorage
    const saved = localStorage.getItem('savedSearches');
    if (saved) {
      setSavedSearches(JSON.parse(saved));
    }

    // Load recent searches
    const recent = localStorage.getItem('recentSearches');
    if (recent) {
      setRecentSearches(JSON.parse(recent));
    }

    // Focus input on mount
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const performSearch = async (searchFilters: SearchFilters) => {
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));

    const { data } = await http.post('/search/issues', {
      query: searchFilters.query,
      status: searchFilters.status,
      priority: searchFilters.priority,
      type: searchFilters.type,
      assignee: searchFilters.assignee,
      project: searchFilters.project,
      dateRange: searchFilters.dateRange
    });
    setIsLoading(false);
    onSearchResults(data.data);

    // Save to recent searches
    if (searchFilters.query) {
      const newRecent = [searchFilters.query, ...recentSearches.filter(s => s !== searchFilters.query)].slice(0, 5);
      setRecentSearches(newRecent);
      localStorage.setItem('recentSearches', JSON.stringify(newRecent));
    }
  };

  const handleSearch = () => {
    performSearch(filters);
  };

  const handleSaveSearch = () => {
    const name = prompt('Enter a name for this search:');
    if (name) {
      const newSearch: SavedSearch = {
        id: Date.now().toString(),
        name,
        filters: { ...filters },
        createdAt: new Date().toISOString()
      };
      const updated = [...savedSearches, newSearch];
      setSavedSearches(updated);
      localStorage.setItem('savedSearches', JSON.stringify(updated));
    }
  };

  const handleLoadSearch = (search: SavedSearch) => {
    setFilters(search.filters);
    performSearch(search.filters);
  };

  const clearFilters = () => {
    setFilters({
      query: '',
      status: [],
      priority: [],
      type: [],
      assignee: [],
      project: [],
      dateRange: { from: '', to: '' },
      reporter: []
    });
  };

  const toggleFilter = (category: keyof SearchFilters, value: string) => {
    const currentValues = filters[category] as string[];
    if (Array.isArray(currentValues)) {
      const newValues = currentValues.includes(value)
        ? currentValues.filter(v => v !== value)
        : [...currentValues, value];
      setFilters(prev => ({ ...prev, [category]: newValues }));
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.query) count++;
    if (filters.status.length > 0) count++;
    if (filters.priority.length > 0) count++;
    if (filters.type.length > 0) count++;
    if (filters.assignee.length > 0) count++;
    if (filters.project.length > 0) count++;
    if (filters.dateRange.from || filters.dateRange.to) count++;
    if (filters.reporter.length > 0) count++;
    return count;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-soft-lg w-full max-w-4xl max-h-[90vh] overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <Search className="w-6 h-6 text-purple-600" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Advanced Search</h2>
            {getActiveFiltersCount() > 0 && (
              <span className="bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-400 text-sm font-medium px-2 py-1 rounded-full">
                {getActiveFiltersCount()} filters
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleSaveSearch}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              title="Save search"
            >
              <Save className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex h-full max-h-[calc(90vh-120px)]">
          {/* Search Input & Quick Filters */}
          <div className="flex-1 p-6">
            {/* Search Input */}
            <div className="relative mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  ref={inputRef}
                  type="text"
                  value={filters.query}
                  onChange={(e) => setFilters(prev => ({ ...prev, query: e.target.value }))}
                  onKeyDown={handleKeyPress}
                  onFocus={() => setShowSuggestions(true)}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus-ring text-gray-900 dark:text-white bg-white dark:bg-gray-700 font-text"
                  placeholder="Search issues, descriptions, or keys..."
                />
                {filters.query && (
                  <button
                    onClick={() => setFilters(prev => ({ ...prev, query: '' }))}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Search Suggestions */}
              {showSuggestions && recentSearches.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg shadow-soft-lg z-10">
                  <div className="p-2">
                    <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2 px-2">Recent searches</div>
                    {recentSearches.map((search, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setFilters(prev => ({ ...prev, query: search }));
                          setShowSuggestions(false);
                        }}
                        className="w-full text-left px-2 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 rounded transition-colors"
                      >
                        <Clock className="w-4 h-4 inline mr-2" />
                        {search}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quick Filters */}
            <div className="flex flex-wrap gap-2 mb-4">
              <button
                onClick={() => toggleFilter('status', 'in-progress')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  filters.status.includes('in-progress')
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                In Progress
              </button>
              <button
                onClick={() => toggleFilter('assignee', '1')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  filters.assignee.includes('1')
                    ? 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                Assigned to Me
              </button>
              <button
                onClick={() => toggleFilter('priority', 'high')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  filters.priority.includes('high')
                    ? 'bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                High Priority
              </button>
              <button
                onClick={() => toggleFilter('type', 'bug')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  filters.type.includes('bug')
                    ? 'bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-400'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                Bugs
              </button>
            </div>

            {/* Advanced Filters Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center space-x-2 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors font-medium"
            >
              <Filter className="w-4 h-4" />
              <span>Advanced Filters</span>
              {getActiveFiltersCount() > 1 && (
                <span className="bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-400 text-xs font-medium px-2 py-1 rounded-full">
                  {getActiveFiltersCount() - 1}
                </span>
              )}
            </button>

            {/* Advanced Filters Panel */}
            {showFilters && (
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg animate-slide-down">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>
                    <div className="flex flex-wrap gap-2">
                      {statusOptions.map(status => (
                        <button
                          key={status}
                          onClick={() => toggleFilter('status', status)}
                          className={`px-2 py-1 rounded text-sm transition-colors ${
                            filters.status.includes(status)
                              ? 'bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-400'
                              : 'bg-white dark:bg-gray-600 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-500'
                          }`}
                        >
                          {status.replace('-', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Priority */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Priority</label>
                    <div className="flex flex-wrap gap-2">
                      {priorityOptions.map(priority => (
                        <button
                          key={priority}
                          onClick={() => toggleFilter('priority', priority)}
                          className={`px-2 py-1 rounded text-sm transition-colors ${
                            filters.priority.includes(priority)
                              ? 'bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-400'
                              : 'bg-white dark:bg-gray-600 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-500'
                          }`}
                        >
                          {priority}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Type</label>
                    <div className="flex flex-wrap gap-2">
                      {typeOptions.map(type => (
                        <button
                          key={type}
                          onClick={() => toggleFilter('type', type)}
                          className={`px-2 py-1 rounded text-sm transition-colors ${
                            filters.type.includes(type)
                              ? 'bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-400'
                              : 'bg-white dark:bg-gray-600 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-500'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Assignee */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Assignee</label>
                    <div className="flex flex-wrap gap-2">
                      {mockUsers.map(user => (
                        <button
                          key={user.id}
                          onClick={() => toggleFilter('assignee', user.id)}
                          className={`flex items-center space-x-2 px-2 py-1 rounded text-sm transition-colors ${
                            filters.assignee.includes(user.id)
                              ? 'bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-400'
                              : 'bg-white dark:bg-gray-600 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-500'
                          }`}
                        >
                          <img src={user.avatar} alt={user.name} className="w-4 h-4 rounded-full" />
                          <span>{user.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Date Range */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Date Range</label>
                    <div className="flex space-x-2">
                      <input
                        type="date"
                        value={filters.dateRange.from}
                        onChange={(e) => setFilters(prev => ({ ...prev, dateRange: { ...prev.dateRange, from: e.target.value } }))}
                        className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus-ring bg-white dark:bg-gray-600 text-gray-900 dark:text-white"
                      />
                      <input
                        type="date"
                        value={filters.dateRange.to}
                        onChange={(e) => setFilters(prev => ({ ...prev, dateRange: { ...prev.dateRange, to: e.target.value } }))}
                        className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus-ring bg-white dark:bg-gray-600 text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={clearFilters}
                className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                Clear all filters
              </button>
              <div className="flex items-center space-x-3">
                <button
                  onClick={onClose}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSearch}
                  disabled={isLoading}
                  className="btn-primary flex items-center space-x-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Searching...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      <span>Search</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Saved Searches Sidebar */}
          {savedSearches.length > 0 && (
            <div className="w-80 border-l border-gray-200 dark:border-gray-700 p-6 bg-gray-50 dark:bg-gray-700/50">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Saved Searches</h3>
              <div className="space-y-2">
                {savedSearches.map(search => (
                  <button
                    key={search.id}
                    onClick={() => handleLoadSearch(search)}
                    className="w-full text-left p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="font-medium text-gray-900 dark:text-white text-sm">{search.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {new Date(search.createdAt).toLocaleDateString()}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdvancedSearch;

