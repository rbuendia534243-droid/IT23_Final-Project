import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ShieldCheck, Search, ChevronLeft, ChevronRight, Filter } from 'lucide-react';

export default function AuditLogs() {
    const [logs, setLogs] = useState([]);
    const [search, setSearch] = useState('');
    const [actionFilter, setActionFilter] = useState('ALL');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 15;

    useEffect(() => {
        axios.get('http://localhost:5000/api/dashboard/audit-logs')
            .then(res => setLogs(res.data))
            .catch(console.error);
    }, []);

    // Filter by search text and action dropdown
    const filteredLogs = logs.filter(log => {
        const matchesSearch = 
            log.user_name.toLowerCase().includes(search.toLowerCase()) ||
            log.action.toLowerCase().includes(search.toLowerCase()) ||
            log.details.toLowerCase().includes(search.toLowerCase());
        
        const matchesAction = actionFilter === 'ALL' || log.action === actionFilter;

        return matchesSearch && matchesAction;
    });

    // Pagination calculations
    const totalPages = Math.ceil(filteredLogs.length / itemsPerPage) || 1;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentLogs = filteredLogs.slice(startIndex, startIndex + itemsPerPage);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setCurrentPage(newPage);
        }
    };

    // Color code action badges
    const getActionBadge = (action) => {
        if (action.includes('DELETED')) return 'bg-red-100 text-red-800 border-red-300';
        if (action.includes('ARCHIVED')) return 'bg-slate-200 text-slate-800 border-slate-300';
        if (action.includes('RESOLVED') || action.includes('APPROVED')) return 'bg-emerald-100 text-emerald-800 border-emerald-300';
        if (action.includes('ESCALATED')) return 'bg-amber-100 text-amber-800 border-amber-300';
        if (action.includes('CREATED')) return 'bg-blue-100 text-blue-800 border-blue-300';
        return 'bg-gray-100 text-gray-800 border-gray-300';
    };

    return (
        /* FULL WIDTH & SPACIOUS LAYOUT */
        <div className="w-full px-6 py-6 lg:px-10 lg:py-8 space-y-6 bg-slate-50 min-h-screen">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-5 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900">AUDIT TRAIL & ACTIVITY LOGS</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">
                        Immutable action history compliant with Data Privacy Act of 2012 (RA 10173)
                    </p>
                </div>
                <div className="flex items-center space-x-2 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-black px-4 py-2 rounded-xl shadow-sm">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <span>RA 10173 Retention Active</span>
                </div>
            </div>

            {/* Search and Filter Controls */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 w-full sm:w-96">
                    <Search className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                    <input
                        type="text"
                        placeholder="Search Actor, Action, or Event details..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                        className="bg-transparent border-none text-xs text-slate-800 focus:outline-none w-full font-medium"
                    />
                </div>

                <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                    <Filter className="w-4 h-4 text-slate-400 mr-1" />
                    <span className="text-xs font-bold text-slate-600">Action Filter:</span>
                    <select
                        value={actionFilter}
                        onChange={(e) => { setActionFilter(e.target.value); setCurrentPage(1); }}
                        className="bg-slate-50 border border-slate-300 text-xs font-bold text-slate-700 rounded-xl px-3 py-2.5 focus:outline-none"
                    >
                        <option value="ALL">All Actions</option>
                        <option value="USER_LOGIN">User Logins</option>
                        <option value="INCIDENT_CREATED">Incident Created</option>
                        <option value="PLAYBOOK_APPROVED_EXECUTED">Playbooks Approved</option>
                        <option value="INCIDENT_RESOLVED">Resolved Incidents</option>
                        <option value="INCIDENT_ARCHIVED">Archived Incidents</option>
                        <option value="INCIDENT_DELETED">Deleted Incidents</option>
                    </select>
                </div>
            </div>

            {/* Audit Logs Table - Full Width with Comfortable Padding */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="border-b border-slate-200 bg-slate-100 text-slate-700 text-xs font-black uppercase tracking-wider">
                            <th className="py-4 px-5">TIMESTAMP</th>
                            <th className="py-4 px-5">ACTOR</th>
                            <th className="py-4 px-5">ACTION</th>
                            <th className="py-4 px-5">DESCRIPTION / EVENT AUDIT</th>
                            <th className="py-4 px-5">IP ADDRESS</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs font-medium">
                        {currentLogs.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="py-12 text-center text-slate-400 font-bold">
                                    No audit records match your search filter.
                                </td>
                            </tr>
                        ) : (
                            currentLogs.map((log) => (
                                <tr key={log.id} className="hover:bg-slate-50 transition">
                                    <td className="py-3.5 px-5 text-slate-500 font-mono text-[11px]">
                                        {new Date(log.timestamp).toLocaleString()}
                                    </td>
                                    <td className="py-3.5 px-5 font-black text-slate-900">
                                        <span className={log.user_name.includes('Admin') ? 'text-[#8B1519]' : 'text-slate-800'}>
                                            {log.user_name}
                                        </span>
                                    </td>
                                    <td className="py-3.5 px-5">
                                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border ${getActionBadge(log.action)}`}>
                                            {log.action}
                                        </span>
                                    </td>
                                    <td className="py-3.5 px-5 text-slate-700 font-normal">
                                        {log.details}
                                    </td>
                                    <td className="py-3.5 px-5 text-slate-500 font-mono text-[11px]">
                                        {log.ip_address || '::1'}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls (Next / Prev) */}
            <div className="flex items-center justify-between bg-white px-5 py-4 rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-600 font-bold">
                    Showing <span className="text-[#8B1519]">{startIndex + 1}</span> to{' '}
                    <span className="text-[#8B1519]">{Math.min(startIndex + itemsPerPage, filteredLogs.length)}</span> of{' '}
                    <span className="text-slate-900 font-black">{filteredLogs.length}</span> total logs
                </div>

                <div className="flex items-center space-x-2">
                    <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage <= 1}
                        className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-xl text-xs font-bold text-slate-700 flex items-center space-x-1 transition"
                    >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Previous</span>
                    </button>

                    <div className="px-3 text-xs font-black text-slate-800">
                        Page {currentPage} of {totalPages}
                    </div>

                    <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage >= totalPages}
                        className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-xl text-xs font-bold text-slate-700 flex items-center space-x-1 transition"
                    >
                        <span>Next</span>
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>

        </div>
    );
}