import api from './api';

export const getCourses = () => api.get('/admin/courses');
export const createCourse = (data) => api.post('/admin/courses', data);
export const updateCourse = (id, data) => api.put(`/admin/courses/${id}`, data);
export const deleteCourse = (id) => api.delete(`/admin/courses/${id}`);

export const getClasses = () => api.get('/admin/classes');
export const createClass = (data) => api.post('/admin/classes', data);
export const updateClass = (id, data) => api.put(`/admin/classes/${id}`, data);
export const deleteClass = (id) => api.delete(`/admin/classes/${id}`);

export const getSubjects = () => api.get('/admin/subjects');
export const createSubject = (data) => api.post('/admin/subjects', data);
export const updateSubject = (id, data) => api.put(`/admin/subjects/${id}`, data);
export const deleteSubject = (id) => api.delete(`/admin/subjects/${id}`);

export const getStudents = () => api.get('/admin/students');
export const createStudent = (data) => api.post('/admin/students', data);
export const updateStudent = (id, data) => api.put(`/admin/students/${id}`, data);
export const deleteStudent = (id) => api.delete(`/admin/students/${id}`);

export const getTeachers = () => api.get('/admin/teachers');
export const createTeacher = (data) => api.post('/admin/teachers', data);
export const updateTeacher = (id, data) => api.put(`/admin/teachers/${id}`, data);
export const deleteTeacher = (id) => api.delete(`/admin/teachers/${id}`);

export const getTeacherAssignments = () => api.get('/admin/assign-teacher');
export const assignTeacherSubject = (data) => api.post('/admin/assign-teacher', data);
export const updateTeacherAssignment = (id, data) => api.put(`/admin/assign-teacher/${id}`, data);
export const removeTeacherAssignment = (id) => api.delete(`/admin/assign-teacher/${id}`);

export const getStudentAssignments = () => api.get('/admin/assign-student');
export const assignStudentClass = (data) => api.post('/admin/assign-student', data);
export const updateStudentAssignment = (studentId, classId, data) =>
    api.put(`/admin/assign-student/${studentId}/${classId}`, data);
export const removeStudentAssignment = (studentId, classId) =>
    api.delete(`/admin/assign-student/${studentId}/${classId}`);
