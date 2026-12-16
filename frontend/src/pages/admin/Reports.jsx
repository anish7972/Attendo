import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Printer, Download, Filter, FileText } from 'lucide-react';
import { getClasses, getSubjects } from '../../services/adminService';
import { getAdminReport } from '../../services/reportService';
import { exportRecordsToCsv } from '../../utils/formatters';
import './Reports.css';

const Reports = () => {
    const [reportType, setReportType] = useState('student');
    const [reportData, setReportData] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // Filters
    const [classes, setClasses] = useState([]);
    const [subjects, setSubjects] = useState([]);
    
    const [filters, setFilters] = useState({
        class_id: '',
        subject_id: '',
        start_date: '',
        end_date: '',
        threshold: 75
    });

    useEffect(() => {
        // Fetch classes and subjects for filter dropdowns
        const fetchDropdowns = async () => {
            try {
                const [classRes, subjRes] = await Promise.all([getClasses(), getSubjects()]);
                setClasses(classRes.data.data);
                setSubjects(subjRes.data.data);
            } catch (err) {
                console.error('Failed to load filter options', err);
            }
        };
        fetchDropdowns();
    }, []);

    const generateReport = async (e) => {
        e?.preventDefault();
        setLoading(true);
        try {
            const params = {};
            if (filters.class_id) params.class_id = filters.class_id;
            if (filters.subject_id) params.subject_id = filters.subject_id;
            if (filters.start_date) params.start_date = filters.start_date;
            if (filters.end_date) params.end_date = filters.end_date;
            if (reportType === 'low-attendance') params.threshold = filters.threshold;

            const res = await getAdminReport(reportType, params);
            setReportData(res.data.data);
            
            if (res.data.data.length === 0) {
                toast.info("No records found for the selected criteria.");
            }
        } catch (error) {
            toast.error("Failed to generate report");
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const handleExportCSV = () => {
        if (!exportRecordsToCsv(reportData, `Attendo_${reportType}_report.csv`)) {
            toast.warning('No data to export');
        }
    };

    return (
        <div className="reports-container">
            <div className="page-header no-print">
                <h1>Master Attendance Reports</h1>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={handleExportCSV} className="btn-secondary">
                        <Download size={18} /> Export CSV
                    </button>
                    <button onClick={handlePrint} className="btn-primary">
                        <Printer size={18} /> Print Report
                    </button>
                </div>
            </div>

            <div className="form-card no-print">
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                    <Filter size={20} color="#64748b" />
                    <h3 style={{ margin: 0 }}>Report Parameters</h3>
                </div>
                
                <form onSubmit={generateReport}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Report Type</label>
                            <select value={reportType} onChange={e => { setReportType(e.target.value); setReportData([]); }}>
                                <option value="student">Student-wise Report</option>
                                <option value="subject">Subject-wise Report</option>
                                <option value="class">Class-wise Report</option>
                                <option value="date">Date-wise (Daily) Report</option>
                                <option value="monthly">Monthly Aggregate Report</option>
                                <option value="low-attendance">Low Attendance Warning</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Filter by Class</label>
                            <select value={filters.class_id} onChange={e => setFilters({...filters, class_id: e.target.value})}>
                                <option value="">All Classes</option>
                                {classes.map(c => <option key={c.id} value={c.id}>{c.course_name} Sem {c.semester} (Sec {c.section})</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Filter by Subject</label>
                            <select value={filters.subject_id} onChange={e => setFilters({...filters, subject_id: e.target.value})}>
                                <option value="">All Subjects</option>
                                {subjects.map(s => <option key={s.id} value={s.id}>{s.subject_name}</option>)}
                            </select>
                        </div>
                    </div>
                    
                    <div className="form-row" style={{ alignItems: 'flex-end' }}>
                        <div className="form-group">
                            <label>Start Date</label>
                            <input type="date" value={filters.start_date} onChange={e => setFilters({...filters, start_date: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label>End Date</label>
                            <input type="date" value={filters.end_date} onChange={e => setFilters({...filters, end_date: e.target.value})} />
                        </div>
                        
                        {reportType === 'low-attendance' && (
                            <div className="form-group">
                                <label>Threshold (%)</label>
                                <input type="number" min="0" max="100" value={filters.threshold} onChange={e => setFilters({...filters, threshold: e.target.value})} />
                            </div>
                        )}

                        <div className="form-group" style={{ flex: '0 0 auto' }}>
                            <button type="submit" className="btn-primary" style={{ height: '40px' }} disabled={loading}>
                                {loading ? 'Generating...' : 'Generate Report'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {/* Print Header Component (Only visible when printing) */}
            <div className="print-header">
                <h2>Attendo — Smart Attendance Management System</h2>
                <h3>{reportType.toUpperCase().replace('-', ' ')} REPORT</h3>
                <p>Generated on: {new Date().toLocaleString()}</p>
                <hr style={{ margin: '15px 0' }} />
            </div>

            <div className="table-container printable-area">
                {reportData.length > 0 ? (
                    <table>
                        <thead>
                            <tr>
                                {/* Dynamic Headers based on the first object keys */}
                                {Object.keys(reportData[0]).map(key => (
                                    <th key={key} style={{ textTransform: 'capitalize' }}>
                                        {key.replace(/_/g, ' ')}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {reportData.map((row, index) => (
                                <tr key={index}>
                                    {Object.values(row).map((val, i) => (
                                        <td key={i}>
                                            {/* Style percentage columns dynamically */}
                                            {Object.keys(row)[i] === 'attendance_percentage' ? (
                                                <span style={{ fontWeight: 'bold', color: parseFloat(val) < 75 ? '#ef4444' : '#10b981' }}>
                                                    {val}%
                                                </span>
                                            ) : (
                                                val
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    !loading && (
                        <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
                            <FileText size={48} style={{ opacity: 0.3, marginBottom: '15px' }} />
                            <p>Select parameters and click "Generate Report" to view data.</p>
                        </div>
                    )
                )}
            </div>
        </div>
    );
};

export default Reports;
