import React from 'react';

const Button = ({ children, onClick, className = '', type = 'button', disabled = false }) => (
    <button
        type={type}
        onClick={onClick}
        disabled={disabled}
        className={`px-5 py-2.5 rounded-lg font-semibold text-white bg-azul-500 hover:bg-azul-600 focus:outline-none focus:ring-2 focus:ring-azul-500 focus:ring-opacity-50 transition-all duration-200 shadow-sm hover:shadow-md flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed ${className}`}
    >
        {children}
    </button>
);

export default Button;