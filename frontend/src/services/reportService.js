import api from './api';

export const getDashboardStats = () => api.get('/dashboard');

export const getAdminReport = (reportType, params) =>
    api.get(`/reports/${reportType}`, { params });
