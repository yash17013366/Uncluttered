import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
	id: string;
	message: string;
	type: ToastType;
}

interface ToastProps {
	toast: Toast;
	onRemove: (id: string) => void;
}

const ToastItem: React.FC<ToastProps> = ({ toast, onRemove }) => {
	useEffect(() => {
		const timer = setTimeout(() => {
			onRemove(toast.id);
		}, 5000);

		return () => clearTimeout(timer);
	}, [toast.id, onRemove]);

	const icons = {
		success: CheckCircle,
		error: AlertCircle,
		info: Info,
		warning: AlertTriangle
	};

	const colors = {
		success: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200',
		error: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200',
		info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200',
		warning: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200'
	};

	const Icon = icons[toast.type];

	return (
		<div
			className={`flex items-start space-x-3 p-4 rounded-lg border ${colors[toast.type]} shadow-lg animate-in slide-in-from-right`}
		>
			<Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
			<div className="flex-1 min-w-0">
				<p className="text-sm font-medium">{toast.message}</p>
			</div>
			<button
				onClick={() => onRemove(toast.id)}
				className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
			>
				<X className="w-4 h-4" />
			</button>
		</div>
	);
};

interface ToastContainerProps {
	toasts: Toast[];
	onRemove: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onRemove }) => {
	if (toasts.length === 0) return null;

	return (
		<div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm w-full">
			{toasts.map((toast) => (
				<ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
			))}
		</div>
	);
};

