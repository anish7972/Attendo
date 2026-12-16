import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, User, LogOut } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import './DashboardLayout.css';

const StudentSidebar = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { path: '/student', name: 'Dashboard', icon: <LayoutDashboard size={20} /> },
        { path: '/student/profile', name: 'My Profile', icon: <User size={20} /> }
    ];

    return (
        <aside className="sidebar" style={{ backgroundColor: '#312e81' }}>
            <div className="sidebar-header" style={{ borderBottomColor: '#3730a3' }}>
                <h2 style={{ color: '#a5b4fc' }}>Attendo</h2>
                <p className="sidebar-subtitle" style={{ color: '#c7d2fe' }}>Student Portal</p>
            </div>
            <div style={{ padding: '20px', textAlign: 'center', borderBottom: '1px solid #3730a3', color: '#fff' }}>
                <div
                    style={{
                        width: '60px',
                        height: '60px',
                        background: '#4f46e5',
                        borderRadius: '50%',
                        margin: '0 auto 10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '24px',
                        fontWeight: 'bold'
                    }}
                >
                    {user?.username?.charAt(0).toUpperCase()}
                </div>
                <p>Welcome, {user?.username}</p>
            </div>
            <nav className="sidebar-nav">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/student'}
                        className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
                    >
                        {item.icon}
                        <span>{item.name}</span>
                    </NavLink>
                ))}
            </nav>
            <div className="sidebar-footer" style={{ borderTopColor: '#3730a3' }}>
                <button type="button" onClick={handleLogout} className="logout-btn">
                    <LogOut size={20} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
};

const StudentLayout = () => (
    <div className="admin-layout">
        <StudentSidebar />
        <main className="admin-content">
            <Outlet />
        </main>
    </div>
);

export default StudentLayout;
