import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Check, X, PhoneCall } from 'lucide-react';

export default function Patient() {
    const { id } = useParams();
    const [data, setData] = useState(null);
    const [status, setStatus] = useState('idle'); // idle, calling

    useEffect(() => {
        const fetchPatient = async () => {
            const res = await fetch(`http://localhost:3001/api/patient/${id}`);
            if (res.ok) {
                const json = await res.json();
                setData(json);
            }
        };
        fetchPatient();
        // Polling to reflect time travel or backend changes
        const interval = setInterval(fetchPatient, 2000);
        return () => clearInterval(interval);
    }, [id]);

    if (!data) return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">Loading...</div>;

    const { patient, currentDate } = data;
    const current = new Date(currentDate);
    const appointment = new Date(patient.current_appointment);
    const diffHours = (appointment - current) / (1000 * 60 * 60);

    let bgColor = 'bg-blue-600'; // Tomorrow
    let statusText = "Your Appointment is Tomorrow";

    if (diffHours < 0) {
        bgColor = 'bg-rose-600'; // Overdue / Past
        statusText = "Your Appointment was Missed";
    } else if (diffHours <= 24) {
        bgColor = 'bg-rose-600'; // Today
        statusText = "Your Appointment is Today";
    } else if (diffHours <= 72) {
        bgColor = 'bg-amber-500'; // Soon
        statusText = "Your Appointment is Soon";
    }

    const triggerVoice = async () => {
        setStatus('calling');
        await fetch('http://localhost:3001/api/trigger-voice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ patientId: patient.id })
        });
    };

    if (status === 'calling') {
        return (
            <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center text-zinc-900 font-sans overflow-hidden relative">
                <div className="absolute inset-0 flex items-center justify-center opacity-10">
                    <div className="w-96 h-96 bg-teal-500 rounded-full blur-[100px] animate-pulse"></div>
                </div>
                <div className="relative z-10 flex flex-col items-center">
                    <div className="w-32 h-32 bg-teal-500 rounded-full flex items-center justify-center mb-8 shadow-sm animate-bounce">
                        <PhoneCall size={64} className="animate-pulse text-white" />
                    </div>
                    <h1 className="text-5xl font-bold mb-4 tracking-tight">Incoming Call...</h1>
                    <p className="text-2xl text-zinc-500 max-w-lg text-center leading-relaxed font-medium">
                        Our AI Coordinator is calling your phone to help arrange a solution.
                    </p>
                    <p className="text-teal-600 mt-8 font-mono text-sm font-semibold">(Hackathon Note: In a real scenario, your phone would ring now via Twilio)</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen ${bgColor} transition-colors duration-1000 ease-in-out flex flex-col items-center justify-center text-white p-8 font-sans`}>
            <div className="max-w-4xl w-full flex flex-col items-center text-center space-y-12">
                
                <div className="space-y-6">
                    <h2 className="text-3xl md:text-4xl font-semibold text-white/90 uppercase tracking-widest">
                        {patient.name.split(' ')[0]}, 
                    </h2>
                    <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-none">
                        {statusText}
                    </h1>
                    <div className="text-3xl md:text-5xl font-medium mt-8 bg-black/10 inline-block px-8 py-4 rounded-3xl border border-white/20 shadow-sm">
                        {appointment.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                    </div>
                </div>

                <div className="flex flex-col md:flex-row gap-6 w-full pt-12">
                    <button className="flex-1 group relative overflow-hidden bg-white text-zinc-900 rounded-3xl p-8 hover:scale-[1.02] active:scale-95 transition-all shadow-sm border border-zinc-100">
                        <div className="absolute inset-0 bg-teal-50 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="flex flex-col items-center gap-4 relative z-10">
                            <div className="bg-teal-50 p-4 rounded-full text-teal-600 group-hover:bg-teal-500 group-hover:text-white transition-colors border border-teal-100 group-hover:border-teal-500">
                                <Check size={48} strokeWidth={3} />
                            </div>
                            <span className="text-3xl md:text-4xl font-bold tracking-tight">I can make it</span>
                        </div>
                    </button>

                    <button onClick={triggerVoice} className="flex-1 group relative overflow-hidden bg-black/20 backdrop-blur-sm border border-white/20 text-white rounded-3xl p-8 hover:bg-black/30 hover:scale-[1.02] active:scale-95 transition-all shadow-sm">
                        <div className="flex flex-col items-center gap-4 relative z-10">
                            <div className="bg-white/10 p-4 rounded-full text-white group-hover:bg-white group-hover:text-rose-500 transition-colors border border-white/20 group-hover:border-white">
                                <X size={48} strokeWidth={3} />
                            </div>
                            <span className="text-3xl md:text-4xl font-bold tracking-tight">I can't make it</span>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
}
