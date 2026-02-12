import axios from 'axios';

export const http = axios.create({
	baseURL: 'http://localhost:4000/api',
	withCredentials: false
});

http.interceptors.request.use((config) => {
	const token = localStorage.getItem('uc_auth_token');
	if (token) {
		config.headers = config.headers || {};
		(config.headers as any).Authorization = `Bearer ${token}`;
	}
	return config;
});

http.interceptors.response.use(
	(resp) => resp,
	(err) => {
		const message = err?.response?.data?.error?.message || err.message || 'Request failed';
		return Promise.reject(new Error(message));
	}
);


