import React, { useState, useEffect } from 'react';
import { getMyTeacherAssignments, getAttendanceHistory } from '../../services/attendanceService';
import { getTodayIsoDate } from '../../utils/formatters';
import { toast } from 'react-toastify';

const ViewHistory = () => {
    const [assignments, setAssignments] = useState([]);
    const [historyData, setHistoryData] = useState([]);
    
    // Form state
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedSubject, setSelectedSubject] = useState('');
    const [attendanceDate, setAttendanceDate] = useState(getTodayIsoDate());
    
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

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

    const loadHistory = async (e) => {
        e.preventDefault();
        if (!selectedClass || !selectedSubject || !attendanceDate) {
            toast.warning("Please select class, subject and date");
            return;
        }

        setLoading(true);
        setSearched(true);
        try {
            const historyRes = await getAttendanceHistory({
                class_id: selectedClass,
                subject_id: selectedSubject,
                date: attendanceDate
            });
            setHistoryData(historyRes.data.data);
            
            if (historyRes.data.data.length === 0) {
                toast.info("No attendance records found for this date.");
            }
        } catch (error) {
            toast.error("Failed to load attendance history");
        } finally {
            setLoading(false);
        }
    };

    // Filter subjects based on selected class
    const availableSubjects = assignments.filter(a => a.class_id.toString() === selectedClass);

    return (
        <div>
            <div className="page-header">
                <h1>View Attendance History</h1>
            </div>

            <div className="form-card">
                <form onSubmit={loadHistory} className="form-row" style={{ alignItems: 'flex-end', marginBottom: 0 }}>
                    <div className="form-group">
                        <label>Class & Section</label>
                        <select required value={selectedClass} onChange={(e) => { setSelectedClass(e.target.value); setSelectedSubject(''); setSearched(false); }}>
                            <option value="">-- Select Class --</option>
                            {[...new Map(assignments.map(item => [item.class_id, item])).values()].map(a => (
                                <option key={a.class_id} value={a.class_id}>
                                    {a.course_name} {a.batch_year} - Sem {a.semester} (Sec {a.section})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Subject</label>
                        <select required value={selectedSubject} onChange={e => { setSelectedSubject(e.target.value); setSearched(false); }} disabled={!selectedClass}>
                            <option value="">-- Select Subject --</option>
                            {availableSubjects.map(a => (
                                <option key={a.subject_id} value={a.subject_id}>{a.subject_name} ({a.subject_code})</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Date</label>
                        <input type="date" required value={attendanceDate} onChange={e => { setAttendanceDate(e.target.value); setSearched(false); }} max={new Date().toISOString().split('T')[0]} />
                    </div>

                    <button type="submit" className="btn-primary">View History</button>
                </form>
            </div>

            {loading ? <div style={{padding: '20px'}}>Loading history...</div> : 
             searched && historyData.length > 0 ? (
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Roll No</th>
                                <th>Name</th>
                                <th style={{textAlign: 'center'}}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {historyData.map(s => (
                                <tr key={s.student_id}>
                                    <td><strong>{s.roll_number}</strong></td>
                                    <td>{s.first_name} {s.last_name}</td>
                                    <td style={{textAlign: 'center'}}>
                                        {s.status === 'present' ? (
                                            <span style={{background: '#d1fae5', color: '#10b981', padding: '6px 12px', borderRadius: '12px', fontSize: '14px', fontWeight: 'bold'}}>
                                                Present
                                            </span>
                                        ) : (
                                            <span style={{background: '#fee2e2', color: '#ef4444', padding: '6px 12px', borderRadius: '12px', fontSize: '14px', fontWeight: 'bold'}}>
                                                Absent
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : searched && historyData.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', background: 'white', borderRadius: '8px', border: '1px solid #e2e8f0', color: '#64748b' }}>
                    <p>No attendance has been marked for this class on the selected date.</p>
                </div>
            ) : null}
        </div>
    );
};

export default ViewHistory;
