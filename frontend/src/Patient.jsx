import { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { useParams } from 'react-router-dom';
import { Check, X, PhoneCall, Phone } from 'lucide-react';
import CompanionLogo from './CompanionLogo';

export default function Patient() {
    const { id } = useParams();
    const [data, setData] = useState(null);
    const [status, setStatus] = useState('idle'); // idle, calling
    const [callActive, setCallActive] = useState(false);
    const [simulating, setSimulating] = useState(false);
    const wsRef = useRef(null);
    const audioCtxRef = useRef(null);
    const streamRef = useRef(null);
    const sessionRef = useRef(null);
    const activeSourcesRef = useRef([]);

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
    
    const executingReminder = patient.reminder_plan?.find(plan => plan.days_before === diffCalendarDays);

    let bgColor = 'bg-blue-600'; 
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
        if (response === 'confirm' && executingReminder && executingReminder.type === 'voice') {
            startLiveCall();
            return;
        }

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

    const startLiveCall = async (isSimulation = false) => {
        if (isSimulation) {
            setSimulating(true);
        } else {
            setSimulating(false);
        }
        setCallActive(true);
        
        // Output audio from Gemini Live API is 24kHz
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
        if (audioCtx.state === 'suspended') {
            await audioCtx.resume();
        }
        audioCtxRef.current = audioCtx;

        try {
            const res = await fetch('http://localhost:3001/api/gemini-key');
            const { key } = await res.json();
            if (!key) throw new Error("No Gemini API key found");

            const ai = new GoogleGenAI({ apiKey: key });

            let nextStartTime = 0;
            
            const standardInstruction = "You are an AI assistant for Companion Health calling a patient flagged by our no-show prediction model. Be brief, empathetic, and conversational. First, confirm if they can make their upcoming eye injection appointment. If they can't, ask if it's due to logistical barriers (like lack of a ride) or if they feel they don't need the treatment. If it's a logistical issue, actively problem-solve (e.g., offer a complimentary ride). If they are hesitant, provide targeted, empathetic clinical education about why the injection is crucial to prevent their condition from deteriorating. If they need to reschedule, ask for a preferred time, confirm it, and address any logistics for the new time. CRITICAL RULE: You MUST speak in the exact same language the user speaks to you. The user may speak English, Arabic, Hebrew, or Russian.";
            
            const simulationInstruction = `You are an AI assistant for Companion Health. You are participating in a simulated roleplay phone call with the user, who is playing the role of a patient named John. You must follow the AI Caller's lines in the script below as closely as possible, waiting for the user to respond before moving to the next line. If the user deviates slightly from the script, gently adapt but guide the conversation back to the script's intended path. Use the submit_call_summary tool when the call ends.
            
Script:
Context: The AI is calling a patient, John, who has been flagged by the no-show prediction model.
Patient (John): Hello?
AI Caller: Hi John, this is Companion Health. You have an injection appointment tomorrow at 10:00 AM. Will you be able to make it?
Patient (John): Oh, hi. No, actually, I won't be able to make it tomorrow.
AI Caller: I understand. Is this because you don't have a ride, or do you feel you don't need the injection right now?
Patient (John): No, it's not that. It's just a personal reason, honestly.
AI Caller: I respect your privacy. Would you like to reschedule your appointment?
Patient (John): Yeah, I probably should. Rescheduling would be good.
AI Caller: What time works best for you? I have an opening next Tuesday at 2:00 PM. Does that work?
Patient (John): Yes, Tuesday at 2:00 PM works perfectly. But... now that I think about it, I actually won't have a ride available that afternoon.
AI Caller: I can arrange that for you. Would you like me to book a ride with Gett to pick you up at 1:30 PM?
Patient (John): Wow, seriously? Yeah, that would be a massive help. Thank you.
AI Caller: You are all set. Your appointment is next Tuesday at 2:00 PM, and your ride will arrive at 1:30 PM. We will text you the driver details beforehand. Have a great day, John!
Patient (John): Thanks. Bye.`;

            const session = await ai.live.connect({
                model: 'gemini-3.1-flash-live-preview',
                config: {
                    responseModalities: [Modality.AUDIO],
                    realtimeInputConfig: {
                        automaticActivityDetection: {
                            disabled: false,
                            startOfSpeechSensitivity: 'START_SENSITIVITY_LOW',
                            endOfSpeechSensitivity: 'END_SENSITIVITY_HIGH',
                            silenceDurationMs: 500
                        }
                    },
                    systemInstruction: {
                        parts: [{ text: isSimulation ? simulationInstruction : standardInstruction }]
                    },
                    tools: [{
                        functionDeclarations: [{
                            name: "submit_call_summary",
                            description: "Submit a summary of the call to the backend. Call this immediately when the user says they are hanging up or the call is ending.",
                            parameters: {
                                type: "OBJECT",
                                properties: {
                                    summary: { type: "STRING", description: "A concise summary of the call, including confirmed/cancelled status, logistical issues, and clinical concerns." },
                                    outcome: { type: "STRING", description: "The outcome of the call: 'confirmed', 'cancelled', or 'rescheduled'." },
                                    needs_ride: { type: "BOOLEAN", description: "Whether the patient needs a ride." }
                                },
                                required: ["summary", "outcome", "needs_ride"]
                            }
                        }]
                    }]
                },
                callbacks: {
                    onopen: () => {
                        console.log("SDK WS connected");
                    },
                    onmessage: (message) => {
                        const sc = message.serverContent;
                        if (!sc) return;
                        
                        // Handle interruption
                        if (sc.interrupted) {
                            nextStartTime = 0; // stop queuing old audio (simplified for MVP)
                            // Stop all currently playing/queued audio
                            activeSourcesRef.current.forEach(source => {
                                try { source.stop(); } catch(e) {}
                            });
                            activeSourcesRef.current = [];
                        }

                        if (sc.modelTurn?.parts) {
                            for (const part of sc.modelTurn.parts) {
                                if (part.functionCall) {
                                    if (part.functionCall.name === 'submit_call_summary') {
                                        const args = part.functionCall.args;
                                        fetch('http://localhost:3001/api/call-summary', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({
                                                patientId: patient.id,
                                                summary: args.summary,
                                                outcome: args.outcome,
                                                needs_ride: args.needs_ride
                                            })
                                        }).then(async res => {
                                            const data = await res.json();
                                            if (args.outcome === 'cancelled' || args.outcome === 'rescheduled') {
                                                setStatus({ state: 'cancelled', time: data.optimalTime || 'later today' });
                                            } else {
                                                setStatus({ state: 'confirmed' });
                                            }
                                        });

                                        if (sessionRef.current) {
                                            try { sessionRef.current.disconnect(); } catch (e) {}
                                        }
                                        if (audioCtxRef.current) audioCtxRef.current.close();
                                        if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
                                        setCallActive(false);
                                    }
                                }

                                if (part.inlineData?.data) {
                                    const base64 = part.inlineData.data;
                                    const binary = atob(base64);
                                    const len = binary.length;
                                    const bytes = new Uint8Array(len);
                                    for (let i = 0; i < len; i++) {
                                        bytes[i] = binary.charCodeAt(i);
                                    }
                                    const pcm16 = new Int16Array(bytes.buffer);
                                    const float32 = new Float32Array(pcm16.length);
                                    for (let i = 0; i < pcm16.length; i++) {
                                        float32[i] = pcm16[i] / 32768;
                                    }
                                    const audioCtx = audioCtxRef.current;
                                    if (!audioCtx) continue;
                                    const buffer = audioCtx.createBuffer(1, float32.length, 24000);
                                    buffer.copyToChannel(float32, 0);
                                    const source = audioCtx.createBufferSource();
                                    source.buffer = buffer;
                                    source.connect(audioCtx.destination);
                                    
                                    if (nextStartTime < audioCtx.currentTime) {
                                        nextStartTime = audioCtx.currentTime;
                                    }
                                    source.start(nextStartTime);
                                    nextStartTime += buffer.duration;
                                    
                                    activeSourcesRef.current.push(source);
                                    source.onended = () => {
                                        activeSourcesRef.current = activeSourcesRef.current.filter(s => s !== source);
                                    };
                                }
                            }
                        }
                    },
                    onerror: (e) => console.error("SDK WS error", e),
                    onclose: (e) => console.log("SDK WS closed", e)
                }
            });
            sessionRef.current = session;

            // Prompt the AI to start speaking immediately
            const aptDateStr = appointment.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
            const aptTimeStr = appointment.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
            const initialText = isSimulation 
                ? "Hello? (Note to AI: My name is John. Please introduce yourself as Companion Health and ask if I will be able to make it as per the script.)"
                : `Hello? (Note to AI: My name is ${patient.name.split(' ')[0]} and I have an injection appointment on ${aptDateStr} at ${aptTimeStr}. Please introduce yourself as Companion Health and ask if I will be able to make it. Remember to switch languages if I do.)`;
            
            session.sendClientContent({
                turns: [{
                    role: "user",
                    parts: [{ text: initialText }]
                }],
                turnComplete: true
            });

            let stream;
            try {
                stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            } catch (micErr) {
                console.error("Microphone access failed:", micErr);
                alert("Could not access microphone.");
                setCallActive(false);
                return;
            }
            streamRef.current = stream;

            const workletCode = `
                class RecorderWorklet extends AudioWorkletProcessor {
                    process(inputs, outputs, parameters) {
                        const input = inputs[0];
                        if (input && input.length > 0) {
                            const channelData = input[0];
                            this.port.postMessage(channelData);
                        }
                        return true;
                    }
                }
                registerProcessor('recorder-worklet', RecorderWorklet);
            `;
            const blob = new Blob([workletCode], { type: 'application/javascript' });
            const blobUrl = URL.createObjectURL(blob);
            await audioCtx.audioWorklet.addModule(blobUrl);

            // Resample microphone to 16kHz for input
            const inputCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
            const source = inputCtx.createMediaStreamSource(stream);
            await inputCtx.audioWorklet.addModule(blobUrl);
            const workletNode = new AudioWorkletNode(inputCtx, 'recorder-worklet');
            
            workletNode.port.onmessage = (e) => {
                const channelData = e.data;
                const pcm16 = new Int16Array(channelData.length);
                for (let i = 0; i < channelData.length; i++) {
                    let s = Math.max(-1, Math.min(1, channelData[i]));
                    pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
                }
                const bytes = new Uint8Array(pcm16.buffer);
                let binary = '';
                for (let i=0; i<bytes.byteLength; i++) {
                    binary += String.fromCharCode(bytes[i]);
                }
                const base64 = btoa(binary);
                
                if (sessionRef.current) {
                    sessionRef.current.sendRealtimeInput({
                        audio: {
                            data: base64,
                            mimeType: "audio/pcm;rate=16000"
                        }
                    });
                }
            };
            source.connect(workletNode);
            workletNode.connect(inputCtx.destination);

        } catch (e) {
            console.error("Call error:", e);
            setCallActive(false);
        }
    };

    const startSimulatedCall = () => {
        startLiveCall(true);
    };

    const endCall = async () => {

        if (sessionRef.current) {
            sessionRef.current.sendClientContent({
                turns: [{
                    role: "user",
                    parts: [{ text: "The call is now ending. Please use the submit_call_summary tool to summarize the call right now." }]
                }],
                turnComplete: true
            });
        } else {
            setStatus({ state: 'confirmed' });
            setCallActive(false);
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

    if (callActive) {
        return (
            <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white p-4 md:p-8 font-sans">
                <div className="relative mb-8 flex items-center justify-center mt-8 md:mt-12">
                    <div className="absolute w-32 h-32 md:w-48 md:h-48 bg-emerald-500 rounded-full animate-ping opacity-20"></div>
                    <div className="w-24 h-24 md:w-32 md:h-32 bg-emerald-600 rounded-full flex items-center justify-center relative z-10 shadow-2xl shadow-emerald-500/50">
                        <PhoneCall size={36} strokeWidth={2} className="text-white animate-pulse" />
                    </div>
                </div>
                <h2 className="text-xl md:text-2xl text-zinc-400 font-medium tracking-wider uppercase mb-2">
                    {simulating ? "Simulated AI Call" : "Live AI Call"}
                </h2>
                <div className="mb-6 flex justify-center">
                    <CompanionLogo className="h-12 md:h-16 w-auto" textColor="#3399FF" eyeColor="#3399FF" />
                </div>
                
                {simulating && (
                    <div className="absolute top-4 right-4 bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest animate-pulse">
                        Roleplay Active
                    </div>
                )}
                
                <p className="text-zinc-500 mb-16 font-medium text-center">
                    {simulating ? "You are John. Play your part!\nSpeak now..." : "Speak now..."}
                </p>
                
                <div className="flex w-full max-w-sm justify-center mb-8">
                    <button onClick={endCall} className="flex flex-col items-center gap-3 group">
                        <div className="w-16 h-16 md:w-20 md:h-20 bg-rose-500 rounded-full flex items-center justify-center transition-transform group-hover:scale-105 active:scale-95 shadow-lg shadow-rose-500/20">
                            <PhoneCall size={28} className="text-white" />
                        </div>
                        <span className="text-sm font-bold text-zinc-400">Hang Up</span>
                    </button>
                </div>
            </div>
        );
    }

    if (executingReminder && executingReminder.type === 'voice' && !status.state) {
        return (
            <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white p-8 font-sans">
                <div className="relative mb-12 flex items-center justify-center">
                    <div className="absolute w-48 h-48 bg-blue-500 rounded-full animate-ping opacity-20"></div>
                    <div className="w-32 h-32 bg-blue-600 rounded-full flex items-center justify-center relative z-10 shadow-2xl shadow-blue-500/50">
                        <PhoneCall size={48} strokeWidth={2} className="text-white" />
                    </div>
                </div>
                <h2 className="text-2xl text-zinc-400 font-medium tracking-wider uppercase mb-2 animate-pulse">Incoming Call</h2>
                <div className="mb-6 flex justify-center">
                    <CompanionLogo className="h-16 w-auto" textColor="#3399FF" eyeColor="#3399FF" />
                </div>
                <p className="text-zinc-500 mb-16 font-medium">Automated Appointment Check-in</p>
                
                <div className="flex flex-col items-center gap-8 mt-4 w-full max-w-sm justify-center">
                    <div className="flex gap-8">
                        <button onClick={() => respondReminder('confirm')} className="flex flex-col items-center gap-3 group">
                            <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center transition-transform group-hover:scale-105 active:scale-95 shadow-lg shadow-emerald-500/20">
                                <Phone size={32} className="text-white" />
                            </div>
                            <span className="text-sm font-bold text-zinc-400">Answer</span>
                        </button>
                        <button onClick={() => respondReminder('cancel')} className="flex flex-col items-center gap-3 group">
                            <div className="w-20 h-20 bg-rose-500 rounded-full flex items-center justify-center transition-transform group-hover:scale-105 active:scale-95 shadow-lg shadow-rose-500/20">
                                <X size={32} className="text-white" />
                            </div>
                            <span className="text-sm font-bold text-zinc-400">Decline</span>
                        </button>
                    </div>
                    
                    <button onClick={startSimulatedCall} className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600 rounded-3xl p-4 hover:scale-[1.02] active:scale-95 transition-all shadow flex items-center justify-center gap-4">
                        <PhoneCall size={24} />
                        <span className="text-xl font-medium">Simulate Example Phone Call</span>
                    </button>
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

                <div className="flex flex-col gap-6 w-full pt-12">
                    <button onClick={() => respondReminder('confirm')} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white border-2 border-emerald-400/50 rounded-3xl p-8 hover:scale-[1.02] active:scale-95 transition-all shadow-lg flex items-center justify-center gap-6">
                        <Check size={48} strokeWidth={4} />
                        <span className="text-3xl md:text-4xl font-bold tracking-tight">I can make it</span>
                    </button>

                    <button onClick={() => respondReminder('cancel')} className="w-full bg-rose-500 hover:bg-rose-600 text-white border-2 border-rose-400/50 rounded-3xl p-8 hover:scale-[1.02] active:scale-95 transition-all shadow-lg flex items-center justify-center gap-6">
                        <X size={48} strokeWidth={4} />
                        <span className="text-3xl md:text-4xl font-bold tracking-tight">I can't make it</span>
                    </button>
                    
                    <button onClick={startSimulatedCall} className="w-full mt-4 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600 rounded-3xl p-4 hover:scale-[1.02] active:scale-95 transition-all shadow flex items-center justify-center gap-4">
                        <PhoneCall size={24} />
                        <span className="text-xl font-medium">Simulate Example Phone Call</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
