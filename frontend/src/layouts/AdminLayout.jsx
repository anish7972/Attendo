import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    BookOpen,
    GraduationCap,
    Library,
    BookText,
    LogOut,
    FileText,
    CheckSquare
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import './DashboardLayout.css';

const AdminSidebar = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { path: '/admin', name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
        { path: '/admin/courses', name: 'Courses', icon: <BookOpen size={20} /> },
        { path: '/admin/classes', name: 'Classes', icon: <Library size={20} /> },
        { path: '/admin/subjects', name: 'Subjects', icon: <BookText size={20} /> },
        { path: '/admin/teachers', name: 'Teachers', icon: <GraduationCap size={20} /> },
        { path: '/admin/students', name: 'Students', icon: <Users size={20} /> },
        { path: '/admin/assignments', name: 'Assignments', icon: <CheckSquare size={20} /> },
        { path: '/admin/reports', name: 'Reports', icon: <FileText size={20} /> }
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h2>Attendo</h2>
                <p className="sidebar-subtitle">Admin Portal</p>
            </div>
            <nav className="sidebar-nav">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/admin'}
                        className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
                    >
                        {item.icon}
                        <span>{item.name}</span>
                    </NavLink>
                ))}
            </nav>
            <div className="sidebar-footer">
                <button type="button" onClick={handleLogout} className="logout-btn">
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
};

const AdminLayout = () => (
    <div className="admin-layout">
        <AdminSidebar />
        <main className="admin-content">
            <Outlet />
        </main>
    </div>
);

export default AdminLayout;
