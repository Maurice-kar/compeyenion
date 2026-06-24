import { useState, useEffect } from 'react';
import { Play, Clock, ArrowRight } from 'lucide-react';

export default function Dashboard() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [offset, setOffset] = useState(0);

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
        const newOffset = offset + days;
        setOffset(newOffset);
        await fetch('http://localhost:3001/api/time-travel', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ offsetDays: newOffset })
        });
    };

    return (
        <div className="min-h-screen bg-zinc-50 text-zinc-900 p-8 font-sans selection:bg-teal-500 selection:text-white">
            <div className="max-w-6xl mx-auto space-y-8">
                
                {/* Header */}
                <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900">
                            Ichilov Command Center
                        </h1>
                        <p className="text-zinc-500 mt-2 text-lg font-medium">AI-Driven Patient Coordination Dashboard</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="bg-white rounded-full p-1 flex items-center border border-zinc-200 shadow-sm">
                            <button onClick={() => timeTravel(1)} className="flex items-center gap-2 px-4 py-2 hover:bg-zinc-100 rounded-full transition-all text-sm font-semibold text-zinc-700">
                                <Clock size={16} className="text-teal-600" /> +1 Day
                            </button>
                            <div className="w-px h-6 bg-zinc-200 mx-1"></div>
                            <span className="text-zinc-500 text-sm px-3 font-mono font-medium">Offset: {offset}d</span>
                        </div>
                        <button 
                            onClick={simulateEngine} 
                            disabled={loading}
                            className="group relative flex items-center gap-2 px-6 py-3 bg-teal-500 hover:bg-teal-600 text-white rounded-full font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50 overflow-hidden"
                        >
                            <Play size={18} className={loading ? "animate-spin" : ""} />
                            <span className="relative z-10">{loading ? 'Evaluating...' : 'Simulate Engine'}</span>
                        </button>
                    </div>
                </header>

                {/* Table Section */}
                <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden mt-8">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-zinc-200 text-zinc-500 uppercase text-xs font-bold tracking-wider bg-zinc-50">
                                    <th className="p-6">Patient Name</th>
                                    <th className="p-6">Next Appointment</th>
                                    <th className="p-6">Risk Score</th>
                                    <th className="p-6">Active Plan</th>
                                    <th className="p-6 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100">
                                {patients.map(p => (
                                    <tr key={p.id} className="hover:bg-zinc-50 transition-colors group">
                                        <td className="p-6">
                                            <div className="font-bold text-lg text-zinc-800">{p.name}</div>
                                            <div className="text-sm text-zinc-500 flex items-center gap-1 mt-1 font-medium">
                                                Distance: <span className="text-zinc-700">{p.distance_to_clinic} mi</span>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <div className="font-medium bg-zinc-100 text-zinc-700 inline-block px-3 py-1 rounded-md border border-zinc-200">
                                                {new Date(p.current_appointment).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'})}
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex items-center gap-4 w-48">
                                                <div className="w-full h-2.5 bg-zinc-100 rounded-full overflow-hidden border border-zinc-200">
                                                    <div 
                                                        className={`h-full rounded-full transition-all duration-1000 ease-out ${p.risk_score > 60 ? 'bg-rose-500' : p.risk_score > 30 ? 'bg-amber-500' : 'bg-teal-500'}`}
                                                        style={{ width: `${Math.max(p.risk_score, 5)}%` }}
                                                    ></div>
                                                </div>
                                                <span className="font-mono font-bold text-zinc-700 w-8">{p.risk_score || 0}</span>
                                            </div>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex flex-wrap items-center gap-2 max-w-xs">
                                                {p.current_plan ? (
                                                    <span className={`px-3 py-1.5 text-xs font-semibold leading-tight rounded-xl border ${p.current_plan.includes('Taxi') ? 'bg-amber-50 text-amber-700 border-amber-200' : p.current_plan.includes('Voice') || p.current_plan.includes('AI') ? 'bg-teal-50 text-teal-700 border-teal-200' : 'bg-zinc-100 text-zinc-700 border-zinc-200'}`}>
                                                        {p.current_plan}
                                                    </span>
                                                ) : (
                                                    <span className="text-zinc-400 italic text-sm font-medium">Awaiting Evaluation</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-6 text-right">
                                            <a href={`/patient/${p.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-zinc-100 text-zinc-600 hover:bg-teal-500 hover:text-white transition-all group-hover:scale-110">
                                                <ArrowRight size={18} />
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                                {patients.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="p-12 text-center text-zinc-400 font-medium">No patients loaded.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
