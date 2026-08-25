import React from 'react';

// Tagalog Comment: Reusable Table container na may horizontal scroll support kapag lumagpas sa screen width
const Table = React.forwardRef(({ className, ...props }, ref) => (
  <div className="relative w-full overflow-x-auto custom-sidebar-scrollbar">
    <table
      ref={ref}
      className={`w-full text-left text-xs font-bold text-slate-600 border-collapse ${className || ''}`}
      {...props}
    />
  </div>
));
Table.displayName = "Table";

// Tagalog Comment: Table Header wrapper na nagtatakda ng border at maliliit na uppercase labels
const TableHeader = React.forwardRef(({ className, ...props }, ref) => (
  <thead 
    ref={ref} 
    className={`border-b border-slate-100 text-slate-400 uppercase text-[9px] tracking-wider ${className || ''}`} 
    {...props} 
  />
));
TableHeader.displayName = "TableHeader";

// Tagalog Comment: Table Body wrapper na may divider styles sa pagitan ng mga hanay (rows)
const TableBody = React.forwardRef(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={`divide-y divide-slate-50 ${className || ''}`}
    {...props}
  />
));
TableBody.displayName = "TableBody";

// Tagalog Comment: Table Row wrapper na may hover interaction effects
const TableRow = React.forwardRef(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={`transition-colors hover:bg-slate-50/50 ${className || ''}`}
    {...props}
  />
));
TableRow.displayName = "TableRow";

// Tagalog Comment: Table Head cell para sa header labels
const TableHead = React.forwardRef(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={`pb-3 font-semibold text-slate-400 text-left ${className || ''}`}
    {...props}
  />
));
TableHead.displayName = "TableHead";

// Tagalog Comment: Table Cell para sa data values
const TableCell = React.forwardRef(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={`py-4 align-middle text-left ${className || ''}`}
    {...props}
  />
));
TableCell.displayName = "TableCell";

export {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
};
