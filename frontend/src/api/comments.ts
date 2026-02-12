import { http } from './http';


export async function createComment(issueId: string, text: string) {
	const { data } = await http.post(`/issues/${issueId}/comments`, { text });
	return data.data as any;
}

import api from './client';

export async function listComments(issueId: string) {
	const { data } = await api.get(`/issues/${issueId}/comments`);
	return data.data as Array<{ id: string; text: string; author: any; createdAt: string }>;
}

export async function addComment(issueId: string, text: string) {
	const { data } = await api.post(`/issues/${issueId}/comments`, { text });
	return data.data;
}

export async function updateComment(commentId: string, text: string) {
	const { data } = await api.patch(`/comments/${commentId}`, { text });
	return data.data;
}

export async function deleteComment(commentId: string) {
	const { data } = await api.delete(`/comments/${commentId}`);
	return data.data;
}


