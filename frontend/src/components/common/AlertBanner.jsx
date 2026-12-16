import React from 'react';
import { AlertCircle } from 'lucide-react';

const AlertBanner = ({ title, message, variant = 'danger' }) => {
    const isDanger = variant === 'danger';
    const styles = {
        background: isDanger ? '#fef2f2' : '#fffbeb',
        border: `1px solid ${isDanger ? '#f87171' : '#fcd34d'}`,
        color: isDanger ? '#b91c1c' : '#92400e',
        padding: '16px',
        borderRadius: '8px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    };

    return (
        <div style={styles} role="alert">
            <AlertCircle size={24} aria-hidden="true" />
            <div>
                {title && <strong>{title}</strong>}
                {message && <p style={{ margin: 0, fontSize: '14px' }}>{message}</p>}
            </div>
        </div>
    );
};

export default AlertBanner;
