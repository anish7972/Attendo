import React, { useState, useEffect } from 'react';
import {
    getMyTeacherAssignments,
    getAttendanceHistory,
    getClassStudents,
    markAttendance,
    updateAttendance
} from '../../services/attendanceService';
import { getTodayIsoDate } from '../../utils/formatters';
import { toast } from 'react-toastify';

const MarkAttendance = () => {
    const [assignments, setAssignments] = useState([]);
    const [students, setStudents] = useState([]);
    const [historyExists, setHistoryExists] = useState(false);
    
    // Form state
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedSubject, setSelectedSubject] = useState('');
    const [attendanceDate, setAttendanceDate] = useState(getTodayIsoDate());
    
    // Attendance state
    const [attendanceRecords, setAttendanceRecords] = useState({});
    const [loadingStudents, setLoadingStudents] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchAssignments();
    }, []);

    const fetchAssignments = async () => {
        try {
            const res = await getMyTeacherAssignments();
            setAssignments(res.data.data);
        } catch (error) {
            toast.error("Failed to fetch assignments");
        }
    };

    const loadStudents = async (e) => {
        e.preventDefault();
        if (!selectedClass || !selectedSubject || !attendanceDate) {
            toast.warning("Please select class, subject and date");
            return;
        }

        setLoadingStudents(true);
        try {
            // 1. Check if history exists for this date/class/subject
            const historyRes = await getAttendanceHistory({
                class_id: selectedClass,
                subject_id: selectedSubject,
                date: attendanceDate
            });
            const historyData = historyRes.data.data;

            if (historyData.length > 0) {
                // Pre-fill history
                setHistoryExists(true);
                setStudents(historyData.map(h => ({
                    id: h.student_id,
                    roll_number: h.roll_number,
                    first_name: h.first_name,
                    last_name: h.last_name
                })));
                
                const records = {};
                historyData.forEach(h => {
                    records[h.student_id] = { status: h.status, remarks: h.remarks || '' };
                });
                setAttendanceRecords(records);
                toast.info("Editing existing attendance record for this date.");
            } else {
                // 2. No history, fetch class students for new attendance
                setHistoryExists(false);
                const stdRes = await getClassStudents(selectedClass);
                const stdData = stdRes.data.data;
                setStudents(stdData);
                
                // Default all to present
                const records = {};
                stdData.forEach(s => {
                    records[s.student_id] = { status: 'present', remarks: '' };
                });
                setAttendanceRecords(records);
            }
        } catch (error) {
            toast.error("Failed to load students");
        } finally {
            setLoadingStudents(false);
        }
    };

    const handleStatusChange = (studentId, status) => {
        setAttendanceRecords(prev => ({
            ...prev,
            [studentId]: { ...prev[studentId], status }
        }));
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        const payload = {
            class_id: selectedClass,
            subject_id: selectedSubject,
            attendance_date: attendanceDate,
            records: Object.keys(attendanceRecords).map(student_id => ({
                student_id,
                status: attendanceRecords[student_id].status,
                remarks: attendanceRecords[student_id].remarks
            }))
        };

        try {
            if (historyExists) {
                await updateAttendance(payload);
                toast.success("Attendance updated successfully!");
            } else {
                await markAttendance(payload);
                toast.success("Attendance marked successfully!");
                setHistoryExists(true); // Now it's marked
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to submit attendance");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Filter subjects based on selected class
    const availableSubjects = assignments.filter(a => a.class_id.toString() === selectedClass);

    return (
        <div>
            <div className="page-header">
                <h1>Mark / Edit Attendance</h1>
            </div>

            <div className="form-card">
                <form onSubmit={loadStudents} className="form-row" style={{ alignItems: 'flex-end', marginBottom: 0 }}>
                    <div className="form-group">
                        <label>Class & Section</label>
                        <select required value={selectedClass} onChange={(e) => { setSelectedClass(e.target.value); setSelectedSubject(''); }}>
                            <option value="">-- Select Class --</option>
                            {/* Deduplicate classes */}
                            {[...new Map(assignments.map(item => [item.class_id, item])).values()].map(a => (
                                <option key={a.class_id} value={a.class_id}>
                                    {a.course_name} {a.batch_year} - Sem {a.semester} (Sec {a.section})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Subject</label>
                        <select required value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)} disabled={!selectedClass}>
                            <option value="">-- Select Subject --</option>
                            {availableSubjects.map(a => (
                                <option key={a.subject_id} value={a.subject_id}>{a.subject_name} ({a.subject_code})</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Date</label>
                        <input type="date" required value={attendanceDate} onChange={e => setAttendanceDate(e.target.value)} max={new Date().toISOString().split('T')[0]} />
                    </div>

                    <button type="submit" className="btn-primary">Load Students</button>
                </form>
            </div>

            {loadingStudents ? <div style={{padding: '20px'}}>Loading students...</div> : 
             students.length > 0 ? (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Roll No</th>
                                <th>Name</th>
                                <th style={{textAlign: 'center'}}>Present</th>
                                <th style={{textAlign: 'center'}}>Absent</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map(s => {
                                // For history, id is student_id. For new fetch, id is student_id.
                                const sid = s.student_id || s.id; 
                                return (
                                <tr key={sid}>
                                    <td><strong>{s.roll_number}</strong></td>
                                    <td>{s.first_name} {s.last_name}</td>
                                    <td style={{textAlign: 'center'}}>
                                        <input 
                                            type="radio" 
                                            name={`status-${sid}`}
                                            checked={attendanceRecords[sid]?.status === 'present'}
                                            onChange={() => handleStatusChange(sid, 'present')}
                                            style={{cursor: 'pointer', transform: 'scale(1.2)'}}
                                        />
                                    </td>
                                    <td style={{textAlign: 'center'}}>
                                        <input 
                                            type="radio" 
                                            name={`status-${sid}`}
                                            checked={attendanceRecords[sid]?.status === 'absent'}
                                            onChange={() => handleStatusChange(sid, 'absent')}
                                            style={{cursor: 'pointer', transform: 'scale(1.2)'}}
                                        />
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                    <div style={{ padding: '20px', textAlign: 'right', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                        <button onClick={handleSubmit} disabled={isSubmitting} className="btn-primary" style={{ display: 'inline-block' }}>
                            {isSubmitting ? 'Submitting...' : (historyExists ? 'Update Attendance' : 'Submit Attendance')}
                        </button>
                    </div>
                </div>
            ) : null}
        </div>
    );
};

export default MarkAttendance;
