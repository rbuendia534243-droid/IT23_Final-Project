import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/authcontext';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [err, setErr] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (error) {
            setErr(error.response?.data?.error || 'Invalid credentials entered.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full bg-slate-100 flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans">
            <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200 flex flex-col md:flex-row min-h-[540px]">
                
                {/* LEFT PANEL: Secure Login Form */}
                <div className="w-full md:w-1/2 p-8 sm:p-12 flex flex-col justify-between bg-white">
                    <div>
                        <div className="flex items-center space-x-3 mb-8">
                            <img 
                                src="/logo.png" 
                                alt="CyberShield Logo" 
                                className="w-10 h-10 object-contain drop-shadow"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = "https://cdn-icons-png.flaticon.com/512/1161/1161388.png";
                                }}
                            />
                            <div>
                                <h1 className="text-xl font-black text-[#7B1113] tracking-wide">
                                    CYBER<span className="text-amber-500">SHIELD</span>
                                </h1>
                                <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">Threat Monitoring System</p>
                            </div>
                        </div>

                        <h2 className="text-2xl font-black text-slate-900 mb-1">Portal Login</h2>
                        <p className="text-xs text-slate-500 mb-6">Enter your authorized school network credentials</p>

                        {err && (
                            <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg flex items-center space-x-2">
                                <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
                                <span>{err}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                                    School Email Address
                                </label>
                                <div className="flex items-center bg-slate-50 border border-slate-300 focus-within:border-[#7B1113] focus-within:bg-white rounded-lg px-3.5 py-2.5 transition">
                                    <Mail className="w-4 h-4 text-slate-400 mr-2.5" />
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="bg-transparent border-none text-slate-900 focus:outline-none text-xs w-full placeholder-slate-400 font-medium"
                                        placeholder="user@school.edu"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                                    Password
                                </label>
                                <div className="flex items-center bg-slate-50 border border-slate-300 focus-within:border-[#7B1113] focus-within:bg-white rounded-lg px-3.5 py-2.5 transition">
                                    <Lock className="w-4 h-4 text-slate-400 mr-2.5" />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        required
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="bg-transparent border-none text-slate-900 focus:outline-none text-xs w-full placeholder-slate-400 font-medium"
                                        placeholder="••••••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="text-slate-400 hover:text-[#7B1113] focus:outline-none ml-2 transition"
                                        title={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full mt-2 bg-[#7B1113] hover:bg-[#600C0E] text-white font-bold py-3 rounded-lg transition duration-200 text-xs tracking-wider uppercase shadow-md shadow-red-950/20 flex items-center justify-center space-x-2"
                            >
                                <span>{loading ? 'Authenticating...' : 'Sign In to Portal'}</span>
                                <ArrowRight className="w-4 h-4 text-amber-300" />
                            </button>
                        </form>
                    </div>

                    <div className="pt-6 border-t border-slate-100 text-[11px] text-slate-400 text-center">
                        Authorized IT Personnel Only • University of Mindanao Network SOC
                    </div>
                </div>

                {/* RIGHT PANEL: University of Mindanao Maroon Brand Panel */}
                <div className="w-full md:w-1/2 bg-gradient-to-br from-[#7B1113] via-[#660C0E] to-[#450507] p-8 sm:p-12 flex flex-col justify-center items-center text-center relative overflow-hidden text-white">
                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>

                    <div className="relative z-10 flex flex-col items-center">
                        <div className="w-36 h-36 bg-white/10 rounded-3xl p-4 backdrop-blur-sm border border-white/20 flex items-center justify-center shadow-2xl mb-6 transition duration-300 hover:scale-105">
                            <img 
                                src="/logo.png" 
                                alt="CyberShield Logo" 
                                className="w-full h-full object-contain filter drop-shadow-lg"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = "https://cdn-icons-png.flaticon.com/512/1161/1161388.png";
                                }}
                            />
                        </div>

                        <h2 className="text-3xl font-black text-white tracking-wider uppercase drop-shadow">
                            CYBERSHIELD
                        </h2>
                        <p className="text-xs text-amber-300 uppercase tracking-widest font-bold mt-1">
                            Threat Monitoring System
                        </p>

                        <div className="h-0.5 w-16 bg-amber-400 my-4 rounded-full"></div>

                        <p className="text-xs text-rose-100/90 font-medium max-w-xs leading-relaxed">
                            School Network Threat Monitoring with Alert Correlation & Incident Escalation Using Wazuh
                        </p>
                    </div>

                    <div className="absolute bottom-6 text-[10px] text-rose-200/70 font-mono tracking-wider flex items-center space-x-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                        <span>SECURED UNDER R.A. 10173 (DATA PRIVACY ACT)</span>
                    </div>
                </div>

            </div>
        </div>
    );
}