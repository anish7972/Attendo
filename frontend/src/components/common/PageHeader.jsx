import React from 'react';

const PageHeader = ({ title, actions = null }) => (
    <div className="page-header">
        <h1>{title}</h1>
        {actions}
    </div>
);

export default PageHeader;
