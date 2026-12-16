import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { KeyRound, ShieldAlert } from 'lucide-react';
import { getUserProfile, resetStudentPassword } from '../../services/authService';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import { formatDate } from '../../utils/formatters';

const Profile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showForgotPassword, setShowForgotPassword] = useState(false);
    const [resettingPassword, setResettingPassword] = useState(false);
    const [forgotForm, setForgotForm] = useState({
        roll_number: '',
        new_password: '',
        confirm_password: ''
    });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const profileRes = await getUserProfile();
                if (profileRes.data.success) {
                    const data = profileRes.data.data;
                    setProfile(data);
                    setForgotForm((prev) => ({
                        ...prev,
                        roll_number: data.student_details?.roll_number || ''
                    }));
                }
            } catch {
                toast.error('Failed to load profile data');
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleForgotPasswordReset = async (e) => {
        e.preventDefault();
        if (forgotForm.new_password !== forgotForm.confirm_password) {
            toast.error('New password and confirmation do not match');
            return;
        }
        setResettingPassword(true);
        try {
            await resetStudentPassword({
                roll_number: forgotForm.roll_number,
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

    return (
        <div>
            <PageHeader title="My Profile" />

            <div className="form-card" style={{ maxWidth: '600px', margin: '0 auto 24px' }}>
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div
                        style={{
                            width: '100px',
                            height: '100px',
                            background: '#4f46e5',
                            borderRadius: '50%',
                            margin: '0 auto 15px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '36px',
                            fontWeight: 'bold',
                            color: 'white'
                        }}
                    >
                        {profile.student_details?.first_name
                            ? profile.student_details.first_name.charAt(0).toUpperCase()
                            : profile.username?.charAt(0).toUpperCase()}
                    </div>
                    <h2>
                        {profile.student_details
                            ? `${profile.student_details.first_name} ${profile.student_details.last_name}`
                            : profile.username}
                    </h2>
                    <p style={{ color: '#64748b' }}>
                        {profile.student_details?.course_name
                            ? `${profile.student_details.course_name} Student`
                            : 'Student Account'}
                    </p>
                </div>

                <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
                    {profile.student_details ? (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                <span style={{ color: '#64748b', fontWeight: '500' }}>Roll Number</span>
                                <span style={{ fontWeight: 'bold', color: '#1e293b' }}>{profile.student_details.roll_number}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                <span style={{ color: '#64748b', fontWeight: '500' }}>Email</span>
                                <span>{profile.student_details.email || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                <span style={{ color: '#64748b', fontWeight: '500' }}>Course</span>
                                <span style={{ fontWeight: 'bold' }}>{profile.student_details.course_name || 'Not Enrolled'}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                <span style={{ color: '#64748b', fontWeight: '500' }}>Batch &amp; Semester</span>
                                <span>
                                    {profile.student_details.batch_year
                                        ? `${profile.student_details.batch_year} - Sem ${profile.student_details.semester}`
                                        : 'N/A'}
                                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                <span style={{ color: '#64748b', fontWeight: '500' }}>Section</span>
                                <span>
                                    {profile.student_details.section
                                        ? `Section ${profile.student_details.section}`
                                        : 'N/A'}
                                </span>
                            </div>
                        </>
                    ) : null}

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', marginTop: '30px', borderTop: '1px dashed #e2e8f0', paddingTop: '15px' }}>
                        <span style={{ color: '#64748b', fontWeight: '500' }}>System Username</span>
                        <span style={{ fontWeight: 'bold' }}>{profile.username}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                        <span style={{ color: '#64748b', fontWeight: '500' }}>Account Created</span>
                        <span style={{ fontWeight: 'bold' }}>{formatDate(profile.created_at)}</span>
                    </div>

                    <div className="form-actions" style={{ marginTop: '24px', justifyContent: 'center' }}>
                        <button
                            type="button"
                            className="btn-primary"
                            style={{ backgroundColor: '#4f46e5' }}
                            onClick={() => setShowForgotPassword((prev) => !prev)}
                        >
                            <KeyRound size={16} />
                            {showForgotPassword ? 'Close Forgot Password' : 'Forgot Password?'}
                        </button>
                    </div>

                    <p style={{ fontSize: '14px', color: '#94a3b8', marginTop: '24px', textAlign: 'center' }}>
                        To update your detailed profile information or course enrollment, please contact your class administrator.
                    </p>
                </div>
            </div>

            {showForgotPassword && (
                <div className="form-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
                    <h3 style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <ShieldAlert size={18} color="#4f46e5" /> Reset Forgotten Password
                    </h3>
                    <p style={{ fontSize: '13.5px', color: '#64748b', marginBottom: '16px' }}>
                        Verify your Roll Number to set a new password.
                    </p>
                    <form onSubmit={handleForgotPasswordReset}>
                        <div className="form-group" style={{ marginBottom: '14px' }}>
                            <label>Roll Number</label>
                            <input
                                required
                                value={forgotForm.roll_number}
                                onChange={(e) => setForgotForm({ ...forgotForm, roll_number: e.target.value })}
                                placeholder="Enter your Roll Number"
                            />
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
                                style={{ backgroundColor: '#4f46e5' }}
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

export default Profile;
