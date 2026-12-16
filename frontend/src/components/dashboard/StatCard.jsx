import React from 'react';

const StatCard = ({ title, value, icon, color }) => (
    <div
        style={{
            background: 'white',
            padding: '20px',
            borderRadius: '8px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderLeft: `4px solid ${color}`
        }}
    >
        <div>
            <h4 style={{ color: '#64748b', fontSize: '14px', marginBottom: '8px' }}>{title}</h4>
            <h2 style={{ fontSize: '28px', color: '#0f172a' }}>{value}</h2>
        </div>
        <div style={{ color, background: `${color}20`, padding: '12px', borderRadius: '50%' }}>
            {icon}
        </div>
    </div>
);

export default StatCard;
