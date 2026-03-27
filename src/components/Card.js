import React from 'react';

const Card = ({ children, className = '' }) => (
    <div className={`bg-white rounded-xl border border-gray-200/80 shadow-lg shadow-gray-200/40 p-4 sm:p-6 mb-4 ${className}`}>
        {children}
    </div>
);

export default Card;