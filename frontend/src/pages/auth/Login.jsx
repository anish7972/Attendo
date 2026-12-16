import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    GraduationCap,
    BookOpenCheck,
    ShieldCheck,
    User,
    Lock,
    Eye,
    EyeOff,
    AlertCircle,
    ArrowLeft,
    School
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { resetTeacherPasswordPublic } from '../../services/authService';
import './Login.css';

const ROLE_CONFIG = {
    student: {
        role: 'student',
        tabLabel: 'Student Login',
        title: 'Student Portal',
        subtitle: 'Sign in to view your attendance records and profile.',
        usernameLabel: 'Student Email or Username',
        usernamePlaceholder: 'Enter student email or username',
        submitLabel: 'Student Login',
        loadingLabel: 'Signing in as Student...',
        redirectPath: '/student',
        Icon: GraduationCap
    },
    teacher: {
        role: 'teacher',
        tabLabel: 'Teacher Login',
        title: 'Teacher Portal',
        subtitle: 'Sign in to mark attendance and manage class reports.',
        usernameLabel: 'Teacher Email or Username',
        usernamePlaceholder: 'Enter teacher email or username',
        submitLabel: 'Teacher Login',
        loadingLabel: 'Signing in as Teacher...',
        redirectPath: '/teacher',
        Icon: BookOpenCheck
    },
    admin: {
        role: 'admin',
        tabLabel: 'Admin Login',
        title: 'Administrator Portal',
        subtitle: 'Sign in with administrator credentials to manage the system.',
        usernameLabel: 'Admin Email or Username',
        usernamePlaceholder: 'Enter admin email or username',
        submitLabel: 'Admin Login',
        loadingLabel: 'Signing in as Admin...',
        redirectPath: '/admin',
        Icon: ShieldCheck
    }
};

const INITIAL_CREDENTIALS = {
    student: { username: '', password: '' },
    teacher: { username: '', password: '' },
    admin: { username: '', password: '' }
};

const INITIAL_PASSWORD_VISIBILITY = {
    student: false,
    teacher: false,
    admin: false
};

