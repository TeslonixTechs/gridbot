import React from 'react';

const alertStyles = {
    info: 'bg-blue-100 text-blue-800 border-blue-300',
    success: 'bg-green-100 text-green-800 border-green-300',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-300',
};

export default function Alert({ text, type = 'info', show = true }) {
    if (!show) return null;

    const style = alertStyles[type] || alertStyles.info;

    return (
        <div className={`border-l-4 p-4 rounded-md shadow-sm ${style}`}>
            <p className="text-sm font-medium">{text}</p>
        </div>
    );
}
