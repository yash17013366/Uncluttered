import React, { useState, useEffect } from 'react';
import { Calendar, dateFnsLocalizer, Event } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import enUS from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { getTimeline } from '../../api/issues';
import { listProjects } from '../../api/projects';

// Add custom styles for dark mode
const calendarStyles = `
	.rbc-calendar {
		background: white;
	}
	.dark .rbc-calendar {
		background: #1f2937;
		color: white;
	}
	.dark .rbc-header {
		background: #1f2937;
		color: white;
		border-bottom: 1px solid #374151;
	}
	.dark .rbc-day-bg {
		background: #1f2937;
		border-color: #374151;
	}
	.dark .rbc-off-range-bg {
		background: #111827;
	}
	.dark .rbc-today {
		background: #374151;
	}
	.dark .rbc-time-content {
		border-color: #374151;
	}
	.dark .rbc-time-header-content {
		border-color: #374151;
	}
	.dark .rbc-time-slot {
		border-color: #374151;
	}
	.dark .rbc-day-slot .rbc-time-slot {
		border-color: #374151;
	}
	.dark .rbc-event {
		color: white;
	}
	.dark .rbc-toolbar button {
		background: #374151;
		color: white;
		border-color: #4b5563;
	}
	.dark .rbc-toolbar button:hover {
		background: #4b5563;
	}
	.dark .rbc-toolbar button.rbc-active {
		background: #6366f1;
		color: white;
	}
	.dark .rbc-toolbar-label {
		color: white;
	}
	.dark .rbc-agenda-view table {
		background: #1f2937;
		color: white;
	}
	.dark .rbc-agenda-view table thead th {
		background: #111827;
		color: white;
		border-color: #374151;
	}
	.dark .rbc-agenda-view table tbody tr {
		border-color: #374151;
	}
	.dark .rbc-agenda-view table tbody td {
		border-color: #374151;
	}
`;

// Note: Install required packages: npm install react-big-calendar date-fns @types/react-big-calendar
const locales = {
	'en-US': enUS,
};

const localizer = dateFnsLocalizer({
	format,
	parse,
	startOfWeek,
	getDay,
	locales,
});

interface TimelineEvent extends Event {
	resource?: {
		id: string;
		status: string;
		projectId: string;
		type: 'created' | 'resolved';
	};
}

const CalendarTimeline: React.FC = () => {
	const [events, setEvents] = useState<TimelineEvent[]>([]);
	const [selectedProject, setSelectedProject] = useState<string>('all');
	const [projects, setProjects] = useState<Array<{ _id: string; name: string }>>([]);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		(async () => {
			try {
				const projs = await listProjects();
				setProjects(projs as any);
			} catch (e) {
				console.error(e);
			}
		})();
	}, []);

	useEffect(() => {
		(async () => {
			setIsLoading(true);
			try {
				const timelineData = await getTimeline(selectedProject === 'all' ? undefined : selectedProject);
				const calendarEvents: TimelineEvent[] = [];

                timelineData.forEach((issue) => {
					// Created event
					calendarEvents.push({
                        title: `Created: ${issue.title}${issue.createdBy ? ` • by ${issue.createdBy.name}` : ''}${issue.assignee ? ` • → ${issue.assignee.name}` : ''}`,
						start: new Date(issue.createdAt),
						end: new Date(issue.createdAt),
						resource: {
							id: issue.id,
							status: issue.status,
							projectId: issue.projectId,
							type: 'created'
						},
						style: {
							backgroundColor: '#3b82f6',
							borderColor: '#2563eb'
						}
					});

					// Resolved event (if resolved)
                    if (issue.resolvedAt) {
						calendarEvents.push({
                            title: `Resolved: ${issue.title}${issue.assignee ? ` • by ${issue.assignee.name}` : ''}`,
							start: new Date(issue.resolvedAt),
							end: new Date(issue.resolvedAt),
							resource: {
								id: issue.id,
								status: issue.status,
								projectId: issue.projectId,
								type: 'resolved'
							},
							style: {
								backgroundColor: '#10b981',
								borderColor: '#059669'
							}
						});
					}
				});

				setEvents(calendarEvents);
			} catch (e) {
				console.error(e);
			} finally {
				setIsLoading(false);
			}
		})();
	}, [selectedProject]);

	const eventStyleGetter = (event: TimelineEvent) => {
		const isCreated = event.resource?.type === 'created';
		const isResolved = event.resource?.type === 'resolved';
		
		return {
			style: {
				backgroundColor: isResolved ? '#10b981' : '#3b82f6',
				borderColor: isResolved ? '#059669' : '#2563eb',
				borderRadius: '4px',
				opacity: 0.8,
				color: 'white',
				border: 'none',
				display: 'block'
			}
		};
	};

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
				<div className="text-gray-600 dark:text-gray-400">Loading timeline...</div>
			</div>
		);
	}

	return (
		<div className="p-6 space-y-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
			<style>{calendarStyles}</style>
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Issue Timeline</h1>
					<p className="text-gray-600 dark:text-gray-400">View issue creation and resolution events</p>
				</div>
				<select
					value={selectedProject}
					onChange={(e) => setSelectedProject(e.target.value)}
					className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus-ring bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
				>
					<option value="all">All Projects</option>
					{projects.map((project) => (
						<option key={(project as any)._id} value={(project as any)._id}>
							{project.name}
						</option>
					))}
				</select>
			</div>

			<div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
				<div className="mb-4 flex items-center space-x-4 text-sm">
					<div className="flex items-center space-x-2">
						<div className="w-4 h-4 bg-blue-500 rounded"></div>
						<span className="text-gray-700 dark:text-gray-300">Created</span>
					</div>
					<div className="flex items-center space-x-2">
						<div className="w-4 h-4 bg-green-500 rounded"></div>
						<span className="text-gray-700 dark:text-gray-300">Resolved</span>
					</div>
				</div>
				<div style={{ height: '600px' }}>
					<Calendar
						localizer={localizer}
						events={events}
						startAccessor="start"
						endAccessor="end"
						eventPropGetter={eventStyleGetter}
						style={{ height: '100%' }}
						className="dark:bg-gray-800"
					/>
				</div>
			</div>
		</div>
	);
};

export default CalendarTimeline;

