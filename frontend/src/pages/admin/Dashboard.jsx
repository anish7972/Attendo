import React, { useEffect, useState } from 'react';
import { Users, GraduationCap, Library, BookOpen } from 'lucide-react';
import { toast } from 'react-toastify';
import { getDashboardStats } from '../../services/reportService';
import { getTeachers } from '../../services/adminService';
import StatCard from '../../components/dashboard/StatCard';
import PageHeader from '../../components/common/PageHeader';
import LoadingState from '../../components/common/LoadingState';
import { formatDate } from '../../utils/formatters';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        total_students: 0,
        total_teachers: 0,
        total_classes: 0,
        total_courses: 0,
        today_attendance_percentage: 0
    });
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsRes, teachersRes] = await Promise.all([
                    getDashboardStats(),
                    getTeachers()
                ]);
                if (statsRes.data.success) {
                    setStats(statsRes.data.data);
                }
                if (teachersRes.data.success) {
                    setTeachers(teachersRes.data.data);
                }
            } catch {
                toast.error('Failed to load dashboard stats');
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    if (loading) return <LoadingState message="Loading dashboard..." />;

    return (
        <div>
            <PageHeader title="Attendo — Admin Dashboard" />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '30px' }}>
                <StatCard title="Total Students" value={stats.total_students} icon={<Users size={24} />} color="#3b82f6" />
                <StatCard title="Total Teachers" value={stats.total_teachers} icon={<GraduationCap size={24} />} color="#8b5cf6" />
                <StatCard title="Total Classes" value={stats.total_classes} icon={<Library size={24} />} color="#f59e0b" />
                <StatCard title="Total Courses" value={stats.total_courses} icon={<BookOpen size={24} />} color="#10b981" />
            </div>

            <div style={{ background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
                <h3>Today&apos;s Overview</h3>
                <div style={{ marginTop: '20px' }}>
                    <p style={{ color: '#64748b', marginBottom: '8px' }}>Overall Attendance Percentage Today</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <div style={{ flex: 1, background: '#e2e8f0', height: '12px', borderRadius: '6px', overflow: 'hidden' }}>
                            <div style={{ width: `${stats.today_attendance_percentage}%`, background: '#10b981', height: '100%' }} />
                        </div>
                        <span style={{ fontWeight: 'bold', fontSize: '18px' }}>{stats.today_attendance_percentage}%</span>
                    </div>
                </div>
            </div>

            <div className="table-container" style={{ padding: '24px' }}>
                <h3 style={{ marginBottom: '16px' }}>Teacher Profiles</h3>
                {teachers.length > 0 ? (
                    <table>
                        <thead>
                            <tr>
                                <th>Emp ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>System Username</th>
                                <th>Account Created</th>
                            </tr>
                        </thead>
                        <tbody>
                            {teachers.map((teacher) => (
                                <tr key={teacher.id}>
                                    <td><strong>{teacher.employee_id}</strong></td>
                                    <td>{teacher.first_name} {teacher.last_name}</td>
                                    <td>{teacher.email || 'N/A'}</td>
                                    <td>{teacher.username}</td>
                                    <td>{formatDate(teacher.created_at)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p className="empty-state">No teacher profiles found.</p>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
