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
    const appointment = new Date(patient.upcoming_appointments[0]);
    const currentDayStr = new Date(current.getFullYear(), current.getMonth(), current.getDate());
    const appointmentDayStr = new Date(appointment.getFullYear(), appointment.getMonth(), appointment.getDate());
    const diffCalendarDays = Math.round((appointmentDayStr - currentDayStr) / (1000 * 60 * 60 * 24));

    let bgColor = 'bg-teal-600'; 
    let statusText = `Your Appointment is in ${diffCalendarDays} Days`;

    if (diffCalendarDays < 0) {
        bgColor = 'bg-rose-600';
        statusText = "Your Appointment was Missed";
    } else if (diffCalendarDays === 0) {
        bgColor = 'bg-rose-600';
        statusText = "Your Appointment is Today";
    } else if (diffCalendarDays === 1) {
        bgColor = 'bg-amber-500';
        statusText = "Your Appointment is Tomorrow";
    }

    const respondReminder = async (response) => {
        const res = await fetch('http://localhost:3001/api/respond-reminder', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ patientId: patient.id, response })
        });
        const data = await res.json();
        
        if (response === 'cancel') {
            setStatus({ state: 'cancelled', time: data.optimalTime || 'later today' });
        } else {
            setStatus({ state: 'confirmed' });
        }
    };

    if (status.state === 'confirmed') {
        return (
            <div className="min-h-screen bg-emerald-600 flex flex-col items-center justify-center text-white p-8 font-sans transition-colors duration-1000">
                <div className="w-32 h-32 bg-white/20 rounded-full flex items-center justify-center mb-8 border border-white/40">
                    <Check size={64} strokeWidth={3} className="text-white" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight text-center">Appointment Confirmed</h1>
                <p className="text-xl md:text-2xl text-emerald-100 max-w-lg text-center font-medium">
                    We'll see you on {appointment.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}.
                </p>
                <p className="text-emerald-200 mt-8 font-medium">We will continue to remind you as scheduled.</p>
            </div>
        );
    }

    if (status.state === 'cancelled') {
        return (
            <div className="min-h-screen bg-rose-600 flex flex-col items-center justify-center text-white p-8 font-sans transition-colors duration-1000">
                <div className="w-32 h-32 bg-white/20 rounded-full flex items-center justify-center mb-8 border border-white/40">
                    <PhoneCall size={64} strokeWidth={3} className="text-white" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight text-center">Appointment Cancelled</h1>
                <p className="text-xl md:text-2xl text-rose-100 max-w-lg text-center font-medium leading-relaxed">
                    Our AI Coordinator will call you around <span className="font-bold text-white">{status.time}</span> to help you reschedule.
                </p>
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

                <div className="flex flex-col gap-6 w-full pt-12">
                    <button onClick={() => respondReminder('confirm')} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white border-2 border-emerald-400/50 rounded-3xl p-8 hover:scale-[1.02] active:scale-95 transition-all shadow-lg flex items-center justify-center gap-6">
                        <Check size={48} strokeWidth={4} />
                        <span className="text-3xl md:text-4xl font-bold tracking-tight">I can make it</span>
                    </button>

                    <button onClick={() => respondReminder('cancel')} className="w-full bg-rose-500 hover:bg-rose-600 text-white border-2 border-rose-400/50 rounded-3xl p-8 hover:scale-[1.02] active:scale-95 transition-all shadow-lg flex items-center justify-center gap-6">
                        <X size={48} strokeWidth={4} />
                        <span className="text-3xl md:text-4xl font-bold tracking-tight">I can't make it</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
