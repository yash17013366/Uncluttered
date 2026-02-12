import axios from 'axios';

const api = axios.create({
	baseURL: 'http://localhost:4000/api',
	withCredentials: false
});

export function setAuthToken(token?: string) {
	if (token) {
		localStorage.setItem('uc_auth_token', token);
		api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
	} else {
		localStorage.removeItem('uc_auth_token');
		delete api.defaults.headers.common['Authorization'];
	}
}

// init from storage on load
const existing = localStorage.getItem('uc_auth_token');
if (existing) setAuthToken(existing);

export default api;


