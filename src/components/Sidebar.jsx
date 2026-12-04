import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/authcontext';
import { 
    LayoutDashboard, 
    Radio, 
    AlertOctagon, 
    History, 
    LogOut, 
    Database, 
    Server,
    Shield
} from 'lucide-react';

export default function Sidebar() {
    const { user, logout } = useContext(authcontext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    const navLinkClass = ({ isActive }) =>
        `flex items-center space-x-3 px-3.5 py-3 rounded-lg text-sm font-bold transition-all duration-150 ${
            isActive
                ? 'bg-[#8B1519] text-white shadow-md'
                : 'text-slate-700 hover:bg-slate-200/70 hover:text-slate-900'
        }`;

    const isAnalyst = user.role === 'Security Analyst';

    return (
        /* FIXED HEIGHT & STICKY: Pin logout to bottom without scrolling */
        <aside className="w-64 bg-[#F8FAFC] border-r border-slate-200 h-screen sticky top-0 flex flex-col justify-between shrink-0 select-none shadow-sm z-40">
            
            {/* Top Brand & Menu Items */}
            <div className="overflow-y-auto flex-1">
                <div className="p-5 border-b border-slate-200 flex items-center space-x-3 bg-white">
                    <img 
                        src="/logo.png" 
                        alt="CyberShield" 
                        className="w-10 h-10 object-contain drop-shadow"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://cdn-icons-png.flaticon.com/512/1161/1161388.png";
                        }}
                    />
                    <div>
                        <div className="font-black text-base tracking-wide text-slate-900 leading-tight">
                            CYBER<span className="text-[#8B1519]">SHIELD</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                            UM Network SOC
                        </div>
                    </div>
                </div>

                <div className="p-3 space-y-6">
                    {/* Core Operations */}
                    <div>
                        <div className="text-[11px] font-black text-slate-400 uppercase tracking-wider px-3 mb-2">
                            Core Operations
                        </div>
                        <div className="space-y-1">
                            <NavLink to="/dashboard" className={navLinkClass}>
                                <LayoutDashboard className="w-5 h-5 shrink-0" />
                                <span>Dashboard</span>
                            </NavLink>

                            {/* ALERT FEED: ONLY visible to Security Analyst */}
                            {isAnalyst && (
                                <NavLink to="/alerts" className={navLinkClass}>
                                    <Radio className="w-5 h-5 shrink-0" />
                                    <div className="flex-1 flex items-center justify-between">
                                        <span>Alert Feed</span>
                                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                    </div>
                                </NavLink>
                            )}

                            <NavLink to="/incidents" className={navLinkClass}>
                                <AlertOctagon className="w-5 h-5 shrink-0" />
                                <span>Incidents</span>
                            </NavLink>
                        </div>
                    </div>

                    {/* Records & Governance */}
                    <div>
                        <div className="text-[11px] font-black text-slate-400 uppercase tracking-wider px-3 mb-2">
                            Governance
                        </div>
                        <div className="space-y-1">
                            {user.role !== 'Viewer' && (
                                <NavLink to="/audit-logs" className={navLinkClass}>
                                    <History className="w-5 h-5 shrink-0" />
                                    <span>Audit Trail (RA 10173)</span>
                                </NavLink>
                            )}
                        </div>
                    </div>

                    {/* Monitored Subnets */}
                    <div>
                        <div className="text-[11px] font-black text-slate-400 uppercase tracking-wider px-3 mb-2">
                            Monitored Subnets
                        </div>
                        <div className="space-y-1.5 px-3 py-2.5 bg-white rounded-lg border border-slate-200 text-xs text-slate-700">
                            <div className="flex items-center space-x-2 py-0.5 font-semibold">
                                <Database className="w-4 h-4 text-[#8B1519]" />
                                <span>Registrar Server</span>
                            </div>
                            <div className="flex items-center space-x-2 py-0.5 font-semibold">
                                <Server className="w-4 h-4 text-blue-600" />
                                <span>Student Portal Auth</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* FIXED BOTTOM: User Profile & Immediate Logout */}
            <div className="p-3 border-t border-slate-200 bg-white">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 mb-2 flex items-center justify-between">
                    <div>
                        <div className="text-sm font-bold text-slate-900 leading-tight">{user.name}</div>
                        <span className="text-[11px] font-black text-[#8B1519] uppercase tracking-wider">
                            {user.role}
                        </span>
                    </div>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" title="Online Active"></span>
                </div>

                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center space-x-2 py-2.5 text-xs font-black uppercase tracking-wider text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg transition"
                >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                </button>
            </div>

        </aside>
    );
}
