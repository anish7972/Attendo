import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, History, BarChart3, User, LogOut } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import './DashboardLayout.css';

const TeacherSidebar = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { path: '/teacher', name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
        { path: '/teacher/attendance', name: 'Mark Attendance', icon: <CheckSquare size={20} /> },
        { path: '/teacher/history', name: 'View History', icon: <History size={20} /> },
        { path: '/teacher/reports', name: 'Reports', icon: <BarChart3 size={20} /> },
        { path: '/teacher/profile', name: 'My Profile', icon: <User size={20} /> }
    ];

    return (
        <aside className="sidebar" style={{ backgroundColor: '#2e7d32' }}>
            <div className="sidebar-header" style={{ borderBottomColor: '#1b5e20' }}>
                <h2 style={{ color: '#a5d6a7' }}>Attendo</h2>
                <p className="sidebar-subtitle" style={{ color: '#c8e6c9' }}>Teacher Portal</p>
            </div>
            <div style={{ padding: '16px', textAlign: 'center', borderBottom: '1px solid #1b5e20', color: '#fff' }}>
                <div
                    style={{
                        width: '52px',
                        height: '52px',
                        background: '#1b5e20',
                        borderRadius: '50%',
                        margin: '0 auto 8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        fontWeight: 'bold'
                    }}
                >
                    {user?.username?.charAt(0).toUpperCase()}
                </div>
                <p style={{ fontSize: '14px' }}>Welcome, {user?.username}</p>
            </div>
            <nav className="sidebar-nav">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/teacher'}
                        className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
                    >
                        {item.icon}
                        <span>{item.name}</span>
                    </NavLink>
                ))}
            </nav>
            <div className="sidebar-footer" style={{ borderTopColor: '#1b5e20' }}>
                <button type="button" onClick={handleLogout} className="logout-btn">
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
};

const TeacherLayout = () => (
    <div className="admin-layout">
        <TeacherSidebar />
        <main className="admin-content">
            <Outlet />
        </main>
    </div>
);

export default TeacherLayout;
