import { useState, useEffect } from 'react';
import { Play, Clock, ArrowRight, LayoutDashboard, Users, PhoneCall, AlertTriangle, Activity, CheckCircle2, ChevronRight, ChevronDown, Settings, Stethoscope, Info, Bell, Smartphone } from 'lucide-react';
import CompanionLogo from './CompanionLogo';

export default function Dashboard() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [expandedPatient, setExpandedPatient] = useState(null);
    const [offset, setOffset] = useState(0);
    const [sortConfig, setSortConfig] = useState({ key: 'risk_score', direction: 'desc' });

    const handleSort = (key) => {
        let direction = 'desc';
        if (sortConfig.key === key && sortConfig.direction === 'desc') {
            direction = 'asc';
        }
        setSortConfig({ key, direction });
    };

    const sortedPatients = [...patients].sort((a, b) => {
        if (sortConfig.key === 'risk_score') {
            return sortConfig.direction === 'asc' ? (a.risk_score || 0) - (b.risk_score || 0) : (b.risk_score || 0) - (a.risk_score || 0);
        } else if (sortConfig.key === 'schedule_status') {
            const statusOrder = { 'red': 3, 'yellow': 2, 'blue': 1, '': 0 };
            const valA = statusOrder[a.schedule_status] || 0;
            const valB = statusOrder[b.schedule_status] || 0;
            if (valA !== valB) {
                return sortConfig.direction === 'asc' ? valA - valB : valB - valA;
            }
            return sortConfig.direction === 'asc' ? (a.days_behind || 0) - (b.days_behind || 0) : (b.days_behind || 0) - (a.days_behind || 0);
        } else if (sortConfig.key === 'next_appointment') {
            const timeA = new Date(a.upcoming_appointments[0]).getTime();
            const timeB = new Date(b.upcoming_appointments[0]).getTime();
            return sortConfig.direction === 'asc' ? timeA - timeB : timeB - timeA;
        }
        return 0;
    });

    const fetchPatients = async () => {
        const res = await fetch('http://localhost:3001/api/patients');
        const data = await res.json();
        setPatients(data);
    };

    useEffect(() => {
        fetchPatients();
    }, []);

    const simulateEngine = async () => {
        setLoading(true);
        await fetch('http://localhost:3001/api/evaluate-patients', { method: 'POST' });
        await fetchPatients();
        setLoading(false);
    };

    const timeTravel = async (days) => {
        setLoading(true);
        const newOffset = offset + days;
        setOffset(newOffset);
        await fetch('http://localhost:3001/api/time-travel', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ offsetDays: newOffset })
        });
        await fetchPatients();
        setLoading(false);
    };

    const highRiskCount = patients.filter(p => p.risk_score > 75).length;
    const interventionsCount = patients.filter(p => p.reminder_plan && p.reminder_plan.some(plan => plan.type === 'voice')).length;

    return (
        <div className="flex h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-blue-500 selection:text-white overflow-hidden">
            {/* Sidebar */}
            <aside className="w-56 bg-white border-r border-zinc-200 flex flex-col flex-shrink-0">
                <div className="p-4 flex items-center border-b border-zinc-100">
                    <CompanionLogo className="h-10 w-auto" />
                </div>
                <nav className="flex-1 p-2 space-y-0.5">
                    <a href="#" className="flex items-center gap-2.5 px-3 py-2 bg-blue-50 text-blue-700 rounded-md font-medium text-xs border border-blue-100">
                        <LayoutDashboard size={16} /> Dashboard
                    </a>
                    <a href="#" className="flex items-center gap-2.5 px-3 py-2 text-zinc-600 hover:bg-zinc-50 rounded-md font-medium text-xs transition-colors">
                        <Users size={16} /> Patient Directory
                    </a>
                    <a href="#" className="flex items-center gap-2.5 px-3 py-2 text-zinc-600 hover:bg-zinc-50 rounded-md font-medium text-xs transition-colors">
                        <PhoneCall size={16} /> Interventions
                    </a>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full overflow-hidden bg-white">
                {/* Header */}
                <header className="border-b border-zinc-200 px-4 py-3 flex items-center justify-between bg-zinc-50 flex-shrink-0">
                    <div className="flex items-center gap-6">
                        <div className="flex flex-col">
                            <h1 className="text-sm font-bold text-zinc-900 tracking-tight">Adherence Control Center</h1>
                            <p className="text-zinc-500 text-[10px] mt-0.5 font-medium uppercase tracking-widest">AI-driven intervention</p>
                        </div>
                        {/* Compact Metrics */}
                        <div className="flex items-center gap-4 border-l border-zinc-200 pl-6">
                            <div className="flex flex-col">
                                <span className="text-[10px] text-zinc-500 font-semibold uppercase">Total</span>
                                <span className="text-sm font-bold leading-tight">{patients.length}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] text-rose-500 font-semibold uppercase">High Risk</span>
                                <span className="text-sm font-bold leading-tight">{highRiskCount}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] text-blue-600 font-semibold uppercase">Scheduled AI Calls</span>
                                <span className="text-sm font-bold leading-tight">{interventionsCount}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <div className="text-xs font-semibold text-zinc-500 bg-white px-3 py-1.5 rounded border border-zinc-200 shadow-sm">
                            Simulated Date: <span className="text-blue-600 font-bold ml-1">{new Date(Date.now() + offset * 86400000).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                        <button 
                            onClick={() => timeTravel(-offset)} 
                            disabled={loading || offset === 0}
                            className={`px-3 py-1.5 bg-white border border-zinc-200 rounded font-medium text-xs transition-all shadow-sm ${offset === 0 ? 'opacity-50 cursor-not-allowed text-zinc-400' : 'hover:bg-zinc-50 text-zinc-600 active:scale-95'}`}
                        >
                            Reset Time
                        </button>
                        <button 
                            onClick={() => timeTravel(1)} 
                            disabled={loading}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium text-xs transition-all active:scale-95 disabled:opacity-50 shadow-sm"
                        >
                            <Play size={12} className={loading ? "animate-spin text-blue-200" : "text-blue-200"} />
                            <span>{loading ? 'Traveling...' : 'Time Travel (+1 Day)'}</span>
                        </button>
                    </div>
                </header>

                <div className="flex-1 overflow-auto">
                    <table className="w-full text-left border-collapse min-w-[1100px]">
                        <thead>
                            <tr className="border-b border-zinc-200 text-zinc-500 uppercase text-xs font-bold tracking-wider bg-zinc-50 sticky top-0 z-20 shadow-sm">
                                <th className="px-4 py-2.5 min-w-[140px] whitespace-nowrap w-px">Patient Details</th>
                                <th 
                                    className="px-4 py-2.5 w-48 cursor-pointer hover:bg-zinc-200 transition-colors select-none"
                                    onClick={() => handleSort('next_appointment')}
                                >
                                    <div className="flex items-center gap-1">
                                        Next Appointment
                                        {sortConfig.key === 'next_appointment' && (
                                            <ChevronDown size={12} className={`transition-transform duration-200 ${sortConfig.direction === 'asc' ? 'rotate-180' : ''}`} />
                                        )}
                                    </div>
                                </th>
                                <th 
                                    className="px-4 py-2.5 w-40 cursor-pointer hover:bg-zinc-200 transition-colors select-none"
                                    onClick={() => handleSort('schedule_status')}
                                >
                                    <div className="flex items-center gap-1">
                                        Schedule Status
                                        {sortConfig.key === 'schedule_status' && (
                                            <ChevronDown size={12} className={`transition-transform duration-200 ${sortConfig.direction === 'asc' ? 'rotate-180' : ''}`} />
                                        )}
                                    </div>
                                </th>
                                <th 
                                    className="px-4 py-2.5 w-40 cursor-pointer hover:bg-zinc-200 transition-colors select-none"
                                    onClick={() => handleSort('risk_score')}
                                >
                                    <div className="flex items-center gap-1">
                                        No-Show Risk
                                        {sortConfig.key === 'risk_score' && (
                                            <ChevronDown size={12} className={`transition-transform duration-200 ${sortConfig.direction === 'asc' ? 'rotate-180' : ''}`} />
                                        )}
                                    </div>
                                </th>
                                <th className="px-4 py-2.5 min-w-[400px]">Reminder Plan</th>
                                <th className="px-4 py-2.5 w-16 text-right"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                            {sortedPatients.map(p => {
                                const nextAppt = new Date(p.upcoming_appointments[0]);
                                const todayObj = new Date(Date.now() + offset * 86400000);
                                todayObj.setHours(0,0,0,0);
                                const apptObj = new Date(nextAppt);
                                apptObj.setHours(0,0,0,0);
                                const diffDays = Math.round((apptObj - todayObj) / 86400000);
                                const hasActionToday = p.reminder_plan && p.reminder_plan.some(plan => plan.days_before === diffDays);
                                
                                return (
                                <tr key={p.id} className="hover:bg-zinc-50/50 transition-colors group">
                                    <td className="px-4 py-3 align-top">
                                        <div className="flex gap-2.5">
                                            <div className="min-w-0 mt-0.5">
                                                <div className="font-semibold text-sm text-zinc-900 whitespace-nowrap">
                                                    {p.name}
                                                </div>
                                                <div className="text-xs text-zinc-500 mt-0.5 tracking-wide whitespace-nowrap">
                                                    {p.age}y {p.gender} • {p.distance_to_clinic} mi
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <div className="text-xs font-medium text-zinc-700 flex flex-col gap-1 mt-0.5">
                                            <div className="flex items-center gap-1.5">
                                                <Clock size={12} className="text-zinc-400" />
                                                <span className="font-bold text-blue-700">Next:</span> {new Date(p.upcoming_appointments[0]).toLocaleDateString(undefined, { month: 'short', day: 'numeric'})} @ {new Date(p.upcoming_appointments[0]).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit'})}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-zinc-400 pl-4">
                                                <span>Then:</span> {new Date(p.upcoming_appointments[1]).toLocaleDateString(undefined, { month: 'short', day: 'numeric'})}, {new Date(p.upcoming_appointments[2]).toLocaleDateString(undefined, { month: 'short', day: 'numeric'})}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <div className="flex flex-col gap-2 mt-0.5">
                                            {p.schedule_status === 'blue' || !p.schedule_status ? (
                                                <div className="flex items-center gap-1.5 text-emerald-600 font-semibold text-sm">
                                                    <CheckCircle2 size={14} />
                                                    On Schedule
                                                </div>
                                            ) : p.schedule_status === 'yellow' ? (
                                                <div className="flex items-center gap-1.5 text-yellow-600 font-semibold text-sm">
                                                    <AlertTriangle size={14} />
                                                    {p.days_behind} Day{p.days_behind !== 1 ? 's' : ''} Behind
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-1.5 text-red-600 font-semibold text-sm">
                                                    <AlertTriangle size={14} />
                                                    {p.days_behind} Day{p.days_behind !== 1 ? 's' : ''} Behind
                                                </div>
                                            )}
                                            <div className="group/tooltip relative mt-1 w-fit">
                                                <button className="flex items-center gap-1 text-xs font-semibold text-zinc-600 bg-white border border-zinc-200 shadow-sm px-2 py-0.5 rounded-full hover:bg-zinc-50 hover:text-zinc-900 transition-colors" aria-label="View Behavior Profile">
                                                    <Info size={12} />
                                                    Behavior Profile
                                                </button>
                                                <div className="absolute top-1/2 -translate-y-1/2 left-full ml-3 w-80 p-4 bg-zinc-900 text-zinc-100 text-sm font-medium rounded-lg shadow-2xl border border-zinc-700/50 opacity-0 group-hover/tooltip:opacity-100 pointer-events-none transition-opacity z-[60] whitespace-normal leading-relaxed">
                                                    <div className="flex items-center gap-1.5 mb-2.5 text-blue-400 border-b border-zinc-700/50 pb-2">
                                                        <Activity size={14} />
                                                        <span className="font-bold uppercase tracking-wider text-xs">Behavior Profile Rationale</span>
                                                    </div>
                                                    {p.rationale || <span className="text-zinc-500 italic">Awaiting AI Evaluation...</span>}
                                                    <div className="absolute top-1/2 -translate-y-1/2 right-full border-[6px] border-transparent border-r-zinc-900"></div>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        <div className="flex flex-col gap-1.5 mt-0.5">
                                            <div className="flex items-center gap-2">
                                                <span className={`font-mono font-bold text-base ${p.risk_score > 75 ? 'text-blue-800' : p.risk_score > 35 ? 'text-blue-600' : 'text-blue-400'}`}>
                                                    {p.risk_score || 0}
                                                </span>
                                            </div>
                                            <div className="w-full h-1 bg-zinc-100 rounded-full overflow-hidden">
                                                <div 
                                                    className={`h-full rounded-full transition-all duration-1000 ease-out ${p.risk_score > 75 ? 'bg-blue-700' : p.risk_score > 35 ? 'bg-blue-500' : 'bg-blue-300'}`}
                                                    style={{ width: `${Math.max(p.risk_score, 2)}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 align-top">
                                        {p.reminder_plan && p.reminder_plan.length > 0 ? (
                                            <div className="flex items-center flex-wrap gap-x-2 gap-y-2">
                                                {p.reminder_plan.map((plan, idx) => {
                                                    let Icon = plan.type === 'voice' ? PhoneCall : plan.type === 'push' ? Bell : plan.type === 'app' ? Smartphone : Users;
                                                    let label = plan.type === 'app' ? 'App Alert' : plan.type === 'push' ? 'Notify' : plan.type === 'voice' ? 'AI Call' : plan.type;
                                                    const isExecutingToday = plan.days_before === diffDays;
                                                    
                                                    return (
                                                        <div key={idx} className="flex items-center">
                                                            <div className={`flex flex-col rounded-md overflow-hidden min-w-[145px] shadow-sm transition-all ${isExecutingToday ? 'border-2 border-blue-500 bg-blue-50 shadow-md ring-4 ring-blue-500/20 scale-105 z-10' : 'border border-zinc-200 bg-white'}`}>
                                                                <div className={`px-2 py-1 flex items-center justify-between ${isExecutingToday ? 'bg-blue-500 border-b border-blue-600' : 'bg-zinc-50 border-b border-zinc-200'}`}>
                                                                    <div className={`flex items-center gap-1 text-xs font-bold uppercase tracking-wide ${isExecutingToday ? 'text-white' : 'text-zinc-700'}`}>
                                                                        <Icon size={12} />
                                                                        {label}
                                                                    </div>
                                                                    <span className={`text-[10px] font-bold uppercase tracking-wider ${isExecutingToday ? 'text-blue-100' : 'text-zinc-500'}`}>
                                                                        {new Date(new Date(p.upcoming_appointments[0]).getTime() - plan.days_before * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                                    </span>
                                                                </div>
                                                                <div className={`px-2 py-1.5 flex items-center justify-between ${isExecutingToday ? 'bg-blue-50' : 'bg-white'}`}>
                                                                    <span className={`text-xs font-bold ${isExecutingToday ? 'text-blue-900' : 'text-zinc-800'}`}>T-{plan.days_before}D</span>
                                                                    <span className={`text-xs font-medium ${isExecutingToday ? 'text-blue-700' : 'text-zinc-600'}`}>{plan.time || '10:00 AM'}</span>
                                                                </div>
                                                            </div>
                                                            {idx < p.reminder_plan.length - 1 && (
                                                                <ArrowRight size={12} className={`mx-1 flex-shrink-0 ${isExecutingToday || p.reminder_plan[idx+1].days_before === diffDays ? 'text-blue-400' : 'text-zinc-300'}`} />
                                                            )}
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2 text-zinc-400 text-sm font-medium italic mt-1">
                                                <AlertTriangle size={14} /> Pending Execution
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 align-middle text-right">
                                        {hasActionToday ? (
                                            <a href={`/patient/${p.id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center p-1.5 rounded bg-blue-50 border border-blue-200 text-blue-600 hover:border-blue-500 hover:text-blue-700 hover:bg-blue-100 transition-all shadow-sm relative">
                                                <ChevronRight size={14} strokeWidth={2} className="relative z-10" />
                                                <span className="absolute inset-0 rounded bg-blue-400 animate-ping opacity-20"></span>
                                            </a>
                                        ) : (
                                            <div className="inline-flex items-center justify-center p-1.5 rounded bg-zinc-50 border border-zinc-200 text-zinc-300 opacity-50 cursor-not-allowed">
                                                <ChevronRight size={14} strokeWidth={2} />
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            )})}
                            {patients.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="px-4 py-10 text-center text-zinc-400 text-sm font-medium">No patients loaded.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
}
