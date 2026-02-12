import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Landing from './pages/Landing';
import AppShell from './AppShell';
import { me } from './api/auth';

function RequireAuth({ children }: { children: React.ReactElement }) {
	const [isLoading, setIsLoading] = useState(true);
	const [isAuthenticated, setIsAuthenticated] = useState(false);

	useEffect(() => {
		const token = localStorage.getItem('uc_auth_token');
		if (!token) {
			setIsLoading(false);
			return;
		}

		me()
			.then((u) => {
				localStorage.setItem('uc_user', JSON.stringify(u));
				setIsAuthenticated(true);
			})
			.catch(() => {
				localStorage.removeItem('uc_auth_token');
				localStorage.removeItem('uc_user');
				setIsAuthenticated(false);
			})
			.finally(() => {
				setIsLoading(false);
			});
	}, []);

	if (isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
				<div className="text-gray-600 dark:text-gray-400">Loading...</div>
			</div>
		);
	}

	return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function App() {
	return (
		<BrowserRouter>
			<Routes>
				<Route path="/" element={<Landing />} />
				<Route path="/login" element={<Login />} />
				<Route
					path="/app/*"
					element={(
						<RequireAuth>
							<AppShell />
						</RequireAuth>
					)}
				/>
				<Route path="*" element={<Navigate to="/" replace />} />
			</Routes>
		</BrowserRouter>
	);
}

export default App;