import React from 'react';
import { ChevronDown } from 'lucide-react';
import emptyValidation from '../../utils/emptyValidation';

const Select = ({ 
  label, 
  options = [], 
  errors,
  field,
  shake,
  className = '', 
  ...props 
}) => {
  // Tagalog Comment: Dynamic classes para sa select dropdown gamit ang helper generator ni prof kung may errors, kung wala ay default styles
  const selectClasses = (errors && field)
    ? emptyValidation({ field, errors, shake, className: `appearance-none pr-10 cursor-pointer ${className}` })
    : [
        'w-full bg-slate-50/50 border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F] focus:bg-white transition-all appearance-none cursor-pointer',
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

      {/* DROPDOWN FRAME WITH DYNAMIC OPTIONS MAPPING */}
      <div className="relative">
        <select className={selectClasses} {...props}>
          {options.map((opt, idx) => (
            <option key={idx} value={typeof opt === 'object' ? opt.value : opt}>
              {typeof opt === 'object' ? opt.label : opt}
            </option>
          ))}
        </select>
        <span className="absolute inset-y-0 right-0 flex items-center pr-3.5 pointer-events-none text-slate-400">
          <ChevronDown className="w-4 h-4" />
        </span>
      </div>

      {/* ERROR MESSAGE NOTIFICATION */}
      {(errors && errors[field]) && (
        <p className="text-[10px] text-red-500 font-medium">
          {errors[field]}
        </p>
      )}

    </div>
  );
};

export default Select;
