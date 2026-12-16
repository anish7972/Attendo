import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import { getStudents, createStudent, updateStudent, deleteStudent } from '../../services/adminService';

const INITIAL_FORM = {
    username: '',
    password: '',
    roll_number: '',
    first_name: '',
    last_name: '',
    email: ''
};

const Students = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const res = await getStudents();
            setStudents(res.data.data);
        } catch (error) {
            toast.error('Failed to fetch students');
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
                await updateStudent(editingId, formData);
                toast.success('Student updated successfully');
            } else {
                await createStudent(formData);
                toast.success('Student created successfully');
            }
            resetForm();
            fetchStudents();
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to ${editingId ? 'update' : 'create'} student`);
        }
    };

    const handleEdit = (student) => {
        setEditingId(student.id);
        setFormData({
            username: student.username || '',
            password: '',
            roll_number: student.roll_number || '',
            first_name: student.first_name || '',
            last_name: student.last_name || '',
            email: student.email || ''
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure? This will delete the student and their login account.')) return;
        try {
            await deleteStudent(id);
            if (editingId === id) resetForm();
            toast.success('Student deleted');
            fetchStudents();
        } catch (error) {
            toast.error('Failed to delete student');
        }
    };

    return (
        <div>
            <div className="page-header">
                <h1>Manage Students</h1>
            </div>

            <div className="form-card">
                <h3>{editingId ? 'Update Student Information' : 'Register New Student'}</h3>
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
                            <label>Roll Number</label>
                            <input
                                required
                                value={formData.roll_number}
                                onChange={(e) => setFormData({ ...formData, roll_number: e.target.value })}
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
                            {editingId ? <><Save size={16} /> Update Student</> : <><Plus size={16} /> Register Student</>}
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
                                <th>Roll No</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Username</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map((student) => (
                                <tr key={student.id}>
                                    <td><strong>{student.roll_number}</strong></td>
                                    <td>{student.first_name} {student.last_name}</td>
                                    <td>{student.email}</td>
                                    <td>{student.username}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(student)}
                                                className="btn-edit"
                                                title="Edit all student information"
                                                aria-label={`Edit ${student.roll_number}`}
                                            >
                                                <Pencil size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(student.id)}
                                                className="btn-danger"
                                                title="Delete student"
                                                aria-label={`Delete ${student.roll_number}`}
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

export default Students;
