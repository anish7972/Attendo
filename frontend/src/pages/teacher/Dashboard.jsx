import React, { useEffect, useState } from 'react';
import { BookOpen, Users, Clock } from 'lucide-react';
import { toast } from 'react-toastify';
import { getDashboardStats } from '../../services/reportService';
import StatCard from '../../components/dashboard/StatCard';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import { formatDate } from '../../utils/formatters';

const TeacherDashboard = () => {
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

    return (
        <div>
            <PageHeader title="Attendo — Teacher Dashboard" />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '30px' }}>
                <StatCard title="Assigned Classes" value={stats.assigned_classes} icon={<Users size={24} />} color="#2e7d32" />
                <StatCard title="Assigned Subjects" value={stats.assigned_subjects} icon={<BookOpen size={24} />} color="#1976d2" />
            </div>

            <div className="table-container" style={{ padding: '24px' }}>
                <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Clock size={20} color="#64748b" /> Recent Attendance Activities
                </h3>
                {stats.recent_activities && stats.recent_activities.length > 0 ? (
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Subject</th>
                                <th>Class/Section</th>
                                <th>Students Marked</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.recent_activities.map((act, idx) => (
                                <tr key={idx}>
                                    <td>{formatDate(act.attendance_date)}</td>
                                    <td><strong>{act.subject_name}</strong></td>
                                    <td>Section {act.section}</td>
                                    <td>{act.total_students_marked}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p style={{ color: '#64748b' }}>No recent attendance markings found.</p>
                )}
            </div>
        </div>
    );
};

export default TeacherDashboard;
