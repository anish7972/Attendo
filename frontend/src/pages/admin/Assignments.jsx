import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { Pencil, Trash2, Save, X } from 'lucide-react';
import {
    getTeachers,
    getSubjects,
    getClasses,
    getStudents,
    getTeacherAssignments,
    getStudentAssignments,
    assignTeacherSubject,
    updateTeacherAssignment,
    assignStudentClass,
    updateStudentAssignment,
    removeTeacherAssignment as removeTeacherAssignmentApi,
    removeStudentAssignment as removeStudentAssignmentApi
} from '../../services/adminService';

const INITIAL_TEACHER_FORM = { teacher_id: '', subject_id: '', class_id: '' };
const INITIAL_STUDENT_FORM = { student_id: '', class_id: '', subject_ids: [] };

const Assignments = () => {
    const [teachers, setTeachers] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [classes, setClasses] = useState([]);
    const [students, setStudents] = useState([]);

    const [teacherAssignments, setTeacherAssignments] = useState([]);
    const [studentAssignments, setStudentAssignments] = useState([]);

    const [teacherForm, setTeacherForm] = useState(INITIAL_TEACHER_FORM);
    const [studentForm, setStudentForm] = useState(INITIAL_STUDENT_FORM);
    const [editingTeacherId, setEditingTeacherId] = useState(null);
    const [editingStudentKey, setEditingStudentKey] = useState(null);

    const [loading, setLoading] = useState(true);
    const [classSubjects, setClassSubjects] = useState([]);

    const teacherCardRef = useRef(null);
    const studentCardRef = useRef(null);

    useEffect(() => {
        fetchData();
        fetchAssignments();
    }, []);

    useEffect(() => {
        if (studentForm.class_id) {
            const selectedClass = classes.find((c) => c.id.toString() === studentForm.class_id);
            if (selectedClass) {
                const matchingSubjects = subjects
                    .filter((s) => s.course_id === selectedClass.course_id && s.semester === selectedClass.semester)
                    .map((s) => ({ id: s.id, name: s.subject_name }));
                setClassSubjects(matchingSubjects);
            } else {
                setClassSubjects([]);
            }
        } else {
            setClassSubjects([]);
        }
    }, [studentForm.class_id, classes, subjects]);

    const fetchData = async () => {
        try {
            const [resT, resS, resC, resSt] = await Promise.all([
                getTeachers(),
                getSubjects(),
                getClasses(),
                getStudents()
            ]);
            setTeachers(resT.data.data);
            setSubjects(resS.data.data);
            setClasses(resC.data.data);
            setStudents(resSt.data.data);
        } catch (err) {
            toast.error('Failed to fetch dropdown data');
        }
    };

    const fetchAssignments = async () => {
        setLoading(true);
        try {
            const [resTA, resSA] = await Promise.all([
                getTeacherAssignments(),
                getStudentAssignments()
            ]);
            setTeacherAssignments(resTA.data.data);
            setStudentAssignments(resSA.data.data);
        } catch (error) {
            toast.error('Failed to fetch assignments lists');
        } finally {
            setLoading(false);
        }
    };

    const resetTeacherForm = () => {
        setTeacherForm(INITIAL_TEACHER_FORM);
        setEditingTeacherId(null);
    };

    const resetStudentForm = () => {
        setStudentForm(INITIAL_STUDENT_FORM);
        setEditingStudentKey(null);
    };

    const handleTeacherAssign = async (e) => {
        e.preventDefault();
        try {
            if (editingTeacherId) {
                await updateTeacherAssignment(editingTeacherId, teacherForm);
                toast.success('Teacher assignment updated successfully!');
            } else {
                await assignTeacherSubject(teacherForm);
                toast.success('Teacher assigned successfully!');
            }
            resetTeacherForm();
            fetchAssignments();
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to ${editingTeacherId ? 'update' : 'assign'} teacher`);
        }
    };

    const handleEditTeacherAssignment = (assignment) => {
        setEditingTeacherId(assignment.id);
        setTeacherForm({
            teacher_id: assignment.teacher_id?.toString() || '',
            subject_id: assignment.subject_id?.toString() || '',
            class_id: assignment.class_id?.toString() || ''
        });
        teacherCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const handleStudentAssign = async (e) => {
        e.preventDefault();
        if (studentForm.subject_ids.length === 0) {
            toast.warning('Please select at least one subject');
            return;
        }
        try {
            if (editingStudentKey) {
                await updateStudentAssignment(
                    editingStudentKey.student_id,
                    editingStudentKey.class_id,
                    studentForm
                );
                toast.success('Student enrollment updated successfully!');
            } else {
                await assignStudentClass(studentForm);
                toast.success('Student enrolled successfully!');
            }
            resetStudentForm();
            fetchAssignments();
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to ${editingStudentKey ? 'update' : 'enroll'} student`);
        }
    };

    const handleEditStudentAssignment = (assignment) => {
        setEditingStudentKey({
            student_id: assignment.student_id,
            class_id: assignment.class_id
        });
        const parsedSubjectIds = assignment.subject_ids
            ? assignment.subject_ids.split(',').map((id) => id.trim()).filter(Boolean)
            : [];
        setStudentForm({
            student_id: assignment.student_id?.toString() || '',
            class_id: assignment.class_id?.toString() || '',
            subject_ids: parsedSubjectIds
        });
        studentCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const handleSubjectToggle = (subjectId) => {
        const idStr = subjectId.toString();
        setStudentForm((prev) => {
            const exists = prev.subject_ids.includes(idStr);
            const nextSubjects = exists
                ? prev.subject_ids.filter((id) => id !== idStr)
                : [...prev.subject_ids, idStr];
            return { ...prev, subject_ids: nextSubjects };
        });
    };

    const handleToggleAllSubjects = () => {
        const allIds = classSubjects.map((s) => s.id.toString());
        const allSelected = allIds.length > 0 && allIds.every((id) => studentForm.subject_ids.includes(id));
        setStudentForm((prev) => ({
            ...prev,
            subject_ids: allSelected ? [] : allIds
        }));
    };

    const removeTeacherAssignment = async (id) => {
        if (!window.confirm('Are you sure?')) return;
        try {
            await removeTeacherAssignmentApi(id);
            if (editingTeacherId === id) resetTeacherForm();
            toast.success('Assignment removed');
            fetchAssignments();
        } catch (error) {
            toast.error('Failed to remove assignment');
        }
    };

    const removeStudentAssignment = async (student_id, class_id) => {
        if (!window.confirm('Are you sure?')) return;
        try {
            await removeStudentAssignmentApi(student_id, class_id);
            if (
                editingStudentKey &&
                editingStudentKey.student_id === student_id &&
                editingStudentKey.class_id === class_id
            ) {
                resetStudentForm();
            }
            toast.success('Enrollment removed');
            fetchAssignments();
        } catch (error) {
            toast.error('Failed to remove enrollment');
        }
    };

    return (
        <div>
            <div className="page-header">
                <h1>Manage Assignments</h1>
            </div>

            <div className="form-card" ref={teacherCardRef}>
                <h3>{editingTeacherId ? 'Update Teacher Assignment' : 'Assign Teacher to Class Subject'}</h3>
                <form onSubmit={handleTeacherAssign} style={{ marginTop: '15px' }}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Teacher</label>
                            <select
                                required
                                value={teacherForm.teacher_id}
                                onChange={(e) => setTeacherForm({ ...teacherForm, teacher_id: e.target.value })}
                            >
                                <option value="">-- Select Teacher --</option>
                                {teachers.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.first_name} {t.last_name} ({t.employee_id})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Class</label>
                            <select
                                required
                                value={teacherForm.class_id}
                                onChange={(e) => setTeacherForm({ ...teacherForm, class_id: e.target.value })}
                            >
                                <option value="">-- Select Class --</option>
                                {classes.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.course_name} Sem {c.semester} (Sec {c.section})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Subject</label>
                            <select
                                required
                                value={teacherForm.subject_id}
                                onChange={(e) => setTeacherForm({ ...teacherForm, subject_id: e.target.value })}
                            >
                                <option value="">-- Select Subject --</option>
                                {subjects.map((s) => (
                                    <option key={s.id} value={s.id}>{s.subject_name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="form-actions" style={{ marginTop: '10px' }}>
                        <button type="submit" className="btn-primary">
                            {editingTeacherId ? <><Save size={16} /> Update Assignment</> : 'Assign Teacher'}
                        </button>
                        {editingTeacherId && (
                            <button type="button" onClick={resetTeacherForm} className="btn-cancel">
                                <X size={16} /> Cancel
                            </button>
                        )}
                    </div>
                </form>

                <div className="table-container" style={{ marginTop: '20px' }}>
                    {loading ? (
                        <div style={{ padding: '20px' }}>Loading...</div>
                    ) : (
                        <table>
                            <thead>
                                <tr>
                                    <th>Teacher</th>
                                    <th>Subject</th>
                                    <th>Class</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {teacherAssignments.map((a) => (
                                    <tr key={a.id}>
                                        <td>{a.first_name} {a.last_name} ({a.employee_id})</td>
                                        <td><strong>{a.subject_name}</strong></td>
                                        <td>{a.course_name} Sem {a.semester} (Sec {a.section})</td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    type="button"
                                                    onClick={() => handleEditTeacherAssignment(a)}
                                                    className="btn-edit"
                                                    title="Edit assignment"
                                                    aria-label={`Edit teacher assignment ${a.id}`}
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => removeTeacherAssignment(a.id)}
                                                    className="btn-danger"
                                                    title="Remove assignment"
                                                    aria-label={`Delete teacher assignment ${a.id}`}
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

            <div className="form-card" ref={studentCardRef}>
                <h3>{editingStudentKey ? 'Update Student Enrollment' : 'Enroll Student in Class'}</h3>
                <form onSubmit={handleStudentAssign} style={{ marginTop: '15px' }}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Student</label>
                            <select
                                required
                                value={studentForm.student_id}
                                onChange={(e) => setStudentForm({ ...studentForm, student_id: e.target.value })}
                            >
                                <option value="">-- Select Student --</option>
                                {students.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.first_name} {s.last_name} ({s.roll_number})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Class</label>
                            <select
                                required
                                value={studentForm.class_id}
                                onChange={(e) => setStudentForm({ ...studentForm, class_id: e.target.value, subject_ids: [] })}
                            >
                                <option value="">-- Select Class --</option>
                                {classes.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.course_name} Sem {c.semester} (Sec {c.section})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="form-row" style={{ marginTop: '15px' }}>
                        <div className="form-group">
                            <div className="checkbox-group-header">
                                <label>Select Subjects</label>
                                {classSubjects.length > 0 && (
                                    <button
                                        type="button"
                                        className="select-all-btn"
                                        onClick={handleToggleAllSubjects}
                                    >
                                        {classSubjects.every((s) => studentForm.subject_ids.includes(s.id.toString()))
                                            ? 'Clear All'
                                            : 'Select All'}
                                    </button>
                                )}
                            </div>
                            <div className="checkbox-box">
                                {classSubjects.length === 0 ? (
                                    <p style={{ color: '#64748b', fontSize: '14px', margin: 0 }}>
                                        Select a class first to view available subjects
                                    </p>
                                ) : (
                                    <div className="checkbox-grid">
                                        {classSubjects.map((s) => {
                                            const isChecked = studentForm.subject_ids.includes(s.id.toString());
                                            return (
                                                <label
                                                    key={s.id}
                                                    className={`checkbox-item ${isChecked ? 'checked' : ''}`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={isChecked}
                                                        onChange={() => handleSubjectToggle(s.id)}
                                                    />
                                                    <span>{s.name}</span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="form-actions" style={{ marginTop: '10px' }}>
                        <button type="submit" className="btn-primary">
                            {editingStudentKey ? <><Save size={16} /> Update Enrollment</> : 'Enroll Student & Assign Subjects'}
                        </button>
                        {editingStudentKey && (
                            <button type="button" onClick={resetStudentForm} className="btn-cancel">
                                <X size={16} /> Cancel
                            </button>
                        )}
                    </div>
                </form>

                <div className="table-container" style={{ marginTop: '20px' }}>
                    {loading ? (
                        <div style={{ padding: '20px' }}>Loading...</div>
                    ) : (
                        <table>
                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Class Enrolled</th>
                                    <th>Subjects</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {studentAssignments.map((a) => (
                                    <tr key={`${a.student_id}-${a.class_id}`}>
                                        <td>{a.first_name} {a.last_name} ({a.roll_number})</td>
                                        <td><strong>{a.course_name} Sem {a.semester}</strong> (Sec {a.section})</td>
                                        <td>{a.subjects_list || <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>All (Legacy)</span>}</td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    type="button"
                                                    onClick={() => handleEditStudentAssignment(a)}
                                                    className="btn-edit"
                                                    title="Edit enrollment"
                                                    aria-label={`Edit enrollment ${a.roll_number}`}
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => removeStudentAssignment(a.student_id, a.class_id)}
                                                    className="btn-danger"
                                                    title="Remove enrollment"
                                                    aria-label={`Delete enrollment ${a.roll_number}`}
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
        </div>
    );
};

export default Assignments;
