import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { KeyRound, Save, ShieldAlert, UserCog } from 'lucide-react';
import { getUserProfile, updateUserProfile, resetTeacherPassword } from '../../services/authService';
import useAuth from '../../hooks/useAuth';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import { formatDate } from '../../utils/formatters';

const TeacherProfile = () => {
    const { updateSessionUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const [editMode, setEditMode] = useState(false);
    const [showForgotPassword, setShowForgotPassword] = useState(false);
    const [savingProfile, setSavingProfile] = useState(false);
    const [resettingPassword, setResettingPassword] = useState(false);

    const [credentialsForm, setCredentialsForm] = useState({
        username: '',
        email: '',
        current_password: '',
        new_password: ''
    });

    const [forgotForm, setForgotForm] = useState({
        employee_id: '',
        email: '',
        new_password: '',
        confirm_password: ''
    });

    const loadProfile = async () => {
        try {
            const res = await getUserProfile();
            if (res.data.success) {
                const data = res.data.data;
                setProfile(data);
                setCredentialsForm({
                    username: data.username || '',
                    email: data.teacher_details?.email || '',
                    current_password: '',
                    new_password: ''
                });
                setForgotForm((prev) => ({
                    ...prev,
                    employee_id: data.teacher_details?.employee_id || '',
                    email: data.teacher_details?.email || ''
                }));
            }
        } catch {
            toast.error('Failed to load teacher profile');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProfile();
    }, []);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setSavingProfile(true);
        try {
            const payload = {
                username: credentialsForm.username,
                email: credentialsForm.email
            };
            if (credentialsForm.new_password) {
                payload.current_password = credentialsForm.current_password;
                payload.new_password = credentialsForm.new_password;
            }

            const res = await updateUserProfile(payload);
            if (res.data.success) {
                const updated = res.data.data;
                setProfile(updated);
                updateSessionUser({ username: updated.username });
                setCredentialsForm({
                    username: updated.username || '',
                    email: updated.teacher_details?.email || '',
                    current_password: '',
                    new_password: ''
                });
                setEditMode(false);
                toast.success('Profile updated successfully');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setSavingProfile(false);
        }
    };

    const handleForgotPasswordReset = async (e) => {
        e.preventDefault();
        if (forgotForm.new_password !== forgotForm.confirm_password) {
            toast.error('New password and confirmation do not match');
            return;
        }
        setResettingPassword(true);
        try {
            await resetTeacherPassword({
                employee_id: forgotForm.employee_id,
                email: forgotForm.email,
                new_password: forgotForm.new_password
            });
            toast.success('Password reset successfully');
            setForgotForm((prev) => ({ ...prev, new_password: '', confirm_password: '' }));
            setShowForgotPassword(false);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to reset password');
        } finally {
            setResettingPassword(false);
        }
    };

    if (loading || !profile) return <LoadingState message="Loading profile..." />;

    const details = profile.teacher_details;
    const fullName = details ? `${details.first_name} ${details.last_name}` : profile.username;
    const avatarInitial = details?.first_name
        ? details.first_name.charAt(0).toUpperCase()
        : profile.username?.charAt(0).toUpperCase();

    return (
        <div>
            <PageHeader title="My Profile" />

            <div className="form-card" style={{ maxWidth: '640px', margin: '0 auto 24px' }}>
                <div style={{ textAlign: 'center', marginBottom: '26px' }}>
                    <div
                        style={{
                            width: '96px',
                            height: '96px',
                            background: '#2e7d32',
                            borderRadius: '50%',
                            margin: '0 auto 14px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '34px',
                            fontWeight: 'bold',
                            color: 'white'
                        }}
                    >
                        {avatarInitial}
                    </div>
                    <h2>{fullName}</h2>
                    <p style={{ color: '#64748b', marginTop: '4px' }}>Teacher Account</p>
                </div>

                <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
                    <div className="profile-detail-row">
                        <span className="profile-detail-label">Teacher Name</span>
                        <span className="profile-detail-value">{fullName}</span>
                    </div>
                    <div className="profile-detail-row">
                        <span className="profile-detail-label">Employee ID</span>
                        <span className="profile-detail-value">{details?.employee_id || 'N/A'}</span>
                    </div>
                    <div className="profile-detail-row">
                        <span className="profile-detail-label">Email</span>
                        <span>{details?.email || 'N/A'}</span>
                    </div>
                    <div className="profile-detail-row">
                        <span className="profile-detail-label">System Username</span>
                        <span className="profile-detail-value">{profile.username}</span>
                    </div>
                    <div className="profile-detail-row">
                        <span className="profile-detail-label">Account Created</span>
                        <span className="profile-detail-value">{formatDate(profile.created_at)}</span>
                    </div>

                    <div className="form-actions" style={{ marginTop: '24px', justifyContent: 'center' }}>
                        <button
                            type="button"
                            className="btn-primary"
                            style={{ backgroundColor: '#2e7d32' }}
                            onClick={() => {
                                setEditMode((prev) => !prev);
                                setShowForgotPassword(false);
                            }}
                        >
                            <UserCog size={16} />
                            {editMode ? 'Close Edit Profile' : 'Change Username / Email / Password'}
                        </button>
                        <button
                            type="button"
                            className="btn-cancel"
                            onClick={() => {
                                setShowForgotPassword((prev) => !prev);
                                setEditMode(false);
                            }}
                        >
                            <KeyRound size={16} />
                            {showForgotPassword ? 'Close Forgot Password' : 'Forgot Password?'}
                        </button>
                    </div>
                </div>
            </div>

            {editMode && (
                <div className="form-card" style={{ maxWidth: '640px', margin: '0 auto 24px' }}>
                    <h3 style={{ marginBottom: '14px' }}>Update Username, Email &amp; Password</h3>
                    <form onSubmit={handleProfileUpdate}>
                        <div className="form-row">
                            <div className="form-group">
                                <label>System Username</label>
                                <input
                                    required
                                    value={credentialsForm.username}
                                    onChange={(e) => setCredentialsForm({ ...credentialsForm, username: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    value={credentialsForm.email}
                                    onChange={(e) => setCredentialsForm({ ...credentialsForm, email: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Current Password (required only if changing password)</label>
                                <input
                                    type="password"
                                    value={credentialsForm.current_password}
                                    onChange={(e) => setCredentialsForm({ ...credentialsForm, current_password: e.target.value })}
                                    placeholder="Enter current password"
                                />
                            </div>
                            <div className="form-group">
                                <label>New Password (optional)</label>
                                <input
                                    type="password"
                                    value={credentialsForm.new_password}
                                    onChange={(e) => setCredentialsForm({ ...credentialsForm, new_password: e.target.value })}
                                    placeholder="Leave blank to keep password"
                                />
                            </div>
                        </div>
                        <div className="form-actions">
                            <button
                                type="submit"
                                className="btn-primary"
                                style={{ backgroundColor: '#2e7d32' }}
                                disabled={savingProfile}
                            >
                                <Save size={16} /> {savingProfile ? 'Saving...' : 'Save Changes'}
                            </button>
                            <button type="button" className="btn-cancel" onClick={() => setEditMode(false)}>
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {showForgotPassword && (
                <div className="form-card" style={{ maxWidth: '640px', margin: '0 auto' }}>
                    <h3 style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <ShieldAlert size={18} color="#d97706" /> Reset Forgotten Password
                    </h3>
                    <p style={{ fontSize: '13.5px', color: '#64748b', marginBottom: '16px' }}>
                        Verify your Employee ID and registered Email to set a new password.
                    </p>
                    <form onSubmit={handleForgotPasswordReset}>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Employee ID</label>
                                <input
                                    required
                                    value={forgotForm.employee_id}
                                    onChange={(e) => setForgotForm({ ...forgotForm, employee_id: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Registered Email</label>
                                <input
                                    type="email"
                                    required
                                    value={forgotForm.email}
                                    onChange={(e) => setForgotForm({ ...forgotForm, email: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>New Password</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={forgotForm.new_password}
                                    onChange={(e) => setForgotForm({ ...forgotForm, new_password: e.target.value })}
                                    placeholder="Minimum 6 characters"
                                />
                            </div>
                            <div className="form-group">
                                <label>Confirm New Password</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    value={forgotForm.confirm_password}
                                    onChange={(e) => setForgotForm({ ...forgotForm, confirm_password: e.target.value })}
                                    placeholder="Re-enter new password"
                                />
                            </div>
                        </div>
                        <div className="form-actions">
                            <button
                                type="submit"
                                className="btn-primary"
                                style={{ backgroundColor: '#2e7d32' }}
                                disabled={resettingPassword}
                            >
                                <KeyRound size={16} /> {resettingPassword ? 'Resetting...' : 'Reset Password'}
                            </button>
                            <button type="button" className="btn-cancel" onClick={() => setShowForgotPassword(false)}>
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default TeacherProfile;
