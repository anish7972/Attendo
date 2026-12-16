import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => (
    <div style={{ padding: '48px 20px', textAlign: 'center' }}>
        <h2>404 - Not Found</h2>
        <p style={{ margin: '12px 0 20px', color: '#64748b' }}>
            The page you requested does not exist.
        </p>
        <Link to="/login" style={{ color: '#4f46e5', fontWeight: 600 }}>
            Return to Login
        </Link>
    </div>
);

export default NotFound;
