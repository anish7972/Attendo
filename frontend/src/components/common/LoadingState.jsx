import React from 'react';

const LoadingState = ({ message = 'Loading...' }) => (
    <div className="loading-state" role="status">
        {message}
    </div>
);

export default LoadingState;
