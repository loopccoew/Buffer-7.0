import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

export const fetchNodes = () => api.get('/nodes');
export const fetchRoutes = (start, end) => api.get('/routes', { params: { start, end } });
export const fetchPlannerTop = (limit = 10) => api.get('/planner/top-priority', { params: { limit } });
export const fetchPlannerStatistics = () => api.get('/planner/statistics');
export const fetchHeatmap = () => api.get('/heatmap');