const Login = () => {
    const [activeTab, setActiveTab] = useState('student');
    const [isAdminMode, setIsAdminMode] = useState(false);
    const [credentials, setCredentials] = useState(INITIAL_CREDENTIALS);
    const [showPassword, setShowPassword] = useState(INITIAL_PASSWORD_VISIBILITY);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [showTeacherReset, setShowTeacherReset] = useState(false);
    const [resetForm, setResetForm] = useState({ employee_id: '', email: '', new_password: '' });
    const [isLoading, setIsLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const currentRole = isAdminMode ? 'admin' : activeTab;
    const config = ROLE_CONFIG[currentRole];
    const currentForm = credentials[currentRole];
    const isPasswordVisible = showPassword[currentRole];
    const RoleIcon = config.Icon;

    const handleTabSelect = (tab) => {
        if (isLoading) return;
        setActiveTab(tab);
        setIsAdminMode(false);
        setShowTeacherReset(false);
        setError('');
        setSuccessMessage('');
    };

    const handleAdminModeToggle = (enabled) => {
        if (isLoading) return;
        setIsAdminMode(enabled);
        setShowTeacherReset(false);
        setError('');
        setSuccessMessage('');
    };

    const handleFieldChange = (field, value) => {
        setCredentials((prev) => ({
            ...prev,
            [currentRole]: {
                ...prev[currentRole],
                [field]: value
            }
        }));
        if (error) setError('');
        if (successMessage) setSuccessMessage('');
    };

    const togglePasswordVisibility = () => {
        setShowPassword((prev) => ({
            ...prev,
            [currentRole]: !prev[currentRole]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const trimmedUsername = currentForm.username.trim();
        if (!trimmedUsername) {
            setError(`Please enter your ${currentRole} email or username.`);
            return;
        }
        if (!currentForm.password) {
            setError('Please enter your password.');
            return;
        }

        setIsLoading(true);
        const result = await login(trimmedUsername, currentForm.password, currentRole);

        if (result?.success) {
            if (result.role !== currentRole) {
                setError(`Access denied. Expected ${currentRole} role, but received ${result.role}.`);
                setIsLoading(false);
                return;
            }
            navigate(ROLE_CONFIG[result.role].redirectPath);
        } else {
            setError(result?.message || 'Invalid credentials. Please try again.');
        }

        setIsLoading(false);
    };

    const handleTeacherPasswordReset = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        if (!resetForm.employee_id.trim() || !resetForm.email.trim() || !resetForm.new_password) {
            setError('Please enter Employee ID, registered email, and new password.');
            return;
        }

        setIsLoading(true);
        try {
            const res = await resetTeacherPasswordPublic(resetForm);
            setSuccessMessage(res.data?.message || 'Password reset successfully. Please sign in.');
            setResetForm({ employee_id: '', email: '', new_password: '' });
            setShowTeacherReset(false);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to reset password.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={`login-container theme-${currentRole}`}>
            <div className="login-card">
                <div className="login-brand">
                    <div className="brand-badge" aria-hidden="true">
                        <School size={24} />
                    </div>
                    <div className="brand-text">
                        <h1>Attendo</h1>
                        <p>Smart Attendance Management System</p>
                        <span className="brand-tagline">Every Presence Matters.</span>
                    </div>
                </div>

                <div
                    className={`login-tabs ${isAdminMode ? 'admin-active' : ''}`}
                    role="tablist"
                    aria-label="Login role selection"
                >
                    {!isAdminMode && (
                        <div
                            className={`tab-indicator ${activeTab === 'teacher' ? 'slide-right' : 'slide-left'}`}
                            aria-hidden="true"
                        />
                    )}
                    {['student', 'teacher'].map((tabKey) => {
                        const tabCfg = ROLE_CONFIG[tabKey];
                        const TabIcon = tabCfg.Icon;
                        const isSelected = !isAdminMode && activeTab === tabKey;

                        return (
                            <button
                                key={tabKey}
                                type="button"
                                role="tab"
                                id={`tab-${tabKey}`}
                                aria-selected={isSelected}
                                aria-controls={`panel-${tabKey}`}
                                className={`login-tab ${isSelected ? 'active' : ''}`}
                                onClick={() => handleTabSelect(tabKey)}
                            >
                                <TabIcon size={18} aria-hidden="true" />
                                <span>{tabCfg.tabLabel}</span>
                            </button>
                        );
                    })}
                </div>

                <div
                    key={currentRole}
                    id={`panel-${currentRole}`}
                    role={isAdminMode ? 'region' : 'tabpanel'}
                    aria-labelledby={isAdminMode ? 'admin-heading' : `tab-${currentRole}`}
                    className="login-panel"
                >
                    <div className="panel-header">
                        <div className={`role-pill role-pill-${currentRole}`}>
                            <RoleIcon size={16} aria-hidden="true" />
                            <span id={isAdminMode ? 'admin-heading' : undefined}>{config.title}</span>
                        </div>
                        <p className="panel-subtitle">{config.subtitle}</p>
                    </div>

                    {error && (
                        <div className="error-alert" role="alert">
                            <AlertCircle size={18} className="error-icon" aria-hidden="true" />
                            <span>{error}</span>
                        </div>
                    )}

                    {successMessage && (
                        <div className="success-alert" role="status">
                            <span>{successMessage}</span>
                        </div>
                    )}

                    {currentRole === 'teacher' && showTeacherReset ? (
                        <form onSubmit={handleTeacherPasswordReset} className="login-form" noValidate>
                            <div className="form-group">
                                <label htmlFor="reset-employee-id">Employee ID</label>
                                <div className="input-wrapper">
                                    <User size={18} className="input-icon" aria-hidden="true" />
                                    <input
                                        id="reset-employee-id"
                                        type="text"
                                        placeholder="Enter your Employee ID"
                                        value={resetForm.employee_id}
                                        onChange={(e) => setResetForm({ ...resetForm, employee_id: e.target.value })}
                                        disabled={isLoading}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="reset-email">Registered Email</label>
                                <div className="input-wrapper">
                                    <User size={18} className="input-icon" aria-hidden="true" />
                                    <input
                                        id="reset-email"
                                        type="email"
                                        placeholder="Enter your registered email"
                                        value={resetForm.email}
                                        onChange={(e) => setResetForm({ ...resetForm, email: e.target.value })}
                                        disabled={isLoading}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="reset-new-password">New Password</label>
                                <div className="input-wrapper">
                                    <Lock size={18} className="input-icon" aria-hidden="true" />
                                    <input
                                        id="reset-new-password"
                                        type="password"
                                        placeholder="Enter new password (min 6 chars)"
                                        value={resetForm.new_password}
                                        onChange={(e) => setResetForm({ ...resetForm, new_password: e.target.value })}
                                        disabled={isLoading}
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="login-btn btn-teacher"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Resetting Password...' : 'Reset Password'}
                            </button>

                            <button
                                type="button"
                                className="forgot-link-btn"
                                onClick={() => {
                                    setShowTeacherReset(false);
                                    setError('');
                                }}
                            >
                                Back to Teacher Login
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleSubmit} className="login-form" noValidate>
                            <div className="form-group">
                                <label htmlFor={`${currentRole}-username`}>
                                    {config.usernameLabel}
                                </label>
                                <div className="input-wrapper">
                                    <User size={18} className="input-icon" aria-hidden="true" />
                                    <input
                                        id={`${currentRole}-username`}
                                        name="username"
                                        type="text"
                                        autoComplete="username"
                                        placeholder={config.usernamePlaceholder}
                                        value={currentForm.username}
                                        onChange={(e) => handleFieldChange('username', e.target.value)}
                                        disabled={isLoading}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor={`${currentRole}-password`}>Password</label>
                                <div className="input-wrapper">
                                    <Lock size={18} className="input-icon" aria-hidden="true" />
                                    <input
                                        id={`${currentRole}-password`}
                                        name="password"
                                        type={isPasswordVisible ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        className="has-toggle"
                                        placeholder="Enter your password"
                                        value={currentForm.password}
                                        onChange={(e) => handleFieldChange('password', e.target.value)}
                                        disabled={isLoading}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle-btn"
                                        onClick={togglePasswordVisibility}
                                        aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
                                        title={isPasswordVisible ? 'Hide password' : 'Show password'}
                                        disabled={isLoading}
                                    >
                                        {isPasswordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            {currentRole === 'teacher' && (
                                <div className="forgot-row">
                                    <button
                                        type="button"
                                        className="forgot-link-btn"
                                        onClick={() => {
                                            setShowTeacherReset(true);
                                            setError('');
                                            setSuccessMessage('');
                                        }}
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                            )}

                            <button
                                type="submit"
                                className={`login-btn btn-${currentRole}`}
                                disabled={isLoading}
                            >
                                {isLoading ? config.loadingLabel : config.submitLabel}
                            </button>
                        </form>
                    )}
                </div>

                <div className="login-footer">
                    {!isAdminMode ? (
                        <p className="admin-prompt">
                            Administrator?{' '}
                            <button
                                type="button"
                                className="admin-link-btn"
                                onClick={() => handleAdminModeToggle(true)}
                            >
                                Admin Login
                            </button>
                        </p>
                    ) : (
                        <button
                            type="button"
                            className="back-link-btn"
                            onClick={() => handleAdminModeToggle(false)}
                        >
                            <ArrowLeft size={15} aria-hidden="true" />
                            <span>Back to Student / Teacher Login</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Login;
