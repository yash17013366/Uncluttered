import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { createProject } from '../../api/projects';
import { listProjects } from '../../api/projects';
import { me } from '../../api/auth';

interface CreateProjectModalProps {
	isOpen: boolean;
	onClose: () => void;
	onSuccess: (projectId: string) => void;
}

const CreateProjectModal: React.FC<CreateProjectModalProps> = ({ isOpen, onClose, onSuccess }) => {
	const [formData, setFormData] = useState({
		name: '',
		key: '',
		description: '',
		leadId: ''
	});
	const [users, setUsers] = useState<Array<{ id: string; name: string; email: string }>>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');

	useEffect(() => {
		if (isOpen) {
			// Fetch current user for leadId default
			me().then((user) => {
				setFormData(prev => ({ ...prev, leadId: user.id }));
			}).catch(console.error);
		}
	}, [isOpen]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');
		setIsLoading(true);

		try {
			const project = await createProject({
				name: formData.name,
				key: formData.key.toUpperCase(),
				description: formData.description || undefined,
				leadId: formData.leadId || undefined
			});
			onSuccess((project as any)._id || (project as any).id);
			onClose();
			setFormData({ name: '', key: '', description: '', leadId: '' });
		} catch (err: any) {
			setError(err.message || 'Failed to create project');
		} finally {
			setIsLoading(false);
		}
	};

	const handleChange = (field: string, value: string) => {
		setFormData(prev => ({ ...prev, [field]: value }));
	};

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
			<div
				className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
				onClick={(e) => e.stopPropagation()}
			>
				<div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
					<h2 className="text-xl font-semibold text-gray-900 dark:text-white">Create Project</h2>
					<button
						onClick={onClose}
						className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
					>
						<X className="w-5 h-5" />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="p-6 space-y-4">
					{error && (
						<div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
							{error}
						</div>
					)}

					<div>
						<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
							Project Name *
						</label>
						<input
							type="text"
							required
							value={formData.name}
							onChange={(e) => handleChange('name', e.target.value)}
							className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
							placeholder="My Project"
							autoFocus
						/>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
							Project Key *
						</label>
						<input
							type="text"
							required
							value={formData.key}
							onChange={(e) => handleChange('key', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
							className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
							placeholder="PROJ"
							maxLength={10}
						/>
						<p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Unique key (alphanumeric, uppercase)</p>
					</div>

					<div>
						<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
							Description
						</label>
						<textarea
							value={formData.description}
							onChange={(e) => handleChange('description', e.target.value)}
							rows={3}
							className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
							placeholder="Project description..."
						/>
					</div>

					<div className="flex items-center justify-end space-x-3 pt-4">
						<button
							type="button"
							onClick={onClose}
							className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
						>
							Cancel
						</button>
						<button
							type="submit"
							disabled={isLoading || !formData.name || !formData.key}
							className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
						>
							{isLoading ? 'Creating...' : 'Create Project'}
						</button>
					</div>
				</form>
			</div>
		</div>
	);
};

export default CreateProjectModal;

