import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  ClipboardList, 
  Search, 
  Trash2, 
  Filter, 
  RefreshCw, 
  Calendar as CalendarIcon, 
  User, 
  Info 
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '../../components/ui/Table';

const AdminReportsLog = () => {
  const [logs, setLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All');

  // Load audit report logs from local storage
  const loadLogs = useCallback(() => {
    const stored = localStorage.getItem('audit_reports_log');
    if (stored) {
      try {
        setLogs(JSON.parse(stored));
      } catch (e) {
        setLogs([]);
      }
    } else {
      // Seed default logs if empty
      const defaultLogs = [
        { time: "09:30 AM - 08/03/2026", type: "System Diagnostics", desc: "Clinic operations database initialized successfully.", operator: "System" },
        { time: "10:15 AM - 08/03/2026", type: "Action Approved", desc: "Approved appointment booking for Cooper assigned to Doc. Belle Peralta", operator: "Admin" },
        { time: "11:00 AM - 08/03/2026", type: "Action Declined", desc: "Declined appointment request for Akaka due to double slot booking", operator: "Admin" },
        { time: "02:00 PM - 08/02/2026", type: "Inventory Update", desc: "Added 50 units of Amoxicillin Antibiotic Capsules to Pharmacy", operator: "Admin" }
      ];
      localStorage.setItem('audit_reports_log', JSON.stringify(defaultLogs));
      setLogs(defaultLogs);
    }
  }, []);

  useEffect(() => {
    loadLogs();
    window.addEventListener('storage', loadLogs);
    return () => {
      window.removeEventListener('storage', loadLogs);
    };
  }, [loadLogs]);

  // Handle clearing all logs
  const handleClearLogs = () => {
    if (window.confirm("Are you sure you want to clear all reports and audit logs? This action cannot be undone.")) {
      localStorage.setItem('audit_reports_log', JSON.stringify([]));
      setLogs([]);
    }
  };

  // Get unique log types for filter dropdown
  const logTypes = useMemo(() => {
    const types = new Set(logs.map(l => l.type));
    return ['All', ...Array.from(types)];
  }, [logs]);

  // Filter logs by search term and selected log type
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = 
        log.desc.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.operator && log.operator.toLowerCase().includes(searchTerm.toLowerCase())) ||
        log.type.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType = selectedType === 'All' || log.type === selectedType;

      return matchesSearch && matchesType;
    });
  }, [logs, searchTerm, selectedType]);

  // Helper for badge colors
  const getBadgeStyle = (type) => {
    const t = type.toLowerCase();
    if (t.includes('approved')) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    }
    if (t.includes('declined') || t.includes('delete') || t.includes('declined')) {
      return 'bg-red-50 text-red-600 border-red-100';
    }
    if (t.includes('inventory') || t.includes('update')) {
      return 'bg-blue-50 text-blue-600 border-blue-100';
    }
    return 'bg-slate-50 text-slate-600 border-slate-100';
  };

  return (
    <Card className="bg-white border border-slate-100 p-6 space-y-6">
      
      {/* Title & Actions Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="text-left">
          <h3 className="text-base font-black text-[#063B3F] uppercase tracking-wider flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[#E06F47]" />
            System Audit & Activity Logs
          </h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
            Trace operator activity, system updates, and approved booking status histories
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={loadLogs}
            className="rounded-xl flex items-center gap-1.5 py-2.5 hover:bg-slate-50"
            title="Refresh logs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </Button>

          {logs.length > 0 && (
            <Button
              variant="danger"
              size="sm"
              onClick={handleClearLogs}
              className="rounded-xl flex items-center gap-1.5 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 border-red-100 animate-fade-in"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Log History
            </Button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Search */}
        <div className="relative md:col-span-2">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <Search className="w-3.5 h-3.5" />
          </span>
          <input
            type="text"
            placeholder="Search activity logs by description or keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2.5 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl text-xs font-semibold focus:outline-none transition-all w-full shadow-inner"
          />
        </div>

        {/* Filter dropdown */}
        <div className="relative flex items-center">
          <span className="absolute left-3.5 text-slate-400">
            <Filter className="w-3.5 h-3.5" />
          </span>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="pl-9 pr-4 py-2.5 w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl text-xs font-bold focus:outline-none focus:border-[#063B3F] cursor-pointer"
          >
            {logTypes.map((type, idx) => (
              <option key={idx} value={type}>{type}</option>
            ))}
          </select>
        </div>

      </div>

      {/* Table view */}
      <div className="overflow-x-auto">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs font-bold uppercase tracking-wider italic">
            No audit logs match your search and filter criteria.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-b border-slate-100 text-slate-400 uppercase text-[9px] tracking-wider">
                <TableHead className="pb-3">Timestamp</TableHead>
                <TableHead className="pb-3">Activity Type</TableHead>
                <TableHead className="pb-3">Log Description</TableHead>
                <TableHead className="pb-3 text-right">Operator</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-50">
              {filteredLogs.map((log, idx) => (
                <TableRow key={idx} className="hover:bg-slate-50/50">
                  <TableCell className="py-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    <span className="flex items-center gap-1.5">
                      <CalendarIcon className="w-3.5 h-3.5 text-[#E06F47]" />
                      {log.time}
                    </span>
                  </TableCell>
                  <TableCell className="py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${getBadgeStyle(log.type)}`}>
                      {log.type}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 text-[#063B3F] font-semibold text-xs text-left max-w-lg leading-relaxed">
                    {log.desc}
                  </TableCell>
                  <TableCell className="py-4 text-right">
                    <span className="inline-flex items-center gap-1 text-[10px] font-black text-slate-500 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full">
                      <User className="w-3 h-3 text-[#E06F47]" />
                      {log.operator || 'System'}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

    </Card>
  );
};

export default AdminReportsLog;
