import { http } from './http';


export async function getProjectMembers(projectId: string) {
	const { data } = await http.get(`/projects/${projectId}/members`);
	return data.data as Array<{ _id: string; userId: { _id: string; name: string; email: string } ; role: string }>;
}

import api from './client';
import { Project, User, Issue } from '../types';

export async function listProjects(page = 1, limit = 50) {
	const { data } = await api.get('/projects', { params: { page, limit } });
	return data.data as Project[];
}

export async function getProject(projectId: string) {
	const { data } = await api.get(`/projects/${projectId}`);
	return data.data as Project;
}

export async function listMembers(projectId: string) {
	const { data } = await api.get(`/projects/${projectId}/members`);
	// API returns membership populated with userId; map to User
	return (data.data as Array<{ userId: User; role: string }>).map((m) => m.userId);
}

export async function listIssues(projectId: string, params: any = {}) {
	const { data } = await api.get(`/projects/${projectId}/issues`, { params });
	return data.data as Issue[];
}

export async function createIssue(projectId: string, body: Partial<Issue> & { title: string }) {
	const { data } = await api.post(`/projects/${projectId}/issues`, body);
	return data.data as Issue;
}

export async function createProject(body: { name: string; key: string; description?: string; leadId?: string }) {
	const { data } = await api.post('/projects', body);
	return data.data as Project;
}

export async function addProjectMember(projectId: string, userId: string, role?: string) {
	const { data } = await api.post(`/projects/${projectId}/members`, { userId, role });
	return data.data;
}

export async function removeProjectMember(projectId: string, userId: string) {
	const { data } = await api.delete(`/projects/${projectId}/members/${userId}`);
	return data.data;
}


