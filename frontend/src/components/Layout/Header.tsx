import React from 'react';
import { Plus } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import NotificationCenter from '../Notifications/NotificationCenter';

interface HeaderProps {
	userRole?: string;
	onCreateProject?: () => void;
	currentProject?: { name: string; key: string } | null;
}

const Header: React.FC<HeaderProps> = ({ userRole, onCreateProject, currentProject }) => {
  return (
    <header className="h-16 bg-white dark:bg-white/5 border-b border-gray-200 dark:border-white/10 px-6 flex items-center justify-between backdrop-blur supports-[backdrop-filter]:bg-white/5">
      <div className="flex items-center">
        <nav className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
          <span>Projects</span>
          {currentProject && (
            <>
              <span>/</span>
              <span className="text-gray-900 dark:text-white font-medium">{currentProject.name} ({currentProject.key})</span>
            </>
          )}
          {!currentProject && (
            <>
              <span>/</span>
              <span className="text-gray-500 dark:text-gray-400">No project selected</span>
            </>
          )}
        </nav>
      </div>

      <div className="flex items-center space-x-4">
		{onCreateProject && (
			<button
				onClick={onCreateProject}
				className="flex items-center space-x-2 px-3 py-1.5 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors"
			>
				<Plus className="w-4 h-4" />
				<span>Create Project</span>
			</button>
		)}
        {/* Theme Toggle */}
        <ThemeToggle />
        
        {/* Notifications */}
        <NotificationCenter />

      </div>
    </header>
  );
};

export default Header;