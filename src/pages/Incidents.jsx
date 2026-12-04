import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/authcontext';
import { 
    AlertCircle, 
    ArrowUpRight, 
    CheckCircle2, 
    BookOpen, 
    RefreshCw, 
    Filter, 
    X, 
    Archive, 
    Trash2, 
    Check, 
    ShieldCheck,
    Play,
    Flame,
    Bug,
    Key,
    Moon
} from 'lucide-react';

export default function Incidents() {
    const { user } = useContext(authcontext);
    const [incidents, setIncidents] = useState([]);
    const [selected, setSelected] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const [simulating, setSimulating] = useState(false);
    
    const [searchParams, setSearchParams] = useSearchParams();
    const currentFilter = searchParams.get('status') || 'ALL';

    const loadIncidents = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/incidents');
            setIncidents(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        loadIncidents();
        const interval = setInterval(loadIncidents, 3000);
        return () => clearInterval(interval);
    }, []);

    const handleManualRefresh = async () => {
        setRefreshing(true);
        await loadIncidents();
        setTimeout(() => setRefreshing(false), 500);
    };

    const updateStatus = async (id, status) => {
        try {
            await axios.patch(`http://localhost:5000/api/incidents/${id}/status`, { status });
            await loadIncidents();
        } catch (err) {
            alert(err.response?.data?.error || 'Action failed');
        }
    };

    // 1-CLICK INSTANT ATTACK SIMULATORS (Zero Terminal Needed!)
    const triggerAttack = async (type) => {
        setSimulating(true);
        try {
            if (type === 'BRUTE_FORCE') {
                for (let i = 0; i < 3; i++) {
                    await axios.post('http://localhost:5000/api/alerts/webhook', {
                        id: `bf-${Date.now()}-${i}`,
                        rule: { id: 5712, level: 10, description: 'sshd: Multiple authentication failures (Brute Force detected)' },
                        agent: { id: '001', name: 'srv-registrar-db' },
                        data: { srcip: '192.168.10.45' }
                    });
                }
            } else if (type === 'MALWARE') {
                await axios.post('http://localhost:5000/api/alerts/webhook', {
                    id: `mal-${Date.now()}`,
                    rule: { id: 87105, level: 12, description: 'Wazuh Rootcheck/ClamAV: Trojan/Webshell malware detected in /var/www/portal/uploads/shell.php' },
                    agent: { id: '002', name: 'srv-portal-auth' },
                    data: { srcip: '192.168.10.99' }
                });
            } else if (type === 'PRIVILEGE') {
                await axios.post('http://localhost:5000/api/alerts/webhook', {
                    id: `priv-${Date.now()}`,
                    rule: { id: 5402, level: 12, description: 'Successful sudo to root executed by student account' },
                    agent: { id: '003', name: 'lab-pc-compsi-14' },
                    data: { srcip: '10.0.5.88' }
                });
            } else if (type === 'OFF_HOURS') {
                await axios.post('http://localhost:5000/api/alerts/webhook', {
                    id: `off-${Date.now()}`,
                    rule: { id: 5501, level: 8, description: 'Login attempt during unusual school off-hours (2:45 AM)' },
                    agent: { id: '004', name: 'srv-finance-records' },
                    data: { srcip: '172.16.0.12' }
                });
            }
            await loadIncidents();
        } catch (e) {
            console.error('Simulation error:', e);
        } finally {
            setSimulating(false);
        }
    };

    const handleApprovePlaybook = async (id) => {
        try {
            const res = await axios.post(`http://localhost:5000/api/incidents/${id}/approve-playbook`);
            alert(res.data.message);
            setSelected(null);
            await loadIncidents();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to approve playbook');
        }
    };

    const handleArchive = async (id) => {
        if (!window.confirm(`Archive Incident #${id}?`)) return;
        try {
            await axios.patch(`http://localhost:5000/api/incidents/${id}/archive`);
            await loadIncidents();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to archive');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm(`PERMANENT: Delete Incident #${id} under RA 10173?`)) return;
        try {
            await axios.delete(`http://localhost:5000/api/incidents/${id}`);
            await loadIncidents();
        } catch (err) {
            alert(err.response?.data?.error || 'Delete failed');
        }
    };

    const filteredIncidents = incidents.filter(inc => {
        if (currentFilter === 'ALL') return inc.status !== 'ARCHIVED';
        if (currentFilter === 'OPEN') return inc.status === 'OPEN' || inc.status === 'ACKNOWLEDGED';
        return inc.status === currentFilter;
    });

    const counts = {
        all: incidents.filter(i => i.status !== 'ARCHIVED').length,
        open: incidents.filter(i => i.status === 'OPEN' || i.status === 'ACKNOWLEDGED').length,
        escalated: incidents.filter(i => i.status === 'ESCALATED').length,
        resolved: incidents.filter(i => i.status === 'RESOLVED').length,
        archived: incidents.filter(i => i.status === 'ARCHIVED').length
    };

    const isViewer = user?.role === 'Viewer';
    const isAdmin = user?.role === 'Admin';

    return (
        <div className="w-full px-6 py-6 lg:px-10 lg:py-8 space-y-6 bg-slate-50 min-h-screen">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-5 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900">CORRELATED SECURITY INCIDENTS</h1>
                    <p className="text-sm text-slate-500 font-medium">Multi-alert correlation grouped by affected school server & attack pattern</p>
                </div>
                <div className="flex items-center space-x-3">
                    <span className="flex items-center space-x-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg font-bold">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span>Correlation Engine: Live</span>
                    </span>
                    <button
                        onClick={handleManualRefresh}
                        className="flex items-center space-x-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-lg transition shadow-sm"
                    >
                        <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#8B1519]' : ''}`} />
                        <span>Refresh</span>
                    </button>
                </div>
            </div>

            {/* 1-CLICK ATTACK SIMULATION BUTTONS BAR (Simple for Oral Defense!) */}
            {!isViewer && (
                <div className="bg-white border border-slate-300 p-4 rounded-2xl shadow-sm space-y-2.5">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-slate-700 tracking-wider flex items-center space-x-1.5">
                            <Play className="w-4 h-4 text-[#8B1519]" />
                            <span>Defense Demonstration Controls (1-Click Test Attacks):</span>
                        </span>
                        <span className="text-[11px] font-bold text-slate-400">Click a button to fire an attack instantly</span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <button
                            onClick={() => triggerAttack('BRUTE_FORCE')}
                            disabled={simulating}
                            className="bg-red-50 hover:bg-red-100 border border-red-300 text-red-800 text-xs font-black py-2.5 px-3 rounded-xl transition flex items-center justify-center space-x-2 shadow-sm"
                        >
                            <Flame className="w-4 h-4 text-red-600" />
                            <span>1. Test Brute Force</span>
                        </button>

                        <button
                            onClick={() => triggerAttack('MALWARE')}
                            disabled={simulating}
                            className="bg-purple-50 hover:bg-purple-100 border border-purple-300 text-purple-800 text-xs font-black py-2.5 px-3 rounded-xl transition flex items-center justify-center space-x-2 shadow-sm"
                        >
                            <Bug className="w-4 h-4 text-purple-600" />
                            <span>2. Test Malware Upload</span>
                        </button>

                        <button
                            onClick={() => triggerAttack('PRIVILEGE')}
                            disabled={simulating}
                            className="bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 text-xs font-black py-2.5 px-3 rounded-xl transition flex items-center justify-center space-x-2 shadow-sm"
                        >
                            <Key className="w-4 h-4 text-amber-600" />
                            <span>3. Test Sudo Abuse</span>
                        </button>

                        <button
                            onClick={() => triggerAttack('OFF_HOURS')}
                            disabled={simulating}
                            className="bg-blue-50 hover:bg-blue-100 border border-blue-300 text-blue-800 text-xs font-black py-2.5 px-3 rounded-xl transition flex items-center justify-center space-x-2 shadow-sm"
                        >
                            <Moon className="w-4 h-4 text-blue-600" />
                            <span>4. Test Off-Hours Login</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Filter Tabs Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center space-x-2">
                    <Filter className="w-4 h-4 text-slate-400 mr-1 ml-2" />
                    
                    <button
                        onClick={() => setSearchParams({ status: 'ALL' })}
                        className={`px-3.5 py-2 rounded-xl text-xs font-black transition flex items-center space-x-1.5 ${
                            currentFilter === 'ALL' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-100'
                        }`}
                    >
                        <span>Active</span>
                        <span className="text-[10px] bg-slate-700 text-white px-2 py-0.5 rounded-full">{counts.all}</span>
                    </button>

                    <button
                        onClick={() => setSearchParams({ status: 'OPEN' })}
                        className={`px-3.5 py-2 rounded-xl text-xs font-black transition flex items-center space-x-1.5 ${
                            currentFilter === 'OPEN' ? 'bg-[#8B1519] text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                        }`}
                    >
                        <span>Open</span>
                        <span className="text-[10px] bg-rose-950 text-rose-200 px-2 py-0.5 rounded-full">{counts.open}</span>
                    </button>

                    <button
                        onClick={() => setSearchParams({ status: 'ESCALATED' })}
                        className={`px-3.5 py-2 rounded-xl text-xs font-black transition flex items-center space-x-1.5 ${
                            currentFilter === 'ESCALATED' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                        }`}
                    >
                        <span>Escalated Tier-2</span>
                        <span className="text-[10px] bg-amber-900 text-amber-200 px-2 py-0.5 rounded-full">{counts.escalated}</span>
                    </button>

                    <button
                        onClick={() => setSearchParams({ status: 'RESOLVED' })}
                        className={`px-3.5 py-2 rounded-xl text-xs font-black transition flex items-center space-x-1.5 ${
                            currentFilter === 'RESOLVED' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                        }`}
                    >
                        <span>Resolved</span>
                        <span className="text-[10px] bg-emerald-950 text-emerald-200 px-2 py-0.5 rounded-full">{counts.resolved}</span>
                    </button>

                    <button
                        onClick={() => setSearchParams({ status: 'ARCHIVED' })}
                        className={`px-3.5 py-2 rounded-xl text-xs font-black transition flex items-center space-x-1.5 ${
                            currentFilter === 'ARCHIVED' ? 'bg-slate-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                        }`}
                    >
                        <Archive className="w-3.5 h-3.5" />
                        <span>Archived</span>
                        <span className="text-[10px] bg-slate-900 text-slate-200 px-2 py-0.5 rounded-full">{counts.archived}</span>
                    </button>
                </div>

                {currentFilter !== 'ALL' && (
                    <button
                        onClick={() => setSearchParams({ status: 'ALL' })}
                        className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 transition"
                    >
                        <span>Clear Filter</span>
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* Incidents List */}
            <div className="grid grid-cols-1 gap-5">
                {filteredIncidents.length === 0 ? (
                    <div className="bg-white border border-slate-200 p-16 rounded-2xl text-center space-y-2">
                        <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
                        <div className="text-base font-bold text-slate-800">
                            No {currentFilter.toLowerCase()} incidents found
                        </div>
                    </div>
                ) : (
                    filteredIncidents.map((inc) => (
                        <div 
                            key={inc.id} 
                            className={`bg-white border rounded-2xl p-6 shadow-sm transition hover:shadow-md ${
                                inc.severity === 'Critical' ? 'border-l-8 border-l-red-600 border-slate-200' :
                                inc.severity === 'High' ? 'border-l-8 border-l-orange-500 border-slate-200' :
                                'border-l-8 border-l-amber-400 border-slate-200'
                            }`}
                        >
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                <div className="space-y-1">
                                    <div className="flex items-center space-x-2.5">
                                        <span className={`text-[11px] px-3 py-1 rounded font-black uppercase tracking-wider ${
                                            inc.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                                            inc.severity === 'High' ? 'bg-orange-100 text-orange-800' : 'bg-amber-100 text-amber-800'
                                        }`}>
                                            {inc.severity}
                                        </span>
                                        
                                        <span className="text-xs bg-slate-100 text-slate-800 px-3 py-1 rounded font-mono font-black border border-slate-200">
                                            {inc.alert_count} Alerts Correlated
                                        </span>
                                        
                                        <span className="text-xs text-slate-500">
                                            Status: <strong className={`font-black uppercase ${
                                                inc.status === 'ESCALATED' ? 'text-amber-600' :
                                                inc.status === 'RESOLVED' ? 'text-emerald-600' :
                                                inc.status === 'ARCHIVED' ? 'text-slate-500' : 'text-slate-900'
                                            }`}>{inc.status}</strong>
                                        </span>

                                        {inc.playbook_approved_by && (
                                            <span className="text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-300 px-2.5 py-0.5 rounded-full font-bold flex items-center space-x-1">
                                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                                <span>Playbook Executed by {inc.playbook_approved_by}</span>
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="text-lg font-black text-slate-900 pt-1">{inc.title}</h3>
                                    <p className="text-xs text-slate-500">
                                        Target Asset: <span className="text-[#8B1519] font-mono font-black text-sm">{inc.affected_asset}</span> | Source IP: <span className="font-mono text-slate-700 font-bold">{inc.source_ip || 'Internal Host'}</span>
                                    </p>
                                </div>

                                {/* Operational Action Buttons */}
                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        onClick={() => setSelected(inc)}
                                        className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs px-3.5 py-2.5 rounded-xl font-black transition flex items-center space-x-1.5"
                                    >
                                        <BookOpen className="w-4 h-4 text-[#8B1519]" />
                                        <span>Response Playbook</span>
                                    </button>
                                    
                                    {!isViewer && inc.status === 'OPEN' && (
                                        <button
                                            onClick={() => updateStatus(inc.id, 'ACKNOWLEDGED')}
                                            className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3.5 py-2.5 rounded-xl font-black transition"
                                        >
                                            Acknowledge
                                        </button>
                                    )}

                                    {!isViewer && inc.status !== 'RESOLVED' && inc.status !== 'ESCALATED' && inc.status !== 'ARCHIVED' && (
                                        <button
                                            onClick={() => updateStatus(inc.id, 'ESCALATED')}
                                            className="bg-amber-600 hover:bg-amber-700 text-white text-xs px-3.5 py-2.5 rounded-xl font-black flex items-center space-x-1 transition"
                                        >
                                            <ArrowUpRight className="w-4 h-4" />
                                            <span>Escalate</span>
                                        </button>
                                    )}

                                    {!isViewer && inc.status !== 'RESOLVED' && inc.status !== 'ARCHIVED' && (
                                        <button
                                            onClick={() => updateStatus(inc.id, 'RESOLVED')}
                                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-3.5 py-2.5 rounded-xl font-black flex items-center space-x-1 transition"
                                        >
                                            <CheckCircle2 className="w-4 h-4" />
                                            <span>Resolve</span>
                                        </button>
                                    )}

                                    {!isViewer && inc.status !== 'ARCHIVED' && (
                                        <button
                                            onClick={() => handleArchive(inc.id)}
                                            className="bg-slate-100 hover:bg-slate-200 text-slate-600 p-2.5 rounded-xl transition"
                                            title="Archive this Incident"
                                        >
                                            <Archive className="w-4 h-4" />
                                        </button>
                                    )}

                                    {isAdmin && (
                                        <button
                                            onClick={() => handleDelete(inc.id)}
                                            className="bg-rose-50 hover:bg-rose-100 text-rose-700 p-2.5 rounded-xl transition border border-rose-200"
                                            title="Purge Incident (Admin Only)"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Playbook Modal */}
            {selected && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white border border-slate-200 max-w-xl w-full rounded-2xl p-7 space-y-5 shadow-2xl">
                        <div className="flex items-center space-x-3 text-[#8B1519]">
                            <AlertCircle className="w-7 h-7" />
                            <h3 className="font-black text-xl text-slate-900">Recommended Response Playbook</h3>
                        </div>

                        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                            <h4 className="text-xs uppercase text-slate-500 font-black mb-2">SOC PROTOCOL FOR {selected.incident_type}:</h4>
                            <pre className="text-xs font-sans text-slate-800 whitespace-pre-wrap leading-relaxed font-semibold">
                                {selected.recommended_action}
                            </pre>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                            <span className="text-[11px] text-slate-400 font-bold uppercase">
                                Action Authorized by: {user.name} ({user.role})
                            </span>

                            <div className="flex items-center space-x-3">
                                <button
                                    onClick={() => setSelected(null)}
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition"
                                >
                                    Cancel
                                </button>

                                {!isViewer && (
                                    <button
                                        onClick={() => handleApprovePlaybook(selected.id)}
                                        className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-md transition flex items-center space-x-1.5"
                                    >
                                        <Check className="w-4 h-4" />
                                        <span>Approve & Execute</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
