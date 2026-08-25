// Tagalog Comment: Utility function mula kay prof para sa pag-validate at dynamic styling ng input forms
const emptyValidation = ({ field, errors = {}, shake = false, className = "" }) => {
    // English Comment: Return styling class template string with error states and shake effect classes
    return `
        border p-3 rounded-xl w-full focus:outline-none transition duration-75 text-xs font-semibold bg-slate-50/50 focus:bg-white
        ${errors[field] ? "border-red-500 focus:border-red-500" : "border-slate-200 focus:border-[#063B3F]"}
        ${shake && errors[field] ? "animate-shake border-red-500" : ""}
        ${className}
    `.replace(/\s+/g, ' ').trim();
};

export default emptyValidation;
