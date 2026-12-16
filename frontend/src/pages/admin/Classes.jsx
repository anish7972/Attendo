import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import { getClasses, getCourses, createClass, updateClass, deleteClass } from '../../services/adminService';

const INITIAL_FORM = {
    course_id: '',
    semester: '',
    batch_year: new Date().getFullYear(),
    section: ''
};

const Classes = () => {
    const [classes, setClasses] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchClasses();
        fetchCourses();
    }, []);

    const fetchClasses = async () => {
        try {
            const res = await getClasses();
            setClasses(res.data.data);
        } catch (error) {
            toast.error('Failed to fetch classes');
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
        setFormData({ ...INITIAL_FORM, batch_year: new Date().getFullYear() });
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await updateClass(editingId, formData);
                toast.success('Class updated successfully');
            } else {
                await createClass(formData);
                toast.success('Class added successfully');
            }
            resetForm();
            fetchClasses();
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to ${editingId ? 'update' : 'add'} class`);
        }
    };

    const handleEdit = (cls) => {
        setEditingId(cls.id);
        setFormData({
            course_id: cls.course_id?.toString() || '',
            semester: cls.semester?.toString() || '',
            batch_year: cls.batch_year?.toString() || new Date().getFullYear().toString(),
            section: cls.section || ''
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure? This may delete attendance records associated with this class.')) return;
        try {
            await deleteClass(id);
            if (editingId === id) resetForm();
            toast.success('Class deleted');
            fetchClasses();
        } catch (error) {
            toast.error('Failed to delete class');
        }
    };

    return (
        <div>
            <div className="page-header">
                <h1>Manage Classes</h1>
            </div>

            <div className="form-card">
                <h3>{editingId ? 'Update Class' : 'Add New Class'}</h3>
                <form onSubmit={handleSubmit} style={{ marginTop: '15px' }}>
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
                                    <option key={c.id} value={c.id}>
                                        {c.course_name} ({c.course_code})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Semester</label>
                            <input
                                required
                                type="number"
                                min="1"
                                max="10"
                                value={formData.semester}
                                onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                                placeholder="e.g. 1"
                            />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Batch Year</label>
                            <input
                                required
                                type="number"
                                min="2000"
                                max="2100"
                                value={formData.batch_year}
                                onChange={(e) => setFormData({ ...formData, batch_year: e.target.value })}
                                placeholder="e.g. 2026"
                            />
                        </div>
                        <div className="form-group">
                            <label>Section</label>
                            <input
                                required
                                value={formData.section}
                                onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                                placeholder="e.g. A"
                            />
                        </div>
                    </div>
                    <div className="form-actions" style={{ marginTop: '10px' }}>
                        <button type="submit" className="btn-primary">
                            {editingId ? <><Save size={16} /> Update Class</> : <><Plus size={16} /> Add Class</>}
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
                                <th>Course</th>
                                <th>Semester</th>
                                <th>Batch Year</th>
                                <th>Section</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {classes.map((cls) => (
                                <tr key={cls.id}>
                                    <td><strong>{cls.course_name}</strong></td>
                                    <td>Semester {cls.semester}</td>
                                    <td>{cls.batch_year}</td>
                                    <td>Section {cls.section}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(cls)}
                                                className="btn-edit"
                                                title="Edit class"
                                                aria-label={`Edit ${cls.course_name} Section ${cls.section}`}
                                            >
                                                <Pencil size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(cls.id)}
                                                className="btn-danger"
                                                title="Delete class"
                                                aria-label={`Delete ${cls.course_name} Section ${cls.section}`}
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

export default Classes;
