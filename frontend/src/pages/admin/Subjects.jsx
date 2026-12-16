import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import { getSubjects, getCourses, createSubject, updateSubject, deleteSubject } from '../../services/adminService';

const INITIAL_FORM = { subject_code: '', subject_name: '', course_id: '', semester: '' };

const Subjects = () => {
    const [subjects, setSubjects] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchSubjects();
        fetchCourses();
    }, []);

    const fetchSubjects = async () => {
        try {
            const res = await getSubjects();
            setSubjects(res.data.data);
        } catch (error) {
            toast.error('Failed to fetch subjects');
        } finally {
            setLoading(false);
        }
    };

    const fetchCourses = async () => {
        try {
            const res = await getCourses();
            setCourses(res.data.data);
        } catch (error) {
            toast.error('Failed to fetch courses');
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
                await updateSubject(editingId, formData);
                toast.success('Subject updated successfully');
            } else {
                await createSubject(formData);
                toast.success('Subject added successfully');
            }
            resetForm();
            fetchSubjects();
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to ${editingId ? 'update' : 'add'} subject`);
        }
    };

    const handleEdit = (sub) => {
        setEditingId(sub.id);
        setFormData({
            subject_code: sub.subject_code || '',
            subject_name: sub.subject_name || '',
            course_id: sub.course_id?.toString() || '',
            semester: sub.semester?.toString() || ''
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure?')) return;
        try {
            await deleteSubject(id);
            if (editingId === id) resetForm();
            toast.success('Subject deleted');
            fetchSubjects();
        } catch (error) {
            toast.error('Failed to delete subject');
        }
    };

    return (
        <div>
            <div className="page-header">
                <h1>Manage Subjects</h1>
            </div>

            <div className="form-card">
                <h3>{editingId ? 'Update Subject' : 'Add New Subject'}</h3>
                <form onSubmit={handleSubmit} style={{ marginTop: '15px' }}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Subject Code</label>
                            <input
                                required
                                value={formData.subject_code}
                                onChange={(e) => setFormData({ ...formData, subject_code: e.target.value })}
                                placeholder="e.g. CS101"
                            />
                        </div>
                        <div className="form-group">
                            <label>Subject Name</label>
                            <input
                                required
                                value={formData.subject_name}
                                onChange={(e) => setFormData({ ...formData, subject_name: e.target.value })}
                                placeholder="e.g. Programming in C"
                            />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Course</label>
                            <select
                                required
                                value={formData.course_id}
                                onChange={(e) => setFormData({ ...formData, course_id: e.target.value })}
                            >
                                <option value="">-- Select Course --</option>
                                {courses.map((c) => (
                                    <option key={c.id} value={c.id}>{c.course_name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Semester</label>
                            <input
                                required
                                type="number"
                                min="1"
                                value={formData.semester}
                                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="form-actions" style={{ marginTop: '10px' }}>
                        <button type="submit" className="btn-primary">
                            {editingId ? <><Save size={16} /> Update Subject</> : <><Plus size={16} /> Add Subject</>}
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
                                <th>Code</th>
                                <th>Name</th>
                                <th>Course</th>
                                <th>Semester</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {subjects.map((sub) => (
                                <tr key={sub.id}>
                                    <td><strong>{sub.subject_code}</strong></td>
                                    <td>{sub.subject_name}</td>
                                    <td>{sub.course_name}</td>
                                    <td>{sub.semester}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(sub)}
                                                className="btn-edit"
                                                title="Edit subject"
                                                aria-label={`Edit ${sub.subject_code}`}
                                            >
                                                <Pencil size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(sub.id)}
                                                className="btn-danger"
                                                title="Delete subject"
                                                aria-label={`Delete ${sub.subject_code}`}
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

export default Subjects;
