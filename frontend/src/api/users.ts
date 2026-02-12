import api from './client';

export async function findUserByEmail(email: string) {
	const { data } = await api.get('/users/search/email', { params: { email } });
	return data.data as { _id: string; name: string; email: string; avatarUrl?: string; role: string };
}

export async function createUser(name: string, email: string) {
	const { data } = await api.post('/users', { name, email });
	return data.data as { _id: string; id: string; name: string; email: string; avatarUrl?: string; role: string };
}

export async function listUsers() {
    const { data } = await api.get('/users');
    return data.data as Array<{ _id: string; name: string; email: string; avatarUrl?: string; role: string }>;
}

export async function seedUsers() {
    const { data } = await api.post('/users/seed');
    return data.data as Array<{ _id: string; name: string; email: string; avatarUrl?: string; role: string }>;
}

