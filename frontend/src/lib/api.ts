import axios from 'axios';

export const api = axios.create({
    baseURL: 'http://localhost:4000/api',
});

api.interceptors.request.use((config) => {
    const storage = localStorage.getItem('auth-storage');
    if (storage) {
        const { state } = JSON.parse(storage);
        if (state.token) {
            config.headers.Authorization = `Bearer ${state.token}`;
        }
    }
    return config;
});