import React from 'react';

export default function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  ...props 
}) {
  const baseStyles = 'inline-flex items-center justify-center font-bold transition-all duration-200 transform hover:-translate-y-0.5 rounded-xl cursor-pointer shadow-sm hover:shadow-md';
  const variants = {
    primary: 'bg-[#063B3F] hover:bg-[#04282B] text-white',
    secondary: 'border-2 border-[#E06F47] text-[#E06F47] hover:bg-[#E06F47]/5',
    accent: 'bg-[#E06F47] hover:bg-[#c95d38] text-white',
    white: 'bg-white hover:bg-slate-50 text-[#063B3F]',
    link: 'text-slate-600 hover:text-[#063B3F] hover:border-b-2 hover:border-[#063B3F] transition-all pb-1 shadow-none hover:shadow-none translate-y-0 hover:translate-y-0 font-medium'
  };
  const sizes = {
    sm: 'px-4 py-1.5 text-xs rounded-lg',
    md: 'px-6 py-2 text-sm',
    lg: 'px-8 py-3.5 text-sm'
  };
  const combinedClasses = [
    variant !== 'link' && baseStyles,
    variants[variant],
    sizes[size],
    className
  ].filter(Boolean).join(' ');

  return (
    <button className={combinedClasses} {...props}>
      {children}
    </button>
  );
}
