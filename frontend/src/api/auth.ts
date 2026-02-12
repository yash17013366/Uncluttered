
import api, { setAuthToken } from './client';

export async function login(email: string, password: string) {
	const { data } = await api.post('/auth/login', { email, password });
	setAuthToken(data.data.token);
	return data.data.user as { id: string; name: string; email: string };
}

export async function register(name: string, email: string, password: string) {
	const { data } = await api.post('/auth/register', { name, email, password });
	return data.data as { id: string; name: string; email: string };
}

export async function me() {
	const { data } = await api.get('/auth/me');
	return data.data as { id: string; name: string; email: string; avatarUrl?: string };
}

export function logout() {
	setAuthToken(undefined);
}


