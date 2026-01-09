import React from 'react';

const variantStyles = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    success: 'bg-green-600 hover:bg-green-700 text-white',
    error: 'bg-red-600 hover:bg-red-700 text-white',
};

export default function Button({ children, variant = 'primary', onClick, className = '', ...props }) {
    const baseStyles = 'flex px-4 py-2 rounded-lg transition-all duration-200 shadow-md';
    const variantClass = variantStyles[variant] || variantStyles.primary;

    return (
        <button
            onClick={onClick}
            className={`${baseStyles} ${variantClass} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}
