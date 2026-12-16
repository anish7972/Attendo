import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import { getCourses, createCourse, updateCourse, deleteCourse } from '../../services/adminService';

const INITIAL_FORM = { course_code: '', course_name: '', description: '' };

const Courses = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const res = await getCourses();
            setCourses(res.data.data);
        } catch (error) {
            toast.error('Failed to fetch courses');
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
                await updateCourse(editingId, formData);
                toast.success('Course updated successfully');
            } else {
                await createCourse(formData);
                toast.success('Course added successfully');
            }
            resetForm();
            fetchCourses();
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to ${editingId ? 'update' : 'add'} course`);
        }
    };

    const handleEdit = (course) => {
        setEditingId(course.id);
        setFormData({
            course_code: course.course_code || '',
            course_name: course.course_name || '',
            description: course.description || ''
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this course?')) return;
        try {
            await deleteCourse(id);
            if (editingId === id) resetForm();
            toast.success('Course deleted');
            fetchCourses();
        } catch (error) {
            toast.error('Failed to delete course');
        }
    };

    return (
        <div>
            <div className="page-header">
                <h1>Manage Courses</h1>
            </div>

            <div className="form-card">
                <h3>{editingId ? 'Update Course' : 'Add New Course'}</h3>
                <form onSubmit={handleSubmit} style={{ marginTop: '15px' }}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Course Code</label>
                            <input
                                required
                                value={formData.course_code}
                                onChange={(e) => setFormData({ ...formData, course_code: e.target.value })}
                                placeholder="e.g. MCA"
                            />
                        </div>
                        <div className="form-group">
                            <label>Course Name</label>
                            <input
                                required
                                value={formData.course_name}
                                onChange={(e) => setFormData({ ...formData, course_name: e.target.value })}
                                placeholder="e.g. Master of Computer App"
                            />
                        </div>
                    </div>
                    <div className="form-group" style={{ marginBottom: '15px' }}>
                        <label>Description</label>
                        <input
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Optional description"
                        />
                    </div>
                    <div className="form-actions">
                        <button type="submit" className="btn-primary">
                            {editingId ? <><Save size={16} /> Update Course</> : <><Plus size={16} /> Add Course</>}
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
                                <th>Course Code</th>
                                <th>Course Name</th>
                                <th>Description</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {courses.map((course) => (
                                <tr key={course.id}>
                                    <td><strong>{course.course_code}</strong></td>
                                    <td>{course.course_name}</td>
                                    <td>{course.description}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(course)}
                                                className="btn-edit"
                                                title="Edit course"
                                                aria-label={`Edit ${course.course_code}`}
                                            >
                                                <Pencil size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(course.id)}
                                                className="btn-danger"
                                                title="Delete course"
                                                aria-label={`Delete ${course.course_code}`}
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

export default Courses;
