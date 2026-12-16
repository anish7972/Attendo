import api from './api';

export const loginUser = (username, password) =>
    api.post('/auth/login', { username, password });

export const getUserProfile = () => api.get('/auth/profile');

export const updateUserProfile = (data) => api.put('/auth/profile', data);

export const resetTeacherPassword = (data) =>
    api.post('/auth/teacher/forgot-password', data);

export const resetTeacherPasswordPublic = (data) =>
    api.post('/auth/forgot-password/teacher', data);

export const resetStudentPassword = (data) =>
    api.post('/auth/student/forgot-password', data);
