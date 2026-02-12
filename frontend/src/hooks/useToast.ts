import { useState, useCallback } from 'react';
import { Toast, ToastType } from '../components/Toast/Toast';

let toastIdCounter = 0;

export const useToast = () => {
	const [toasts, setToasts] = useState<Toast[]>([]);

	const showToast = useCallback((message: string, type: ToastType = 'info') => {
		const id = `toast-${++toastIdCounter}`;
		const newToast: Toast = { id, message, type };
		setToasts((prev) => [...prev, newToast]);
		return id;
	}, []);

	const removeToast = useCallback((id: string) => {
		setToasts((prev) => prev.filter((toast) => toast.id !== id));
	}, []);

	const success = useCallback((message: string) => showToast(message, 'success'), [showToast]);
	const error = useCallback((message: string) => showToast(message, 'error'), [showToast]);
	const info = useCallback((message: string) => showToast(message, 'info'), [showToast]);
	const warning = useCallback((message: string) => showToast(message, 'warning'), [showToast]);

	return {
		toasts,
		showToast,
		removeToast,
		success,
		error,
		info,
		warning
	};
};

