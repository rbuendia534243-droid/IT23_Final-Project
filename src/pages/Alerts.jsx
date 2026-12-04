import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/authcontext';
import { RefreshCw, Search, ChevronLeft, ChevronRight, ShieldAlert } from 'lucide-react';

export default function Alerts() {
    const { user } = useContext(authcontext);
    const [alerts, setAlerts] = useState([]);
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
    const [search, setSearch] = useState('');
    const [level, setLevel] = useState('ALL');
    const [syncing, setSyncing] = useState(false);

    // SECURITY CHECK: If Admin or Dean accidentally navigates here
    if (user?.role !== 'Security Analyst') {
        return (
            <div className="p-16 text-center space-y-3 bg-slate-50 min-h-screen">
                <ShieldAlert className="w-16 h-16 text-red-600 mx-auto" />
                <h2 className="text-2xl font-black text-slate-800">Access Restricted</h2>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                    The Raw Alert Feed is reserved exclusively for the <strong>Security Analyst</strong>. Administrators manage escalated incidents and institutional governance.
                </p>
            </div>
        );
    }

    const loadAlerts = async (page = 1) => {
        try {
            const res = await axios.get(`http://localhost:5000/api/alerts?page=${page}&limit=15&search=${search}&level=${level}`);
            setAlerts(res.data.alerts);
            setPagination(res.data.pagination);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        loadAlerts(1);
    }, [search, level]);

    const triggerManualSync = async () => {
        setSyncing(true);
        try {
            await axios.post('http://localhost:5000/api/alerts/sync');
            await loadAlerts(pagination.page);
        } finally {
            setSyncing(false);
        }
    };

    const getLevelBadge = (lvl) => {
        if (lvl >= 12) return 'bg-red-100 text-red-800 border-red-300';
        if (lvl >= 8) return 'bg-orange-100 text-orange-800 border-orange-300';
        if (lvl >= 5) return 'bg-amber-100 text-amber-800 border-amber-300';
        return 'bg-gray-100 text-gray-700 border-gray-300';
    };

    return (
        <div className="w-full px-6 py-6 lg:px-10 lg:py-8 space-y-6 bg-slate-50 min-h-screen">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-5 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900">WAZUH REAL-TIME ALERT FEED</h1>
                    <p className="text-sm text-slate-500 font-medium">Telemetry stream captured directly from monitored school hosts</p>
                </div>
                <button
                    onClick={triggerManualSync}
                    disabled={syncing}
                    className="flex items-center space-x-2 bg-[#8B1519] hover:bg-[#600C0E] text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-sm transition"
                >
                    <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                    <span>{syncing ? 'Querying Wazuh...' : 'Simulate / Sync Feed'}</span>
                </button>
            </div>

            {/* Filter and Search Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 w-full sm:w-80">
                    <Search className="w-4 h-4 text-slate-400 mr-2" />
                    <input
                        type="text"
                        placeholder="Search IP, Asset, Description..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="bg-transparent border-none text-xs text-slate-800 focus:outline-none w-full"
                    />
                </div>

                <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                    <span className="text-xs font-bold text-slate-500">Rule Level:</span>
                    <select
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                        className="bg-slate-50 border border-slate-300 text-xs font-bold text-slate-700 rounded-lg px-3 py-2 focus:outline-none"
                    >
                        <option value="ALL">All Levels (0 - 15)</option>
                        <option value="5">Lvl 5+ (Medium & Above)</option>
                        <option value="8">Lvl 8+ (High & Above)</option>
                        <option value="12">Lvl 12+ (Critical Only)</option>
                    </select>
                </div>
            </div>

            {/* Alert Feed Table */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr className="border-b border-slate-200 bg-slate-100 text-slate-700 text-xs font-black uppercase tracking-wider">
                            <th className="py-3.5 px-4">LEVEL</th>
                            <th className="py-3.5 px-4">RULE ID</th>
                            <th className="py-3.5 px-4">DESCRIPTION</th>
                            <th className="py-3.5 px-4">AFFECTED ASSET</th>
                            <th className="py-3.5 px-4">SOURCE IP</th>
                            <th className="py-3.5 px-4">TIMESTAMP</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                        {alerts.map((alert) => (
                            <tr key={alert.id} className="hover:bg-slate-50 transition">
                                <td className="py-3.5 px-4">
                                    <span className={`px-2.5 py-1 rounded text-[11px] border font-black ${getLevelBadge(alert.rule_level)}`}>
                                        Lvl {alert.rule_level}
                                    </span>
                                </td>
                                <td className="py-3.5 px-4 font-mono font-bold text-slate-600">{alert.rule_id}</td>
                                <td className="py-3.5 px-4 text-slate-800 font-semibold">{alert.rule_description}</td>
                                <td className="py-3.5 px-4">
                                    <span className="font-mono text-[#8B1519] font-black">{alert.agent_name}</span>
                                </td>
                                <td className="py-3.5 px-4 font-mono text-slate-600">{alert.src_ip || 'Internal'}</td>
                                <td className="py-3.5 px-4 text-slate-500 font-mono">
                                    {new Date(alert.timestamp).toLocaleTimeString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls: Prev / Next */}
            <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-slate-200">
                <div className="text-xs text-slate-600 font-bold">
                    Showing Page <span className="text-[#8B1519]">{pagination.page}</span> of {pagination.totalPages} ({pagination.total} total alerts)
                </div>
                <div className="flex items-center space-x-2">
                    <button
                        onClick={() => loadAlerts(pagination.page - 1)}
                        disabled={pagination.page <= 1}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-lg text-xs font-bold text-slate-700 flex items-center space-x-1"
                    >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Previous</span>
                    </button>
                    <button
                        onClick={() => loadAlerts(pagination.page + 1)}
                        disabled={pagination.page >= pagination.totalPages}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-lg text-xs font-bold text-slate-700 flex items-center space-x-1"
                    >
                        <span>Next</span>
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
