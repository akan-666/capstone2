import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import emptyValidation from '../../utils/emptyValidation';

const Input = ({ 
  label, 
  icon: Icon, 
  error, 
  errors,
  field,
  shake,
 className = '', 
  type = 'text',
  ...props 
}) => {
  // Tagalog Comment: State para sa pagpapakita o pagtatago ng password characters kung password type ito
  const [showPwd, setShowPwd] = useState(false);

  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPwd ? 'text' : 'password') : type;

  // Tagalog Comment: Dynamic classes para sa text input gamit ang helper generator ni prof kung may errors, kung wala ay default styles
  const inputClasses = (errors && field)
    ? emptyValidation({ 
        field, 
        errors, 
        shake, 
        className: `${Icon ? 'pl-10' : 'px-3.5'} ${isPassword ? 'pr-10' : ''} ${className}` 
      })
    : [
        'w-full bg-slate-50/50 border border-slate-200 rounded-xl py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F] focus:bg-white transition-all',
        Icon ? 'pl-10' : 'px-3.5',
        isPassword ? 'pr-10' : '',
        error ? 'border-red-500 focus:border-red-500' : '',
        className
      ].filter(Boolean).join(' ');

  return (
    <div className="space-y-2 w-full">
      
      {/* LABEL SPECIFICATIONS */}
      {label && (
        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
          {label}
        </label>
      )}

      {/* INPUT FIELD WITH OPTIONAL ICON CONTAINER */}
      <div className="relative">
        {Icon && (
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 pointer-events-none">
            <Icon className="w-4 h-4" />
          </span>
        )}
        <input type={resolvedType} className={inputClasses} {...props} />
        
        {/* Tagalog Comment: Dynamic eye toggle button para sa password input types */}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPwd(prev => !prev)}
            className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* ERROR MESSAGE NOTIFICATION */}
      {(error || (errors && errors[field])) && (
        <p className="text-[10px] text-red-500 font-medium">
          {error || errors[field]}
        </p>
      )}

    </div>
  );
};

export default Input;
