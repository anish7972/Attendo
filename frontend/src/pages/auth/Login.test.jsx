import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Login from './Login';
import { AuthProvider } from '../../context/AuthContext';
import api from '../../services/api';

const mockNavigate = jest.fn();

jest.mock(
    'react-router-dom',
    () => ({
        useNavigate: () => mockNavigate
    }),
    { virtual: true }
);

jest.mock('../../services/api', () => ({
    __esModule: true,
    default: {
        post: jest.fn()
    }
}));

const renderLogin = () =>
    render(
        <AuthProvider>
            <Login />
        </AuthProvider>
    );

describe('Login Page - Student, Teacher, and Admin Authentication', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        localStorage.clear();
    });

    test('renders Attendo branding with Student Login and Teacher Login tabs', () => {
        renderLogin();

        expect(screen.getByRole('heading', { name: /attendo/i })).toBeInTheDocument();
        expect(screen.getByText(/smart attendance management system/i)).toBeInTheDocument();
        expect(screen.getByText(/every presence matters\./i)).toBeInTheDocument();

        const studentTab = screen.getByRole('tab', { name: /student login/i });
        const teacherTab = screen.getByRole('tab', { name: /teacher login/i });

        expect(studentTab).toBeInTheDocument();
        expect(teacherTab).toBeInTheDocument();
        expect(studentTab).toHaveAttribute('aria-selected', 'true');
        expect(studentTab).toHaveClass('active');
        expect(teacherTab).toHaveAttribute('aria-selected', 'false');
        expect(teacherTab).not.toHaveClass('active');

        expect(screen.getByLabelText(/student email or username/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /^student login$/i })).toBeInTheDocument();
    });

    test('switches dynamically between Student Login and Teacher Login forms using React state', () => {
        renderLogin();

        const studentTab = screen.getByRole('tab', { name: /student login/i });
        const teacherTab = screen.getByRole('tab', { name: /teacher login/i });

        fireEvent.click(teacherTab);

        expect(teacherTab).toHaveAttribute('aria-selected', 'true');
        expect(teacherTab).toHaveClass('active');
        expect(studentTab).toHaveAttribute('aria-selected', 'false');
        expect(screen.getByLabelText(/teacher email or username/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /^teacher login$/i })).toBeInTheDocument();
        expect(mockNavigate).not.toHaveBeenCalled();

        fireEvent.click(studentTab);

        expect(studentTab).toHaveAttribute('aria-selected', 'true');
        expect(studentTab).toHaveClass('active');
        expect(screen.getByLabelText(/student email or username/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /^student login$/i })).toBeInTheDocument();
    });

    test('toggles password visibility on both Student and Teacher forms', () => {
        renderLogin();

        const studentPasswordInput = screen.getByLabelText(/^password$/i);
        expect(studentPasswordInput).toHaveAttribute('type', 'password');

        fireEvent.click(screen.getByRole('button', { name: /show password/i }));
        expect(studentPasswordInput).toHaveAttribute('type', 'text');

        fireEvent.click(screen.getByRole('button', { name: /hide password/i }));
        expect(studentPasswordInput).toHaveAttribute('type', 'password');

        fireEvent.click(screen.getByRole('tab', { name: /teacher login/i }));
        const teacherPasswordInput = screen.getByLabelText(/^password$/i);
        expect(teacherPasswordInput).toHaveAttribute('type', 'password');

        fireEvent.click(screen.getByRole('button', { name: /show password/i }));
        expect(teacherPasswordInput).toHaveAttribute('type', 'text');
    });

    test('shows validation errors when submitting empty fields on both forms', async () => {
        renderLogin();

        fireEvent.click(screen.getByRole('button', { name: /^student login$/i }));
        expect(await screen.findByRole('alert')).toHaveTextContent(/please enter your student email or username/i);

        fireEvent.change(screen.getByLabelText(/student email or username/i), {
            target: { value: 'student1' }
        });
        fireEvent.click(screen.getByRole('button', { name: /^student login$/i }));
        expect(await screen.findByRole('alert')).toHaveTextContent(/please enter your password/i);

        fireEvent.click(screen.getByRole('tab', { name: /teacher login/i }));
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /^teacher login$/i }));
        expect(await screen.findByRole('alert')).toHaveTextContent(/please enter your teacher email or username/i);
        expect(api.post).not.toHaveBeenCalled();
    });

    test('authenticates Student and redirects to Student Dashboard', async () => {
        api.post.mockResolvedValueOnce({
            data: {
                success: true,
                token: 'student-jwt-token',
                user: { id: 10, username: 'student1', role: 'student' }
            }
        });

        renderLogin();

        fireEvent.change(screen.getByLabelText(/student email or username/i), {
            target: { value: 'student1' }
        });
        fireEvent.change(screen.getByLabelText(/^password$/i), {
            target: { value: 'pass123' }
        });
        fireEvent.click(screen.getByRole('button', { name: /^student login$/i }));

        await waitFor(() => {
            expect(api.post).toHaveBeenCalledWith('/auth/login', {
                username: 'student1',
                password: 'pass123'
            });
            expect(mockNavigate).toHaveBeenCalledWith('/student');
        });
        expect(localStorage.getItem('token')).toBe('student-jwt-token');
        expect(JSON.parse(localStorage.getItem('user')).role).toBe('student');
    });

    test('authenticates Teacher and redirects to Teacher Dashboard', async () => {
        api.post.mockResolvedValueOnce({
            data: {
                success: true,
                token: 'teacher-jwt-token',
                user: { id: 20, username: 'teacher1', role: 'teacher' }
            }
        });

        renderLogin();

        fireEvent.click(screen.getByRole('tab', { name: /teacher login/i }));
        fireEvent.change(screen.getByLabelText(/teacher email or username/i), {
            target: { value: 'teacher1' }
        });
        fireEvent.change(screen.getByLabelText(/^password$/i), {
            target: { value: 'pass123' }
        });
        fireEvent.click(screen.getByRole('button', { name: /^teacher login$/i }));

        await waitFor(() => {
            expect(api.post).toHaveBeenCalledWith('/auth/login', {
                username: 'teacher1',
                password: 'pass123'
            });
            expect(mockNavigate).toHaveBeenCalledWith('/teacher');
        });
        expect(localStorage.getItem('token')).toBe('teacher-jwt-token');
        expect(JSON.parse(localStorage.getItem('user')).role).toBe('teacher');
    });

    test('authenticates Student and Teacher using email address', async () => {
        api.post
            .mockResolvedValueOnce({
                data: {
                    success: true,
                    token: 'student-email-token',
                    user: { id: 10, username: 'student1', role: 'student' }
                }
            })
            .mockResolvedValueOnce({
                data: {
                    success: true,
                    token: 'teacher-email-token',
                    user: { id: 20, username: 'teacher1', role: 'teacher' }
                }
            });

        renderLogin();

        fireEvent.change(screen.getByLabelText(/student email or username/i), {
            target: { value: 'student1@college.edu' }
        });
        fireEvent.change(screen.getByLabelText(/^password$/i), {
            target: { value: 'pass123' }
        });
        fireEvent.click(screen.getByRole('button', { name: /^student login$/i }));

        await waitFor(() => {
            expect(mockNavigate).toHaveBeenCalledWith('/student');
        });
        expect(api.post).toHaveBeenCalledWith('/auth/login', {
            username: 'student1@college.edu',
            password: 'pass123'
        });

        fireEvent.click(screen.getByRole('tab', { name: /teacher login/i }));
        fireEvent.change(screen.getByLabelText(/teacher email or username/i), {
            target: { value: 'teacher1@college.edu' }
        });
        fireEvent.change(screen.getByLabelText(/^password$/i), {
            target: { value: 'pass123' }
        });
        fireEvent.click(screen.getByRole('button', { name: /^teacher login$/i }));

        await waitFor(() => {
            expect(mockNavigate).toHaveBeenCalledWith('/teacher');
        });
        expect(api.post).toHaveBeenCalledWith('/auth/login', {
            username: 'teacher1@college.edu',
            password: 'pass123'
        });
    });

    test('rejects role mismatch between selected tab and authenticated user role', async () => {
        api.post.mockResolvedValueOnce({
            data: {
                success: true,
                token: 'teacher-jwt-token',
                user: { id: 20, username: 'teacher1', role: 'teacher' }
            }
        });

        renderLogin();

        fireEvent.change(screen.getByLabelText(/student email or username/i), {
            target: { value: 'teacher1' }
        });
        fireEvent.change(screen.getByLabelText(/^password$/i), {
            target: { value: 'pass123' }
        });
        fireEvent.click(screen.getByRole('button', { name: /^student login$/i }));

        expect(await screen.findByRole('alert')).toHaveTextContent(
            /registered as a teacher.*teacher login tab/i
        );
        expect(localStorage.getItem('token')).toBeNull();
        expect(localStorage.getItem('user')).toBeNull();
        expect(mockNavigate).not.toHaveBeenCalled();

        api.post.mockResolvedValueOnce({
            data: {
                success: true,
                token: 'student-jwt-token',
                user: { id: 10, username: 'student1', role: 'student' }
            }
        });

        fireEvent.click(screen.getByRole('tab', { name: /teacher login/i }));
        fireEvent.change(screen.getByLabelText(/teacher email or username/i), {
            target: { value: 'student1' }
        });
        fireEvent.change(screen.getByLabelText(/^password$/i), {
            target: { value: 'pass123' }
        });
        fireEvent.click(screen.getByRole('button', { name: /^teacher login$/i }));

        expect(await screen.findByRole('alert')).toHaveTextContent(
            /registered as a student.*student login tab/i
        );
        expect(localStorage.getItem('token')).toBeNull();
        expect(mockNavigate).not.toHaveBeenCalled();
    });

    test('preserves Admin Login functionality and enforces admin role', async () => {
        api.post.mockResolvedValueOnce({
            data: {
                success: true,
                token: 'admin-jwt-token',
                user: { id: 1, username: 'admin', role: 'admin' }
            }
        });

        renderLogin();

        fireEvent.click(screen.getByRole('button', { name: /admin login/i }));
        expect(screen.getByLabelText(/admin email or username/i)).toBeInTheDocument();

        fireEvent.change(screen.getByLabelText(/admin email or username/i), {
            target: { value: 'admin' }
        });
        fireEvent.change(screen.getByLabelText(/^password$/i), {
            target: { value: 'adminpass' }
        });
        fireEvent.click(screen.getByRole('button', { name: /^admin login$/i }));

        await waitFor(() => {
            expect(mockNavigate).toHaveBeenCalledWith('/admin');
        });
        expect(localStorage.getItem('token')).toBe('admin-jwt-token');
        expect(JSON.parse(localStorage.getItem('user')).role).toBe('admin');
    });
});
