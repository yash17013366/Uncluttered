import React, { useState, useEffect } from 'react';
import { Issue } from './types';
import { getStatusBadgeClasses } from './utils/issueUi';
import { listProjects, getProjectMembers, createProject } from './api/projects';
import { listProjectIssues, createIssue as apiCreateIssue, updateStatus as apiUpdateStatus, updateIssue as apiUpdateIssue, deleteIssue as apiDeleteIssue } from './api/issues';
import { me } from './api/auth';

// Layout Components
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import Backdrop from './components/Marketing/Backdrop';

// Page Components
import Dashboard from './components/Dashboard/Dashboard';
import KanbanBoard from './components/Board/KanbanBoard';
import Backlog from './components/Board/Backlog';
import IssueDetail from './components/Issues/IssueDetail';
import IssueForm from './components/Issues/IssueForm';
import TeamManagement from './components/Teams/TeamManagement';

// New Advanced Components
import AdvancedSearch from './components/Search/AdvancedSearch';
import BulkOperationsBar from './components/BulkOperations/BulkOperationsBar';
import ReportingDashboard from './components/Reporting/ReportingDashboard';
import CalendarTimeline from './components/Calendar/CalendarTimeline';
import CreateProjectModal from './components/Projects/CreateProjectModal';
import { ToastContainer } from './components/Toast/Toast';
import { useToast } from './hooks/useToast';

function AppShell() {
	const toast = useToast();
	const [currentPage, setCurrentPage] = useState('dashboard');
	const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
	const [editingIssue, setEditingIssue] = useState<Issue | null>(null);
	const [showIssueForm, setShowIssueForm] = useState(false);
	const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

	// New state for advanced features
	const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
	const [selectedIssues, setSelectedIssues] = useState<Issue[]>([]);
	const [searchResults, setSearchResults] = useState<Issue[]>([]);
	const [showSearchResults, setShowSearchResults] = useState(false);

// Issues state management
const [issues, setIssues] = useState<Issue[]>([]);
const [projects, setProjects] = useState<Array<{ _id: string; name: string; key: string }>>([]);
const [activeProjectId, setActiveProjectId] = useState<string>('');
const [members, setMembers] = useState<Array<{ _id: string; name: string }>>([]);
const [userRole, setUserRole] = useState<string>('user');
const [userName, setUserName] = useState<string>('');
const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);

useEffect(() => {
	(async () => {
		try {
			const user = await me();
			setUserRole((user as any).role || 'user');
			setUserName((user as any).name || '');
		} catch (e) {
			console.error(e);
		}
	})();
}, []);

useEffect(() => {
	(async () => {
		try {
			const projs = await listProjects();
			setProjects(projs as any);
			const firstId = (projs[0] as any)?._id || (projs[0] as any)?.id;
			if (firstId) {
				setActiveProjectId(firstId);
				const [items, mems] = await Promise.all([
					listProjectIssues(firstId),
					getProjectMembers(firstId)
				]);
				// Normalize issue IDs to ensure consistency
				const normalizedIssues = (items as any[]).map(issue => ({
					...issue,
					id: (issue._id || issue.id)?.toString(),
					_id: (issue._id || issue.id)?.toString()
				}));
				setIssues(normalizedIssues as any);
				setMembers((mems as any).map((m: any) => ({ _id: m.userId._id, name: m.userId.name })));
			}
		} catch (e) {
			console.error(e);
		}
	})();
}, []);

	const handleIssueClick = (issue: Issue) => {
		setSelectedIssue(issue);
		setCurrentPage('issue-detail');
	};

const handleCreateIssue = () => {
		setEditingIssue(null);
		setShowIssueForm(true);
	};

	const handleEditIssue = (issue?: Issue) => {
		if (issue) {
			setEditingIssue(issue);
			setShowIssueForm(true);
		} else if (selectedIssue) {
			setEditingIssue(selectedIssue);
			setShowIssueForm(true);
		}
	};

