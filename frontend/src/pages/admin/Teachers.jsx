import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import { getTeachers, createTeacher, updateTeacher, deleteTeacher } from '../../services/adminService';

const INITIAL_FORM = {
    username: '',
    password: '',
    employee_id: '',
    first_name: '',
    last_name: '',
    email: ''
};

const Teachers = () => {
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchTeachers();
    }, []);

    const fetchTeachers = async () => {
        try {
            const res = await getTeachers();
            setTeachers(res.data.data);
        } catch (error) {
            toast.error('Failed to fetch teachers');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormData(INITIAL_FORM);
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await updateTeacher(editingId, formData);
                toast.success('Teacher updated successfully');
            } else {
                await createTeacher(formData);
                toast.success('Teacher created successfully');
            }
            resetForm();
            fetchTeachers();
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to ${editingId ? 'update' : 'create'} teacher`);
        }
    };

    const handleEdit = (teacher) => {
        setEditingId(teacher.id);
        setFormData({
            username: teacher.username || '',
            password: '',
            employee_id: teacher.employee_id || '',
            first_name: teacher.first_name || '',
            last_name: teacher.last_name || '',
            email: teacher.email || ''
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure? This will delete the teacher and their login account.')) return;
        try {
            await deleteTeacher(id);
            if (editingId === id) resetForm();
            toast.success('Teacher deleted');
            fetchTeachers();
        } catch (error) {
            toast.error('Failed to delete teacher');
        }
    };

    return (
        <div>
            <div className="page-header">
                <h1>Manage Teachers</h1>
            </div>

            <div className="form-card">
                <h3>{editingId ? 'Update Teacher Information' : 'Register New Teacher'}</h3>
                <form onSubmit={handleSubmit} style={{ marginTop: '15px' }}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>First Name</label>
                            <input
                                required
                                value={formData.first_name}
                                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Last Name</label>
                            <input
                                required
                                value={formData.last_name}
                                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>Employee ID</label>
                            <input
                                required
                                value={formData.employee_id}
                                onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>System Username</label>
                            <input
                                required
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label>System Password</label>
                            <input
                                type="password"
                                required={!editingId}
                                placeholder={editingId ? 'Leave blank to keep current password' : ''}
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="form-actions">
                        <button type="submit" className="btn-primary">
                            {editingId ? <><Save size={16} /> Update Teacher</> : <><Plus size={16} /> Register Teacher</>}
                        </button>
                        {editingId && (
                            <button type="button" onClick={resetForm} className="btn-cancel">
                                <X size={16} /> Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <div className="table-container">
                {loading ? (
                    <div style={{ padding: '20px' }}>Loading...</div>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Emp ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Username</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {teachers.map((teacher) => (
                                <tr key={teacher.id}>
                                    <td><strong>{teacher.employee_id}</strong></td>
                                    <td>{teacher.first_name} {teacher.last_name}</td>
                                    <td>{teacher.email}</td>
                                    <td>{teacher.username}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(teacher)}
                                                className="btn-edit"
                                                title="Edit all teacher information"
                                                aria-label={`Edit ${teacher.employee_id}`}
                                            >
                                                <Pencil size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(teacher.id)}
                                                className="btn-danger"
                                                title="Delete teacher"
                                                aria-label={`Delete ${teacher.employee_id}`}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default Teachers;
