import api from './api';

export const getMyTeacherAssignments = () => api.get('/attendance/teacher/assignments');

export const getClassStudents = (classId, subjectId) =>
    api.get(`/attendance/class/${classId}/students`, {
        params: subjectId ? { subject_id: subjectId } : undefined
    });

export const getAttendanceHistory = ({ class_id, subject_id, date }) =>
    api.get('/attendance/history', { params: { class_id, subject_id, date } });

export const markAttendance = (payload) => api.post('/attendance/mark', payload);
export const updateAttendance = (payload) => api.put('/attendance/update', payload);

export const getSubjectReport = (subjectId, classId) =>
    api.get(`/attendance/report/subject/${subjectId}/class/${classId}`);