const handleIssueFormSubmit = async (issueData: Partial<Issue>) => {
		if (editingIssue) {
			// Update existing issue via API
			try {
				const editingId = (editingIssue as any)._id || (editingIssue as any).id;
				const updated = await apiUpdateIssue(editingId, issueData);
				// Normalize the updated issue ID
				const normalizedUpdated = {
					...updated,
					id: ((updated as any)._id || (updated as any).id)?.toString(),
					_id: ((updated as any)._id || (updated as any).id)?.toString()
				};
				setIssues(prevIssues => 
					prevIssues.map(issue => {
						const currentId = (issue as any)._id || (issue as any).id;
						if (currentId === editingId || currentId?.toString() === editingId?.toString()) {
							return normalizedUpdated as any;
						}
						return issue;
					})
				);
				// Update selectedIssue if it's the same issue
				if (selectedIssue && ((selectedIssue as any)._id || selectedIssue.id) === editingId) {
					setSelectedIssue(normalizedUpdated as any);
				}
				toast.success('Issue updated successfully!');
			} catch (e: any) {
				console.error(e);
				toast.error(e.message || 'Failed to update issue');
				return;
			}
		} else {
        if (!activeProjectId) {
            toast.warning('Please select or create a project first');
            return;
        }
        try {
            const created = await apiCreateIssue(activeProjectId, {
                title: issueData.title,
                description: issueData.description,
                priority: issueData.priority,
                type: issueData.type,
                assigneeId: (issueData as any).assigneeId || undefined,
                projectKey: projects.find(p => (p as any)._id === activeProjectId)?.key
            });
            // Normalize the created issue ID
            const normalizedCreated = {
                ...created,
                id: ((created as any)._id || (created as any).id)?.toString(),
                _id: ((created as any)._id || (created as any).id)?.toString()
            };
            setIssues(prev => [normalizedCreated as any, ...prev]);
            toast.success('Issue created successfully!');
        } catch (e: any) {
            console.error(e);
            toast.error(e.message || 'Failed to create issue');
        }
		}

		setShowIssueForm(false);
		setEditingIssue(null);

		// Navigate back to appropriate page
		if (currentPage === 'issue-detail') {
			// Stay on detail page if editing current issue
		} else {
			setCurrentPage('projects'); // Stay on projects page to see the new issue
		}
	};

	const handleIssueFormCancel = () => {
		setShowIssueForm(false);
		setEditingIssue(null);
	};

	const handlePageChange = (page: string) => {
		setCurrentPage(page);
		setSelectedIssue(null);

		if (page === 'create-issue') {
			// Navigate to projects page first, then show create issue form
			setCurrentPage('projects');
			setTimeout(() => {
				handleCreateIssue();
			}, 100); // Small delay to ensure page transition completes
		}
	};

	const handleBackFromDetail = () => {
		setCurrentPage('dashboard');
		setSelectedIssue(null);
	};

	const handleDeleteIssue = async () => {
		if (!selectedIssue) return;
		
		const issueId = (selectedIssue as any)._id || selectedIssue.id;
		if (!window.confirm(`Are you sure you want to delete issue ${selectedIssue.key}? This action cannot be undone.`)) {
			return;
		}

		try {
			await apiDeleteIssue(issueId);
			setIssues(prevIssues => 
				prevIssues.filter(issue => {
					const currentId = (issue as any)._id || issue.id;
					return currentId !== issueId && currentId?.toString() !== issueId?.toString();
				})
			);
			toast.success('Issue deleted successfully!');
			setCurrentPage('projects');
			setSelectedIssue(null);
		} catch (e: any) {
			console.error(e);
			toast.error(e.message || 'Failed to delete issue');
		}
	};

	const handleProjectChange = async (projectId: string) => {
		try {
			setActiveProjectId(projectId);
			const [items, mems] = await Promise.all([
				listProjectIssues(projectId),
				getProjectMembers(projectId)
			]);
			// Normalize issue IDs to ensure consistency
			const normalizedIssues = (items as any[]).map(issue => ({
				...issue,
				id: (issue._id || issue.id)?.toString(),
				_id: (issue._id || issue.id)?.toString()
			}));
			setIssues(normalizedIssues as any);
			setMembers((mems as any).map((m: any) => ({ _id: m.userId._id, name: m.userId.name })));
		} catch (e) {
			console.error(e);
			toast.error('Failed to load project data');
		}
	};

	const handleCreateProjectSuccess = async (projectId: string) => {
		// Refresh projects list
		try {
			toast.success('Project created successfully!');
			const projs = await listProjects();
			setProjects(projs as any);
			// Navigate to the new project
			setActiveProjectId(projectId);
			const [items, mems] = await Promise.all([
				listProjectIssues(projectId),
				getProjectMembers(projectId)
			]);
			// Normalize issue IDs to ensure consistency
			const normalizedIssues = (items as any[]).map(issue => ({
				...issue,
				id: (issue._id || issue.id)?.toString(),
				_id: (issue._id || issue.id)?.toString()
			}));
			setIssues(normalizedIssues as any);
			setMembers((mems as any).map((m: any) => ({ _id: m.userId._id, name: m.userId.name })));
			setCurrentPage('projects');
		} catch (e) {
			console.error(e);
			toast.error('Failed to load project data');
		}
	};

	// New handler functions for advanced features
	const handleSearchResults = (results: Issue[]) => {
		setSearchResults(results);
		setShowSearchResults(true);
		setShowAdvancedSearch(false);
	};

	const handleBulkUpdate = (updates: Partial<Issue>) => {
		// In a real app, this would make API calls
		console.log('Bulk update:', updates, selectedIssues);
		setSelectedIssues([]);
	};

	const handleBulkDelete = (issueIds: string[]) => {
		// In a real app, this would make API calls
		console.log('Bulk delete:', issueIds);
		setSelectedIssues([]);
	};

	const handleBulkMove = (issueIds: string[], newStatus: Issue['status']) => {
		// In a real app, this would make API calls
		console.log('Bulk move:', issueIds, newStatus);
		setSelectedIssues([]);
	};

	const handleDeselectAll = () => {
		setSelectedIssues([]);
	};

	const handleSidebarToggle = () => {
		setIsSidebarCollapsed(!isSidebarCollapsed);
	};

	// Keyboard shortcuts
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			// Global shortcuts

			if (e.key === 'b' && e.metaKey) {
				e.preventDefault();
				handleSidebarToggle();
			}

			if (e.key === 'k' && e.metaKey) {
				e.preventDefault();
				setShowAdvancedSearch(true);
			}

			if ((e.key === 'c' || e.key === 'C') && !e.ctrlKey && !e.metaKey && !e.altKey && !showIssueForm && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
				e.preventDefault();
				handleCreateIssue();
			}

			if (e.key === 'Escape') {
				setShowAdvancedSearch(false);
				setShowSearchResults(false);
				setShowIssueForm(false);
			}
		};

		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [showIssueForm]);

	const renderCurrentPage = () => {
		switch (currentPage) {
			case 'dashboard':
				return <Dashboard 
					issues={issues} 
					userName={userName}
					onCreateIssue={handleCreateIssue}
					onViewProjects={() => setCurrentPage('projects')}
					onGenerateReport={() => setCurrentPage('reports')}
				/>;

			case 'projects':
				return (
					<KanbanBoard 
						issues={issues}
						projects={projects}
						activeProjectId={activeProjectId}
						onProjectChange={handleProjectChange}
						onIssueClick={handleIssueClick}
						onCreateIssue={handleCreateIssue}
						selectedIssues={selectedIssues}
						onIssueSelect={(issue, selected) => {
							if (selected) {
								setSelectedIssues(prev => [...prev, issue]);
							} else {
								const issueId = (issue as any)._id || (issue as any).id;
								setSelectedIssues(prev => prev.filter(i => {
									const currentId = (i as any)._id || (i as any).id;
									return currentId !== issueId && currentId?.toString() !== issueId?.toString();
								}));
							}
						}}
						onDeselectAll={handleDeselectAll}
                        onIssueUpdate={async (updatedIssue) => {
                            try {
                                const issueId = (updatedIssue as any)._id || (updatedIssue as any).id;
                                await apiUpdateStatus(issueId, updatedIssue.status);
                                setIssues(prevIssues => prevIssues.map(issue => {
                                    const currentId = (issue as any)._id || (issue as any).id;
                                    const updatedId = (updatedIssue as any)._id || (updatedIssue as any).id;
                                    // Match by both _id and id formats
                                    if (currentId === updatedId || currentId?.toString() === updatedId?.toString()) {
                                        return { ...issue, ...updatedIssue, id: currentId };
                                    }
                                    return issue;
                                }));
                            } catch (e) { 
                                console.error(e); 
                                toast.error('Failed to update issue status');
                            }
                        }}
						onNavigate={(tab) => setCurrentPage(tab === 'board' ? 'projects' : tab)}
					/>
				);
			case 'backlog':
				return (
					<Backlog
						issues={issues}
						onIssueClick={handleIssueClick}
						onCreateIssue={handleCreateIssue}
						onNavigate={(tab) => setCurrentPage(tab === 'board' ? 'projects' : tab)}
					/>
				);

			case 'issue-detail':
				return selectedIssue ? (
					<IssueDetail 
						issue={selectedIssue}
						onBack={handleBackFromDetail}
						onEdit={() => handleEditIssue()}
						onDelete={handleDeleteIssue}
					/>
				) : (
					<Dashboard 
						issues={issues} 
						userName={userName}
						onCreateIssue={handleCreateIssue}
						onViewProjects={() => setCurrentPage('projects')}
						onGenerateReport={() => setCurrentPage('reports')}
					/>
				);

			case 'reports':
				return <ReportingDashboard />;

			case 'calendar':
				return <CalendarTimeline />;

			case 'teams':
				return <TeamManagement projectId={activeProjectId} />;

            case 'settings':
				return (
                    <div className="p-6 bg-gray-50 dark:bg-transparent min-h-screen">
						<h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Settings</h1>
						<p className="text-gray-600 dark:text-gray-400">Project settings and configuration options.</p>
					</div>
				);

			default:
				return <Dashboard 
					issues={issues} 
					userName={userName}
					onCreateIssue={handleCreateIssue}
					onViewProjects={() => setCurrentPage('projects')}
					onGenerateReport={() => setCurrentPage('reports')}
				/>;
		}
	};

    return (
        <div className="relative h-screen bg-gray-50 dark:bg-transparent flex">
            <Backdrop />
			{/* Sidebar */}
			<Sidebar 
				currentPage={currentPage}
				onPageChange={handlePageChange}
				isCollapsed={isSidebarCollapsed}
				onToggle={handleSidebarToggle}
				onCreateProject={() => setShowCreateProjectModal(true)}
			/>

			{/* Main Content */}
			<div className="flex-1 flex flex-col min-w-0">
				<Header 
					userRole={userRole} 
					onCreateProject={() => setShowCreateProjectModal(true)}
					currentProject={projects.find(p => (p as any)._id === activeProjectId) || null}
				/>

                <main className="flex-1 overflow-y-auto">
					{showSearchResults ? (
                        <div className="p-6 bg-gray-50 dark:bg-transparent min-h-screen">
							<div className="mb-6">
								<button
									onClick={() => setShowSearchResults(false)}
									className="text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium transition-colors"
								>
									← Back to {currentPage}
								</button>
								<h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
									Search Results ({searchResults.length})
								</h1>
							</div>
							<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
								{searchResults.map(issue => (
									<div
										key={issue.id}
										onClick={() => handleIssueClick(issue)}
										className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:shadow-soft transition-shadow cursor-pointer"
									>
										<div className="flex items-start justify-between mb-2">
											<span className="font-medium text-purple-600 dark:text-purple-400">{issue.key}</span>
											<span className={`px-2 py-1 rounded text-xs font-medium ${getStatusBadgeClasses(issue.status)}`}>
												{issue.status.replace('-', ' ')}
											</span>
										</div>
										<h3 className="font-medium text-gray-900 dark:text-white mb-2">{issue.title}</h3>
										<p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{issue.description}</p>
									</div>
								))}
							</div>
						</div>
					) : (
						renderCurrentPage()
					)}
				</main>
			</div>

			{/* Modals and Overlays */}
            {showIssueForm && (
				<IssueForm
					issue={editingIssue}
					onSubmit={handleIssueFormSubmit}
					onCancel={handleIssueFormCancel}
                    members={members}
                    projects={projects as any}
				/>
			)}

			{showAdvancedSearch && (
				<AdvancedSearch
					onSearchResults={handleSearchResults}
					onClose={() => setShowAdvancedSearch(false)}
				/>
			)}

			{/* {showKeyboardShortcuts && (
				<KeyboardShortcuts
					isOpen={showKeyboardShortcuts}
					onClose={() => setShowKeyboardShortcuts(false)}
				/>
			)} */}

			{/* Bulk Operations Bar */}
			{selectedIssues.length > 0 && (
				<BulkOperationsBar
					selectedIssues={selectedIssues}
					onDeselectAll={handleDeselectAll}
					onBulkUpdate={handleBulkUpdate}
					onBulkDelete={handleBulkDelete}
					onBulkMove={handleBulkMove}
				/>
			)}

			{/* Create Project Modal */}
			<CreateProjectModal
				isOpen={showCreateProjectModal}
				onClose={() => setShowCreateProjectModal(false)}
				onSuccess={handleCreateProjectSuccess}
			/>

			{/* Toast Notifications */}
			<ToastContainer toasts={toast.toasts} onRemove={toast.removeToast} />
		</div>
	);
}

export default AppShell;


