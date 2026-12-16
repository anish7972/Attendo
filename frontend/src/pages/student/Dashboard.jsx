import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle, XCircle, CalendarDays } from 'lucide-react';
import { toast } from 'react-toastify';
import { getDashboardStats } from '../../services/reportService';
import StatCard from '../../components/dashboard/StatCard';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import AlertBanner from '../../components/common/AlertBanner';
import { ATTENDANCE_THRESHOLD } from '../../utils/formatters';

const StudentDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await getDashboardStats();
                if (res.data.success) {
                    setStats(res.data.data);
                }
            } catch {
                toast.error('Failed to load dashboard stats');
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading || !stats) return <LoadingState message="Loading dashboard..." />;

    const totalAbsent = stats.total_classes_held - stats.total_classes_attended;

    return (
        <div>
            <PageHeader title="Attendo — Student Dashboard" />

            {stats.overall_percentage < ATTENDANCE_THRESHOLD && stats.total_classes_held > 0 && (
                <AlertBanner
                    title="Warning! Low Overall Attendance."
                    message={`Your overall attendance is ${stats.overall_percentage}%, which is below the required ${ATTENDANCE_THRESHOLD}% threshold. Please attend classes regularly.`}
                />
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginBottom: '30px' }}>
                <StatCard
                    title="Overall Percentage"
                    value={`${stats.overall_percentage || 0}%`}
                    icon={<BookOpen size={24} />}
                    color={stats.overall_percentage >= ATTENDANCE_THRESHOLD ? '#10b981' : '#ef4444'}
                />
                <StatCard title="Total Classes Held" value={stats.total_classes_held} icon={<CalendarDays size={24} />} color="#64748b" />
                <StatCard title="Classes Attended" value={stats.total_classes_attended} icon={<CheckCircle size={24} />} color="#3b82f6" />
                <StatCard title="Classes Missed" value={totalAbsent || 0} icon={<XCircle size={24} />} color="#f59e0b" />
            </div>

            <div style={{ marginTop: '20px', marginBottom: '30px', padding: '15px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', fontSize: '18px' }}>Semester Attendance Summary</h4>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ color: '#64748b', fontSize: '15px' }}>Total Enrolled Subjects</span>
                    <span style={{ fontWeight: 'bold' }}>{stats.all_subjects ? stats.all_subjects.length : 0}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ color: '#64748b', fontSize: '15px' }}>Total Classes Held</span>
                    <span style={{ fontWeight: 'bold' }}>{stats.total_classes_held}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ color: '#64748b', fontSize: '15px' }}>Total Classes Attended</span>
                    <span style={{ fontWeight: 'bold' }}>{stats.total_classes_attended}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '15px', paddingTop: '10px', borderTop: '1px solid #cbd5e1' }}>
                    <span style={{ color: '#1e293b', fontWeight: '600', fontSize: '16px' }}>Overall Attendance</span>
                    <span style={{ fontWeight: 'bold', fontSize: '16px', color: stats.overall_percentage >= ATTENDANCE_THRESHOLD ? '#10b981' : '#ef4444' }}>
                        {stats.overall_percentage}%
                    </span>
                </div>
            </div>

            <div className="form-card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                    <h3 style={{ margin: 0 }}>Subject-wise Attendance</h3>
                </div>
                <div style={{ padding: '20px' }}>
                    {stats.all_subjects && stats.all_subjects.length > 0 ? (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr>
                                    <th style={{ textAlign: 'left', padding: '12px', borderBottom: '2px solid #e2e8f0' }}>Subject</th>
                                    <th style={{ textAlign: 'center', padding: '12px', borderBottom: '2px solid #e2e8f0' }}>Total Classes</th>
                                    <th style={{ textAlign: 'center', padding: '12px', borderBottom: '2px solid #e2e8f0' }}>Present</th>
                                    <th style={{ textAlign: 'center', padding: '12px', borderBottom: '2px solid #e2e8f0' }}>Percentage</th>
                                    <th style={{ textAlign: 'center', padding: '12px', borderBottom: '2px solid #e2e8f0' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.all_subjects.map((sub, idx) => {
                                    const isSafe = parseFloat(sub.percentage) >= ATTENDANCE_THRESHOLD;
                                    return (
                                        <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                            <td style={{ padding: '12px' }}>
                                                <strong>{sub.subject_name}</strong>
                                                <br />
                                                <span style={{ fontSize: '12px', color: '#64748b' }}>{sub.subject_code}</span>
                                            </td>
                                            <td style={{ padding: '12px', textAlign: 'center' }}>{sub.total_classes}</td>
                                            <td style={{ padding: '12px', textAlign: 'center', color: '#3b82f6', fontWeight: 'bold' }}>{sub.present_classes}</td>
                                            <td style={{ padding: '12px', textAlign: 'center' }}>
                                                <span style={{ fontWeight: 'bold', color: isSafe ? '#10b981' : '#ef4444' }}>
                                                    {sub.percentage}%
                                                </span>
                                            </td>
                                            <td style={{ padding: '12px', textAlign: 'center' }}>
                                                <span className={`status-badge ${isSafe ? 'status-badge-success' : 'status-badge-danger'}`}>
                                                    {isSafe ? 'Safe' : 'Shortage'}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    ) : (
                        <p className="empty-state">No attendance records found yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
