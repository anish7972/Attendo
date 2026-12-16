import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Save, X } from 'lucide-react';
import { updateStudent } from '../../services/adminService';
import { formatDate } from '../../utils/formatters';

const StudentProfileModal = ({ student, onClose, onUpdated }) => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: ''
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (student) {
            setFormData({
                username: student.username || '',
                email: student.email || '',
                password: ''
            });
        }
    }, [student]);

    if (!student) return null;

    const fullName = `${student.first_name} ${student.last_name}`;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateStudent(student.id, {
                first_name: student.first_name,
                last_name: student.last_name,
                roll_number: student.roll_number,
                username: formData.username,
                email: formData.email,
                password: formData.password
            });
            toast.success('Student credentials updated successfully');
            if (onUpdated) onUpdated();
            onClose();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update student profile');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="student-profile-title">
            <div className="modal-card">
                <div className="modal-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="teacher-avatar-badge" style={{ backgroundColor: '#4f46e5' }}>
                            {student.first_name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h3 id="student-profile-title" style={{ margin: 0 }}>{fullName}</h3>
                            <p style={{ color: '#64748b', fontSize: '13px', margin: 0 }}>Student Profile</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        className="modal-close-btn"
                        onClick={onClose}
                        aria-label="Close student profile"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <div className="profile-detail-row">
                        <span className="profile-detail-label">Student Name</span>
                        <span className="profile-detail-value">{fullName}</span>
                    </div>
                    <div className="profile-detail-row">
                        <span className="profile-detail-label">Roll Number</span>
                        <span className="profile-detail-value">{student.roll_number}</span>
                    </div>
                    <div className="profile-detail-row">
                        <span className="profile-detail-label">Email</span>
                        <span>{student.email || 'N/A'}</span>
                    </div>
                    <div className="profile-detail-row">
                        <span className="profile-detail-label">System Username</span>
                        <span className="profile-detail-value">{student.username}</span>
                    </div>
                    <div className="profile-detail-row">
                        <span className="profile-detail-label">Account Created</span>
                        <span className="profile-detail-value">{formatDate(student.created_at)}</span>
                    </div>
                </div>

                <h4 style={{ marginBottom: '12px', color: '#0f172a' }}>Update Username, Email &amp; Password</h4>
                <form onSubmit={handleSubmit}>
                    <div className="form-group" style={{ marginBottom: '12px' }}>
                        <label>System Username</label>
                        <input
                            required
                            value={formData.username}
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: '12px' }}>
                        <label>Email</label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>
                    <div className="form-group" style={{ marginBottom: '18px' }}>
                        <label>New Password (optional)</label>
                        <input
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            placeholder="Leave blank to keep current password"
                        />
                    </div>
                    <div className="form-actions">
                        <button type="submit" className="btn-primary" disabled={saving}>
                            <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button type="button" className="btn-cancel" onClick={onClose}>
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default StudentProfileModal;
