import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

import Login from '../pages/auth/Login';
import Unauthorized from '../pages/errors/Unauthorized';
import NotFound from '../pages/errors/NotFound';

import AdminLayout from '../layouts/AdminLayout';
import AdminDashboard from '../pages/admin/Dashboard';
import Courses from '../pages/admin/Courses';
import Students from '../pages/admin/Students';
import Teachers from '../pages/admin/Teachers';
import Classes from '../pages/admin/Classes';
import Subjects from '../pages/admin/Subjects';
import Assignments from '../pages/admin/Assignments';
import AdminReports from '../pages/admin/Reports';

import TeacherLayout from '../layouts/TeacherLayout';
import TeacherDashboard from '../pages/teacher/Dashboard';
import MarkAttendance from '../pages/teacher/MarkAttendance';
import ViewHistory from '../pages/teacher/ViewHistory';
import TeacherReports from '../pages/teacher/Reports';
import TeacherProfile from '../pages/teacher/Profile';

import StudentLayout from '../layouts/StudentLayout';
import StudentDashboard from '../pages/student/Dashboard';
import Profile from '../pages/student/Profile';

const AppRoutes = () => (
    <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="courses" element={<Courses />} />
                <Route path="students" element={<Students />} />
                <Route path="teachers" element={<Teachers />} />
                <Route path="classes" element={<Classes />} />
                <Route path="subjects" element={<Subjects />} />
                <Route path="assignments" element={<Assignments />} />
                <Route path="reports" element={<AdminReports />} />
            </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['teacher']} />}>
            <Route path="/teacher" element={<TeacherLayout />}>
                <Route index element={<TeacherDashboard />} />
                <Route path="attendance" element={<MarkAttendance />} />
                <Route path="history" element={<ViewHistory />} />
                <Route path="reports" element={<TeacherReports />} />
                <Route path="profile" element={<TeacherProfile />} />
            </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route path="/student" element={<StudentLayout />}>
                <Route index element={<StudentDashboard />} />
                <Route path="profile" element={<Profile />} />
            </Route>
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<NotFound />} />
    </Routes>
);

export default AppRoutes;
