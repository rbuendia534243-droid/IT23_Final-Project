import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/authcontext';
import { LayoutDashboard, Radio, AlertOctagon, History, LogOut } from 'lucide-react';

export default function Navbar() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <nav className="bg-[#7B1113] border-b border-[#5B0A0C] px-6 py-2.5 flex items-center justify-between sticky top-0 z-50 shadow-md">
            {/* Left: CyberShield Logo & Title */}
            <div className="flex items-center space-x-3">
                <img 
                    src="/logo.png" 
                    alt="CyberShield" 
                    className="w-8 h-8 object-contain bg-white rounded-lg p-0.5"
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://cdn-icons-png.flaticon.com/512/1161/1161388.png";
                    }}
                />
                <div>
                    <span className="font-black text-base tracking-wider text-white">CYBER<span className="text-amber-300">SHIELD</span></span>
                    <span className="ml-2 text-[10px] bg-black/30 text-amber-200 px-2 py-0.5 rounded font-bold uppercase border border-amber-400/20">SOC Portal</span>
                </div>
            </div>

            {/* Navigation Links */}
            <div className="flex items-center space-x-6 text-xs font-bold uppercase tracking-wider">
                <Link to="/dashboard" className="flex items-center space-x-1.5 text-rose-100 hover:text-amber-300 transition">
                    <LayoutDashboard className="w-4 h-4 text-amber-300" />
                    <span>Dashboard</span>
                </Link>
                <Link to="/alerts" className="flex items-center space-x-1.5 text-rose-100 hover:text-amber-300 transition">
                    <Radio className="w-4 h-4 text-emerald-300" />
                    <span>Alert Feed</span>
                </Link>
                <Link to="/incidents" className="flex items-center space-x-1.5 text-rose-100 hover:text-amber-300 transition">
                    <AlertOctagon className="w-4 h-4 text-orange-300" />
                    <span>Incidents</span>
                </Link>
                <Link to="/audit-logs" className="flex items-center space-x-1.5 text-rose-100 hover:text-amber-300 transition">
                    <History className="w-4 h-4 text-cyan-300" />
                    <span>Audit Trail</span>
                </Link>
            </div>

            {/* User Profile & Logout */}
            <div className="flex items-center space-x-4">
                <div className="text-right">
                    <div className="text-xs font-bold text-white">{user.name}</div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider bg-black/40 text-amber-300 border border-amber-300/30">
                        {user.role}
                    </span>
                </div>
                <button 
                    onClick={handleLogout} 
                    className="p-2 bg-black/20 hover:bg-black/40 text-rose-200 hover:text-white rounded-lg transition"
                    title="Logout"
                >
                    <LogOut className="w-4 h-4" />
                </button>
            </div>
        </nav>
    );
}