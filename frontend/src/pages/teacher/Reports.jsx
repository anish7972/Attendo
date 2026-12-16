import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Download, Printer } from 'lucide-react';
import { getMyTeacherAssignments, getSubjectReport } from '../../services/attendanceService';
import { ATTENDANCE_THRESHOLD, exportRecordsToCsv } from '../../utils/formatters';
import '../admin/Reports.css';

const Reports = () => {
    const [assignments, setAssignments] = useState([]);
    const [selectedClass, setSelectedClass] = useState('');
    const [selectedSubject, setSelectedSubject] = useState('');

    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchAssignments = async () => {
            try {
                const res = await getMyTeacherAssignments();
                setAssignments(res.data.data);
            } catch (error) {
                toast.error('Failed to fetch assignments');
            }
        };
        fetchAssignments();
    }, []);

    const fetchReport = async (e) => {
        e.preventDefault();
        if (!selectedClass || !selectedSubject) return;

        setLoading(true);
        try {
            const res = await getSubjectReport(selectedSubject, selectedClass);
            setReportData(res.data.data);
        } catch (error) {
            toast.error('Failed to fetch report');
        } finally {
            setLoading(false);
        }
    };

    const availableSubjects = assignments.filter((a) => a.class_id.toString() === selectedClass);
    const selectedAssignment = availableSubjects.find((a) => a.subject_id.toString() === selectedSubject);

    const getAbsentCount = (student) => {
        if (student.absent_classes !== undefined && student.absent_classes !== null) {
            return Number(student.absent_classes);
        }
        return Math.max(0, Number(student.total_classes || 0) - Number(student.present_classes || 0));
    };

    const handleExportCSV = () => {
        if (!reportData || reportData.length === 0) {
            toast.warning('No data to export');
            return;
        }

        const formattedRows = reportData.map((student) => {
            const percentage = Number(student.percentage || 0);
            return {
                Roll_No: student.roll_number,
                Name: `${student.first_name} ${student.last_name}`,
                Classes_Held: student.total_classes || 0,
                Attended: student.present_classes || 0,
                Absent: getAbsentCount(student),
                Percentage: `${percentage}%`,
                Status: percentage < ATTENDANCE_THRESHOLD ? 'Low Attendance' : 'Good'
            };
        });

        const fileSuffix = selectedAssignment
            ? `${selectedAssignment.subject_code || selectedAssignment.subject_name}_Sec_${selectedAssignment.section}`
            : 'Class';
        exportRecordsToCsv(formattedRows, `Attendo_${fileSuffix.replace(/\s+/g, '_')}_Report.csv`);
    };

    const handleDownloadPDF = () => {
        if (!reportData || reportData.length === 0) {
            toast.warning('No data to export');
            return;
        }
        window.print();
    };

    return (
        <div className="reports-container">
            <div className="page-header no-print">
                <h1>Class Reports &amp; Low Attendance</h1>
                {reportData && reportData.length > 0 && (
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button type="button" onClick={handleExportCSV} className="btn-secondary">
                            <Download size={18} /> Export CSV
                        </button>
                        <button type="button" onClick={handleDownloadPDF} className="btn-primary">
                            <Printer size={18} /> Download PDF
                        </button>
                    </div>
                )}
            </div>

            <div className="form-card no-print">
                <form onSubmit={fetchReport} className="form-row" style={{ alignItems: 'flex-end', marginBottom: 0 }}>
                    <div className="form-group">
                        <label>Class &amp; Section</label>
                        <select
                            required
                            value={selectedClass}
                            onChange={(e) => {
                                setSelectedClass(e.target.value);
                                setSelectedSubject('');
                            }}
                        >
                            <option value="">-- Select Class --</option>
                            {[...new Map(assignments.map((item) => [item.class_id, item])).values()].map((a) => (
                                <option key={a.class_id} value={a.class_id}>
                                    {a.course_name} {a.batch_year} - Sem {a.semester} (Sec {a.section})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Subject</label>
                        <select
                            required
                            value={selectedSubject}
                            onChange={(e) => setSelectedSubject(e.target.value)}
                            disabled={!selectedClass}
                        >
                            <option value="">-- Select Subject --</option>
                            {availableSubjects.map((a) => (
                                <option key={a.subject_id} value={a.subject_id}>{a.subject_name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group" style={{ flex: '0 0 auto', minWidth: 'auto' }}>
                        <button type="submit" className="btn-primary" style={{ height: '38px' }}>
                            Generate Report
                        </button>
                    </div>
                </form>
            </div>

            <div className="print-header">
                <h2>Attendo — Smart Attendance Management System</h2>
                <h3>CLASS ATTENDANCE &amp; LOW ATTENDANCE REPORT</h3>
                {selectedAssignment && (
                    <p>
                        {selectedAssignment.course_name} ({selectedAssignment.batch_year}) - Sem {selectedAssignment.semester} Sec {selectedAssignment.section} | Subject: {selectedAssignment.subject_name}
                    </p>
                )}
                <p>Generated on: {new Date().toLocaleString()}</p>
                <hr style={{ margin: '15px 0' }} />
            </div>

            {loading ? (
                <div style={{ padding: '20px' }}>Generating report...</div>
            ) : reportData ? (
                <div className="table-container printable-area">
                    <table>
                        <thead>
                            <tr>
                                <th>Roll No</th>
                                <th>Name</th>
                                <th>Classes Held</th>
                                <th>Attended</th>
                                <th>Absent</th>
                                <th>Percentage</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reportData.map((student) => {
                                const percentage = Number(student.percentage || 0);
                                const absentCount = getAbsentCount(student);
                                return (
                                    <tr key={student.student_id}>
                                        <td><strong>{student.roll_number}</strong></td>
                                        <td>{student.first_name} {student.last_name}</td>
                                        <td>{student.total_classes}</td>
                                        <td>{student.present_classes || 0}</td>
                                        <td>{absentCount}</td>
                                        <td>
                                            <span style={{ fontWeight: 'bold', color: percentage < ATTENDANCE_THRESHOLD ? '#ef4444' : '#10b981' }}>
                                                {percentage}%
                                            </span>
                                        </td>
                                        <td>
                                            {percentage < ATTENDANCE_THRESHOLD ? (
                                                <span className="status-badge status-badge-danger">Low Attendance</span>
                                            ) : (
                                                <span className="status-badge status-badge-success">Good</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            ) : null}
        </div>
    );
};

export default Reports;
