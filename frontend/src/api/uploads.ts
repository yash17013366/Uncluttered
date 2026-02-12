

import api from './client';

export async function uploadFile(file: File) {
	const form = new FormData();
	form.append('file', file);
	const { data } = await api.post('/uploads', form, { headers: { 'Content-Type': 'multipart/form-data' } });
	return data.data as { url: string; mime: string; size: number };
}

export async function attachToIssue(issueId: string, file: File) {
	const form = new FormData();
	form.append('file', file);
	const { data } = await api.post(`/issues/${issueId}/attachments`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
	return data.data;
}


