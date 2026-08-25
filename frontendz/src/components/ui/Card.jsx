import React from 'react';

export default function Card({ 
  children, 
  className = '', 
  hoverable = false, 
  ...props 
}) {
  const cardClasses = [
    'bg-white border border-slate-100 rounded-3xl p-8 shadow-sm transition-all duration-300',
    hoverable ? 'hover:shadow-md hover:scale-[1.01]' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={cardClasses} {...props}>
      {children}
    </div>
  );
}
