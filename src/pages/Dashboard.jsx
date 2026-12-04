import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
    ShieldAlert, 
    AlertTriangle, 
    CheckCircle, 
    Flame, 
    Server, 
    ShieldCheck, 
    Database, 
    Laptop, 
    School, 
    ArrowRight, 
    AlertOctagon, 
    FileText, 
    Crosshair, 
    Shield, 
    Lightbulb, 
    X,
    ExternalLink,
    Lock
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#10B981', '#F59E0B', '#F97316', '#8B1519'];

export default function Dashboard() {
    const [data, setData] = useState(null);
    const [incidents, setIncidents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedAssetDossier, setSelectedAssetDossier] = useState(null);
    const [activeObjectiveTab, setActiveObjectiveTab] = useState(1);
    const navigate = useNavigate();

    const fetchMetrics = async () => {
        try {
            const [metricsRes, incRes] = await Promise.all([
                axios.get('http://localhost:5000/api/dashboard/metrics'),
                axios.get('http://localhost:5000/api/incidents')
            ]);
            setData(metricsRes.data);
            setIncidents(incRes.data);
        } catch (err) {
            console.error('Metrics fetch error:', err);
            if (err.response?.status === 401 || err.response?.status === 403) {
                localStorage.removeItem('cs_token');
                localStorage.removeItem('cs_user');
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMetrics();
        const interval = setInterval(fetchMetrics, 3000);
        return () => clearInterval(interval);
    }, []);

    if (loading || !data) {
        return <div className="p-16 text-center text-slate-500 font-bold text-lg">Loading security telemetry...</div>;
    }

    // Complete Real-World Cyberattack Dossier mapped to the 4 Objectives
    const assetDossiers = {
        'srv-registrar-db': {
            name: 'srv-registrar-db',
            label: 'Student Records & Enrollment Database',
            tier: 'Tier 1 (Highest Mission-Critical)',
            attackType: 'Automated Distributed SSH & MySQL Brute-Force Attack',
            obj1: {
                title: 'Objective 1: Document and Analyze Selected Real-World Cyberattack',
                summary: 'Repeated high-frequency dictionary attacks detected against SSH daemon port 22 and MySQL port 3306 on the University Registrar host.',
                timeline: 'Detected during midterm enrollment cycle; sustained 40+ failed attempts/min.',
                threatActor: 'External Threat Actor (IP: 192.168.10.45 via unauthorized campus relay).',
                wazuhRules: 'Rule 5710 (Invalid User SSH), Rule 5712 (Multiple Authentication Failures - Level 10).'
            },
            obj2: {
                title: 'Objective 2: Identify Attack Methods, Vulnerabilities, and Impact',
                method: 'MITRE ATT&CK T1110.001 (Password Guessing) and T1190 (Exploit Public-Facing Application).',
                vulnerability: 'Exposed remote administrative listening ports without rate limiting or multi-factor authentication (MFA).',
                impact: 'Critical risk of student Personal Identifiable Information (PII) exfiltration, violating RA 10173 Section 20 with potential regulatory penalties and grade forgery.'
            },
            obj3: {
                title: 'Objective 3: Present Incident Response and Mitigation Actions Taken',
                responseActions: [
                    'Firewall rule pushed: Dropped all ingress TCP packets from 192.168.10.45 at edge switch.',
                    'Terminated active listening sessions on srv-registrar-db and enforced local pam_faillock lockout (3 attempts = 15-min lock).',
                    'Executed CyberShield Response Playbook: Approved by SOC Analyst and permanently logged in activity_logs.'
                ]
            },
            obj4: {
                title: 'Objective 4: Derive Lessons Learned and Security Recommendations',
                recommendations: [
                    'Enforce Strict Network Segmentation: Completely remove SSH/MySQL management access from general student subnets.',
                    'Mandate Hardware MFA & Public-Key Authentication: Disable password-based root login permanently.',
                    'Continuous RA 10173 Audit Logging: Maintain automated SIEM alerts for any query dumping student tables.'
                ]
            }
        },
        'srv-finance-records': {
            name: 'srv-finance-records',
            label: 'Cashier & Tuition Accounting Database',
            tier: 'Tier 1 (Highest Mission-Critical)',
            attackType: 'Financial Portal Credential Stuffing & Off-Hours Ledger Extraction',
            obj1: {
                title: 'Objective 1: Document and Analyze Selected Real-World Cyberattack',
                summary: 'Anomalous off-hours administrative authentication attempts followed by high-volume ledger queries on the campus cashier server.',
                timeline: 'Executed at 2:45 AM during non-operational university hours.',
                threatActor: 'Compromised Finance Staff Credentials originating from IP: 172.16.0.12.',
                wazuhRules: 'Rule 5501 (Login during unusual off-hours - Level 8), Rule 5710 (Auth Failure).'
            },
            obj2: {
                title: 'Objective 2: Identify Attack Methods, Vulnerabilities, and Impact',
                method: 'MITRE ATT&CK T1078 (Valid Accounts - Off Hours) and T1005 (Data from Local System).',
                vulnerability: 'Absence of temporal login restrictions and lack of egress data monitoring on tuition accounts.',
                impact: 'Potential leakage of student tuition payments, cashier ledger tampering, and financial fraud liability.'
            },
            obj3: {
                title: 'Objective 3: Present Incident Response and Mitigation Actions Taken',
                responseActions: [
                    'Immediate session termination and credential invalidation for cashier account.',
                    'Flagged account for mandatory Multi-Factor Authentication (MFA) challenge.',
                    'Correlated threat into CyberShield SUSPICIOUS_OFF_HOURS incident, routed to Admin Tier-2 for ledger reconciliation.'
                ]
            },
            obj4: {
                title: 'Objective 4: Derive Lessons Learned and Security Recommendations',
                recommendations: [
                    'Implement strict Time-of-Day Access Control: Automatically disallow finance portal logins between 9:00 PM and 6:00 AM.',
                    'Establish Dual-Custody Approval: Require two authorized sign-offs for ledger adjustments over ₱10,000.',
                    'Deploy Wazuh DB Integrity Checks to detect unauthorized SQL UPDATE commands on student tuition balances.'
                ]
            }
        },
        'srv-portal-auth': {
            name: 'srv-portal-auth',
            label: 'Student & Faculty Portal Web Gateway',
            tier: 'Tier 2 (High Priority)',
            attackType: 'Unrestricted File Upload Leading to Web Shell / Trojan Backdoor',
            obj1: {
                title: 'Objective 1: Document and Analyze Selected Real-World Cyberattack',
                summary: 'Malicious PHP backdoor script (shell.php) uploaded into the web document upload directory of the student assignment portal.',
                timeline: 'File creation intercepted at 1:39 PM via student document submission endpoint.',
                threatActor: 'Internal Threat Actor / Student Workstation (IP: 192.168.10.99).',
                wazuhRules: 'Rule 87105 (Wazuh Rootcheck/ClamAV: Trojan/Webshell malware detected - Level 12 Critical).'
            },
            obj2: {
                title: 'Objective 2: Identify Attack Methods, Vulnerabilities, and Impact',
                method: 'MITRE ATT&CK T1505.003 (Server Software Component: Web Shell) and T1105 (Ingress Tool Transfer).',
                vulnerability: 'Inadequate MIME-type and extension validation on portal document upload form (allowed .php files disguised as PDFs).',
                impact: 'Remote code execution (RCE) on the server, server defacement, and unauthorized grading database manipulation.'
            },
            obj3: {
                title: 'Objective 3: Present Incident Response and Mitigation Actions Taken',
                responseActions: [
                    'Host isolated immediately from campus web traffic to prevent lateral movement.',
                    'Quarantined /var/www/portal/uploads/shell.php and killed malicious spawn processes.',
                    'Triggered ClamAV and Rootcheck scans; incident logged permanently under RA 10173 data breach protocol.'
                ]
            },
            obj4: {
                title: 'Objective 4: Derive Lessons Learned and Security Recommendations',
                recommendations: [
                    'Implement Strict Upload Hardening: Whitelist only .pdf/.docx extensions and strip executable flags (chmod 644).',
                    'Store Uploads on Isolated Object Storage (S3 / isolated NFS) outside web root execution directory.',
                    'Enable Web Application Firewall (WAF) inspection to block web shell payloads before reaching server disk.'
                ]
            }
        },
        'lab-pc-compsi-14': {
            name: 'lab-pc-compsi-14',
            label: 'Computer Science Student Lab Workstation',
            tier: 'Tier 3 (Medium Priority)',
            attackType: 'Local Privilege Escalation (Sudo Abuse & Root UID 0 Hijacking)',
            obj1: {
                title: 'Objective 1: Document and Analyze Selected Real-World Cyberattack',
                summary: 'Standard student lab account utilized an unpatched local sudo exploit and privilege abuse to elevate to UID 0 (root).',
                timeline: 'Executed during hands-on networking laboratory session.',
                threatActor: 'Classroom Local Host (IP: 10.0.5.88 / Standard User Session).',
                wazuhRules: 'Rule 5402 (Successful sudo to root executed by non-admin - Level 12 Critical).'
            },
            obj2: {
                title: 'Objective 2: Identify Attack Methods, Vulnerabilities, and Impact',
                method: 'MITRE ATT&CK T1548.003 (Abuse Elevation Control Mechanism: Sudo and Sudoers).',
                vulnerability: 'Misconfigured /etc/sudoers file permitting NOPASSWD execution of system binaries.',
                impact: 'Workstation fully compromised; risk of student installing network sniffers (Wireshark) to capture faculty credentials.'
            },
            obj3: {
                title: 'Objective 3: Present Incident Response and Mitigation Actions Taken',
                responseActions: [
                    'Network switch port disabled, quarantining lab-pc-compsi-14 from the Computer Science lab VLAN.',
                    'Revoked sudoers file permissions and reset local user shadow credentials.',
                    'Escalated to Lab Administrator for image rollback and local root integrity audit.'
                ]
            },
            obj4: {
                title: 'Objective 4: Derive Lessons Learned and Security Recommendations',
                recommendations: [
                    'Enforce Ephemeral Deep-Freeze Software: Automatically wipe and restore lab machines to pristine image on reboot.',
                    'Audit /etc/sudoers Regularly: Never allow student accounts wildcard sudo or bash spawn permissions.',
                    'Isolate Computer Science Labs on an air-gapped VLAN with no route to university administrative databases.'
                ]
            }
        }
    };

    // Calculate dynamic incident counts for the assets
    const assetStats = [
        {
            id: 'srv-registrar-db',
            name: 'srv-registrar-db',
            label: 'Student Records Database',
            sub: 'Protected under RA 10173',
            criticality: 'Tier 1 (Highest)',
            color: '#8B1519',
            icon: Database,
            count: incidents.filter(i => i.affected_asset === 'srv-registrar-db' && i.status !== 'ARCHIVED').length
        },
        {
            id: 'srv-finance-records',
            name: 'srv-finance-records',
            label: 'Cashier & Tuition DB',
            sub: 'Financial & Payment Logs',
            criticality: 'Tier 1 (Highest)',
            color: '#059669',
            icon: Database,
            count: incidents.filter(i => i.affected_asset === 'srv-finance-records' && i.status !== 'ARCHIVED').length
        },
        {
            id: 'srv-portal-auth',
            name: 'srv-portal-auth',
            label: 'Student & Faculty Portal',
            sub: 'Web Gateway & Authentication',
            criticality: 'Tier 2 (High)',
            color: '#2563EB',
            icon: Server,
            count: incidents.filter(i => i.affected_asset === 'srv-portal-auth' && i.status !== 'ARCHIVED').length
        },
        {
            id: 'lab-pc-compsi-14',
            name: 'lab-pc-compsi-14',
            label: 'CS Computer Laboratory',
            sub: 'Student Workstation Subnet',
            criticality: 'Tier 3 (Medium)',
            color: '#D97706',
            icon: Laptop,
            count: incidents.filter(i => i.affected_asset === 'lab-pc-compsi-14' && i.status !== 'ARCHIVED').length
        }
    ];

    const maxIncidentCount = Math.max(...assetStats.map(a => a.count));

    return (
        <div className="w-full px-6 py-6 lg:px-10 lg:py-8 space-y-8 bg-slate-50 min-h-screen">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-black tracking-wide text-slate-900">
                        SECURITY OPERATIONS DASHBOARD
                    </h1>
                    <p className="text-sm text-slate-600 font-medium mt-1">
                        Real-Time Threat Telemetry & Correlation for School Infrastructure
                    </p>
                </div>
                <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2 bg-emerald-50 border border-emerald-300 px-4 py-2 rounded-lg text-sm font-bold text-emerald-800 shadow-sm">
                        <ShieldCheck className="w-5 h-5 text-emerald-600" />
                        <span>RA 10173: Compliant</span>
                    </div>
                    <div className="flex items-center space-x-2 bg-white border border-slate-300 px-4 py-2 rounded-lg shadow-sm text-sm font-bold text-slate-800">
                        <Server className="w-5 h-5 text-[#8B1519]" />
                        <span>Wazuh Agent: Active</span>
                    </div>
                </div>
            </div>

            {/* 4 Clickable KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div 
                    onClick={() => navigate('/incidents?status=OPEN')}
                    className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex items-center justify-between border-l-8 border-l-blue-600 cursor-pointer hover:shadow-lg hover:scale-[1.01] transition-all group"
                >
                    <div>
                        <div className="text-xs text-slate-500 font-black uppercase tracking-wider group-hover:text-blue-600 transition flex items-center space-x-1">
                            <span>Raw Wazuh Alerts</span>
                            <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition" />
                        </div>
                        <div className="text-4xl font-black text-slate-900 mt-2">{data.kpi.total_alerts}</div>
                    </div>
                    <Flame className="w-12 h-12 text-blue-500" />
                </div>

                <div 
                    onClick={() => navigate('/incidents?status=OPEN')}
                    className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex items-center justify-between border-l-8 border-l-[#8B1519] cursor-pointer hover:shadow-lg hover:scale-[1.01] transition-all group"
                >
                    <div>
                        <div className="text-xs text-[#8B1519] font-black uppercase tracking-wider flex items-center space-x-1">
                            <span>Open Incidents</span>
                            <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition" />
                        </div>
                        <div className="text-4xl font-black text-[#8B1519] mt-2">{data.kpi.open_incidents}</div>
                    </div>
                    <ShieldAlert className="w-12 h-12 text-[#8B1519]" />
                </div>

                <div 
                    onClick={() => navigate('/incidents?status=ESCALATED')}
                    className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex items-center justify-between border-l-8 border-l-amber-500 cursor-pointer hover:shadow-lg hover:scale-[1.01] transition-all group"
                >
                    <div>
                        <div className="text-xs text-amber-700 font-black uppercase tracking-wider flex items-center space-x-1">
                            <span>Escalated Tier-2</span>
                            <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition" />
                        </div>
                        <div className="text-4xl font-black text-amber-600 mt-2">{data.kpi.escalated_count}</div>
                    </div>
                    <AlertTriangle className="w-12 h-12 text-amber-500" />
                </div>

                <div 
                    onClick={() => navigate('/incidents?status=RESOLVED')}
                    className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex items-center justify-between border-l-8 border-l-emerald-600 cursor-pointer hover:shadow-lg hover:scale-[1.01] transition-all group"
                >
                    <div>
                        <div className="text-xs text-emerald-700 font-black uppercase tracking-wider flex items-center space-x-1">
                            <span>Resolved Threats</span>
                            <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition" />
                        </div>
                        <div className="text-4xl font-black text-emerald-600 mt-2">{data.kpi.resolved_count}</div>
                    </div>
                    <CheckCircle className="w-12 h-12 text-emerald-600" />
                </div>
            </div>

            {/* MONITORED SCHOOL CRITICAL ASSETS - CLICKABLE TO OPEN 4 OBJECTIVES FORENSIC DOSSIER */}
            <div className="bg-white border border-slate-200 rounded-2xl p-7 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <div>
                        <h3 className="text-base font-black tracking-wider text-slate-800 uppercase flex items-center space-x-2">
                            <School className="w-5 h-5 text-[#8B1519]" />
                            <span>Monitored School Critical Assets (IT23/L Network Inventory)</span>
                        </h3>
                        <p className="text-xs text-slate-500 font-semibold mt-0.5">
                            Click any asset card below to inspect the <strong className="text-[#8B1519]">Real-World Cyberattack Investigation & 4-Objective Dossier</strong>
                        </p>
                    </div>
                    <span className="text-xs text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full flex items-center space-x-1.5 shadow-sm">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span>Click Asset to Inspect 4 Objectives</span>
                    </span>
                </div>
                
                {/* 4 Clickable Asset Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {assetStats.map((asset) => {
                        const IconComponent = asset.icon;
                        const isHighest = asset.count > 0 && asset.count === maxIncidentCount;

                        return (
                            <div 
                                key={asset.id}
                                onClick={() => {
                                    setSelectedAssetDossier(assetDossiers[asset.id]);
                                    setActiveObjectiveTab(1);
                                }}
                                className={`p-5 bg-slate-50 border rounded-2xl flex flex-col justify-between cursor-pointer transition-all hover:shadow-xl hover:scale-[1.02] group ${
                                    isHighest 
                                        ? 'border-red-400 bg-red-50/40 ring-2 ring-red-400/50' 
                                        : 'border-slate-200 hover:border-[#8B1519]/50'
                                }`}
                                title="Click to view full 4-Objective Cyberattack Analysis"
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="p-2.5 rounded-xl bg-white shadow-sm border border-slate-200 group-hover:border-[#8B1519] transition">
                                            <IconComponent className="w-6 h-6" style={{ color: asset.color }} />
                                        </div>
                                        
                                        <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                                            asset.criticality.includes('Tier 1')
                                                ? 'bg-red-100 text-red-800 border border-red-200'
                                                : asset.criticality.includes('Tier 2')
                                                ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                                        }`}>
                                            {asset.criticality}
                                        </span>
                                    </div>

                                    {isHighest && (
                                        <div className="mb-2 inline-flex items-center space-x-1 bg-red-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-md uppercase tracking-wider shadow-sm animate-pulse">
                                            <AlertOctagon className="w-3 h-3" />
                                            <span>Highest Threat (Most Targeted)</span>
                                        </div>
                                    )}

                                    <div className="text-sm font-black text-slate-900 group-hover:text-[#8B1519] transition">{asset.name}</div>
                                    <div className="text-xs font-bold text-slate-700 mt-0.5">{asset.label}</div>
                                    <div className="text-[11px] text-slate-500 mt-0.5">{asset.sub}</div>
                                </div>

                                <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs font-bold">
                                    <span className="text-slate-500">Active Incidents:</span>
                                    <span className={`font-mono text-sm font-black ${isHighest ? 'text-red-700' : 'text-slate-900'}`}>
                                        {asset.count}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Visual Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white border border-slate-200 p-7 rounded-2xl shadow-sm">
                    <h3 className="text-sm font-black tracking-wider text-slate-800 uppercase mb-4">
                        Incidents by Severity Breakdown
                    </h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data.severityBreakdown}
                                    dataKey="count"
                                    nameKey="severity"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={105}
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                >
                                    {data.severityBreakdown.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '10px', border: '1px solid #CBD5E1', fontWeight: 'bold' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white border border-slate-200 p-7 rounded-2xl shadow-sm">
                    <h3 className="text-sm font-black tracking-wider text-slate-800 uppercase mb-4">
                        Correlation Category Distribution
                    </h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.typeBreakdown}>
                                <XAxis dataKey="incident_type" stroke="#475569" tick={{ fontSize: 11, fontWeight: 'bold' }} />
                                <YAxis stroke="#475569" />
                                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '10px', border: '1px solid #CBD5E1', fontWeight: 'bold' }} />
                                <Bar dataKey="count" fill="#8B1519" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* THE 4 OBJECTIVES CYBERATTACK INVESTIGATION MODAL */}
            {selectedAssetDossier && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
                    <div className="bg-white border border-slate-200 max-w-4xl w-full rounded-3xl p-7 sm:p-9 space-y-6 shadow-2xl my-8">
                        
                        {/* Modal Header */}
                        <div className="flex items-start justify-between border-b border-slate-200 pb-5">
                            <div>
                                <div className="flex items-center space-x-2.5 mb-1.5">
                                    <span className="text-[11px] font-black uppercase tracking-wider bg-red-100 text-red-800 border border-red-300 px-3 py-0.5 rounded-full">
                                        {selectedAssetDossier.tier}
                                    </span>
                                    <span className="text-xs font-mono font-bold text-slate-500">
                                        Host: {selectedAssetDossier.name}
                                    </span>
                                </div>
                                <h2 className="text-2xl font-black text-slate-900">
                                    Real-World Cyberattack Investigation Dossier
                                </h2>
                                <p className="text-xs text-[#8B1519] font-bold mt-0.5">
                                    Attack Identified: {selectedAssetDossier.attackType}
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedAssetDossier(null)}
                                className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700 transition"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Interactive 4 Objective Tabs */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-100 p-1.5 rounded-2xl">
                            <button
                                onClick={() => setActiveObjectiveTab(1)}
                                className={`py-2.5 px-3 rounded-xl text-xs font-black transition flex flex-col items-center justify-center space-y-1 ${
                                    activeObjectiveTab === 1 
                                        ? 'bg-[#8B1519] text-white shadow-md' 
                                        : 'text-slate-600 hover:bg-white/80'
                                }`}
                            >
                                <FileText className="w-4 h-4" />
                                <span>1. Documentation</span>
                            </button>

                            <button
                                onClick={() => setActiveObjectiveTab(2)}
                                className={`py-2.5 px-3 rounded-xl text-xs font-black transition flex flex-col items-center justify-center space-y-1 ${
                                    activeObjectiveTab === 2 
                                        ? 'bg-[#8B1519] text-white shadow-md' 
                                        : 'text-slate-600 hover:bg-white/80'
                                }`}
                            >
                                <Crosshair className="w-4 h-4" />
                                <span>2. Methods & Impact</span>
                            </button>

                            <button
                                onClick={() => setActiveObjectiveTab(3)}
                                className={`py-2.5 px-3 rounded-xl text-xs font-black transition flex flex-col items-center justify-center space-y-1 ${
                                    activeObjectiveTab === 3 
                                        ? 'bg-[#8B1519] text-white shadow-md' 
                                        : 'text-slate-600 hover:bg-white/80'
                                }`}
                            >
                                <Shield className="w-4 h-4" />
                                <span>3. Response Actions</span>
                            </button>

                            <button
                                onClick={() => setActiveObjectiveTab(4)}
                                className={`py-2.5 px-3 rounded-xl text-xs font-black transition flex flex-col items-center justify-center space-y-1 ${
                                    activeObjectiveTab === 4 
                                        ? 'bg-[#8B1519] text-white shadow-md' 
                                        : 'text-slate-600 hover:bg-white/80'
                                }`}
                            >
                                <Lightbulb className="w-4 h-4" />
                                <span>4. Lessons Learned</span>
                            </button>
                        </div>

                        {/* TAB 1: OBJECTIVE 1 */}
                        {activeObjectiveTab === 1 && (
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
                                <div className="flex items-center space-x-2 text-[#8B1519]">
                                    <FileText className="w-5 h-5" />
                                    <h3 className="font-black text-sm uppercase tracking-wider">{selectedAssetDossier.obj1.title}</h3>
                                </div>
                                <div className="space-y-3 text-xs text-slate-700">
                                    <p className="font-semibold leading-relaxed bg-white p-3.5 rounded-xl border border-slate-200">
                                        {selectedAssetDossier.obj1.summary}
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                                        <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                                            <span className="font-black text-slate-500 block uppercase text-[10px] mb-1">Incident Timeline</span>
                                            <span className="font-medium text-slate-800">{selectedAssetDossier.obj1.timeline}</span>
                                        </div>
                                        <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                                            <span className="font-black text-slate-500 block uppercase text-[10px] mb-1">Threat Actor Telemetry</span>
                                            <span className="font-mono font-bold text-[#8B1519]">{selectedAssetDossier.obj1.threatActor}</span>
                                        </div>
                                    </div>
                                    <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                                        <span className="font-black text-slate-500 block uppercase text-[10px] mb-1">Wazuh Detection Signatures</span>
                                        <span className="font-mono text-slate-800">{selectedAssetDossier.obj1.wazuhRules}</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 2: OBJECTIVE 2 */}
                        {activeObjectiveTab === 2 && (
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
                                <div className="flex items-center space-x-2 text-[#8B1519]">
                                    <Crosshair className="w-5 h-5" />
                                    <h3 className="font-black text-sm uppercase tracking-wider">{selectedAssetDossier.obj2.title}</h3>
                                </div>
                                <div className="space-y-3 text-xs text-slate-700">
                                    <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                                        <span className="font-black text-slate-500 block uppercase text-[10px] mb-1">Attack Vector (MITRE ATT&CK Framework)</span>
                                        <span className="font-mono font-bold text-slate-900">{selectedAssetDossier.obj2.method}</span>
                                    </div>
                                    <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                                        <span className="font-black text-slate-500 block uppercase text-[10px] mb-1">Exploited Institutional Vulnerability</span>
                                        <span className="font-medium text-slate-800">{selectedAssetDossier.obj2.vulnerability}</span>
                                    </div>
                                    <div className="bg-red-50 p-3.5 rounded-xl border border-red-200">
                                        <span className="font-black text-red-700 block uppercase text-[10px] mb-1">Severity & RA 10173 Regulatory Impact</span>
                                        <span className="font-semibold text-red-900 leading-relaxed">{selectedAssetDossier.obj2.impact}</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TAB 3: OBJECTIVE 3 */}
                        {activeObjectiveTab === 3 && (
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
                                <div className="flex items-center space-x-2 text-emerald-700">
                                    <Shield className="w-5 h-5" />
                                    <h3 className="font-black text-sm uppercase tracking-wider">{selectedAssetDossier.obj3.title}</h3>
                                </div>
                                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5">
                                    <h4 className="text-[11px] font-black text-slate-500 uppercase">SOC Remediation & Containment Actions Executed:</h4>
                                    <ul className="space-y-2">
                                        {selectedAssetDossier.obj3.responseActions.map((action, idx) => (
                                            <li key={idx} className="flex items-start space-x-2 text-xs font-semibold text-slate-800">
                                                <span className="p-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold shrink-0 mt-0.5">✓</span>
                                                <span>{action}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        )}

                        {/* TAB 4: OBJECTIVE 4 */}
                        {activeObjectiveTab === 4 && (
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4">
                                <div className="flex items-center space-x-2 text-amber-700">
                                    <Lightbulb className="w-5 h-5" />
                                    <h3 className="font-black text-sm uppercase tracking-wider">{selectedAssetDossier.obj4.title}</h3>
                                </div>
                                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5">
                                    <h4 className="text-[11px] font-black text-slate-500 uppercase">Institutional Policies & Security Hardening Recommendations:</h4>
                                    <ul className="space-y-2.5">
                                        {selectedAssetDossier.obj4.recommendations.map((rec, idx) => (
                                            <li key={idx} className="flex items-start space-x-2 text-xs font-semibold text-slate-800">
                                                <span className="p-0.5 rounded-full bg-amber-100 text-amber-800 font-bold shrink-0 mt-0.5">💡</span>
                                                <span>{rec}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        )}

                        {/* Modal Footer */}
                        <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs font-bold text-slate-400">
                            <span>Compliance Mandate: Republic Act No. 10173 (Data Privacy Act of 2012)</span>
                            <button
                                onClick={() => setSelectedAssetDossier(null)}
                                className="px-6 py-2.5 bg-[#8B1519] hover:bg-[#600C0E] text-white rounded-xl shadow-md transition font-black"
                            >
                                Close Dossier
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}