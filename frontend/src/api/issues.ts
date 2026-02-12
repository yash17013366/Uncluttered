import { http } from './http';

export async function listProjectIssues(projectId: string, params: any = {}) {
	const { data } = await http.get(`/projects/${projectId}/issues`, { params });
	return data.data as any[];
}

export async function createIssue(projectId: string, payload: any) {
	const { data } = await http.post(`/projects/${projectId}/issues`, payload);
	return data.data as any;
}



export async function patchIssue(issueId: string, payload: any) {
	const { data } = await http.patch(`/issues/${issueId}`, payload);
	return data.data as any;
}


import api from './client';
import { Issue } from '../types';

export async function getIssue(issueId: string) {
	const { data } = await api.get(`/issues/${issueId}`);
	return data.data as Issue;
}

export async function updateIssue(issueId: string, body: Partial<Issue>) {
	const { data } = await api.patch(`/issues/${issueId}`, body);
	return data.data as Issue;
}

export async function updateStatus(issueId: string, status: Issue['status']) {
	const { data } = await api.patch(`/issues/${issueId}/status`, { status });
	return data.data as Issue;
}

export async function updateAssignee(issueId: string, assigneeId: string) {
	const { data } = await api.patch(`/issues/${issueId}/assignee`, { assigneeId });
	return data.data as Issue;
}

export async function deleteIssue(issueId: string) {
	const { data } = await api.delete(`/issues/${issueId}`);
	return data.data;
}

export async function getTimeline(projectId?: string) {
	const params = projectId ? { projectId } : {};
	const { data } = await http.get('/issues/timeline', { params });
	return data.data as Array<{
		id: string;
		title: string;
		status: string;
		createdAt: string;
		resolvedAt: string | null;
		projectId: string;
		createdBy?: { id: string; name: string; email?: string; avatarUrl?: string } | null;
		assignee?: { id: string; name: string; email?: string; avatarUrl?: string } | null;
	}>;
}


