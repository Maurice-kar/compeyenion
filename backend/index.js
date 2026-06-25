require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');


const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let timeOffsetMs = 0;
const dbPath = path.join(__dirname, 'mock_db.json');

function getDB() {
    return JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
}

function saveDB(data) {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

function getCurrentDate() {
    return new Date(Date.now() + timeOffsetMs);
}

// Time Travel Endpoint
app.post('/api/time-travel', (req, res) => {
    const { offsetDays } = req.body;
    if (offsetDays !== undefined) {
        timeOffsetMs = offsetDays * 24 * 60 * 60 * 1000;
        res.json({ success: true, currentDate: getCurrentDate() });
    } else {
        res.status(400).json({ error: "Missing offsetDays" });
    }
});

app.get('/api/patients', (req, res) => {
    res.json(getDB().patients);
});

app.get('/api/patient/:id', (req, res) => {
    const db = getDB();
    const patient = db.patients.find(p => p.id === req.params.id);
    if (patient) {
        res.json({ patient, currentDate: getCurrentDate() });
    } else {
        res.status(404).json({ error: "Patient not found" });
    }
});

// Evaluate Patients Endpoint
app.post('/api/evaluate-patients', async (req, res) => {
    const db = getDB();
    const updatedPatients = [];

    // Assuming process.env.GEMINI_API_KEY is set or mocked
    const ai = new GoogleGenAI({}); 

    for (const patient of db.patients) {
        if (patient.appointment_history.length === 0) {
            patient.risk_score = 30;
            patient.reminder_plan = [
                { days_before: 7, type: "push" },
                { days_before: 3, type: "push" },
                { days_before: 1, type: "push" }
            ];
            patient.rationale = "Cold start. Using standard multi-channel engagement to establish behavioral baseline.";
            updatedPatients.push(patient);
            continue;
        }

        try {
            const promptText = `You are a medical adherence algorithm. Analyze the patient JSON which includes their history, missed/delayed appointments, reasons, and past reminder types/frequencies and their success:
${JSON.stringify(patient, null, 2)}

Output a JSON object containing: 'risk_score' (1-100, likelihood of missing), 'reminder_plan' (array of objects with 'days_before' and 'type'), 'optimal_reschedule_time' (string like "09:00 AM" or "14:00 PM" when they are most likely to answer a call), and 'rationale' (a short summary of how the plan was generated based on past successes/failures). Output ONLY valid JSON.`;
            
            let responseText = "";
            if (process.env.GEMINI_API_KEY) {
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: promptText,
                });
                responseText = response.text;
            } else {
                // Mock response for hackathon speed
                let riskScore = 15;
                let reminderPlan = [];
                let rationale = "";
                let optimalTime = "10:00 AM";
                
                const missedCount = patient.appointment_history.filter(h => h.status === 'missed').length;
                const attendedCount = patient.appointment_history.filter(h => h.status === 'attended').length;
                const hasMissedIgnored = patient.appointment_history.some(h => h.status === 'missed' && h.reason && h.reason.includes('vision'));
                const hasMissedTransport = patient.appointment_history.some(h => h.status === 'missed' && h.reason && h.reason.includes('transport'));
                const hasMissedForgot = patient.appointment_history.some(h => h.status === 'missed' && h.reason && (h.reason.includes('forgot') || h.reason.includes('memory')));
                const hasMissedWeather = patient.appointment_history.some(h => h.status === 'missed' && h.reason && h.reason.includes('weather'));
                const hasMissedCaregiver = patient.appointment_history.some(h => h.status === 'missed' && h.reason && h.reason.includes('caregiver'));
                const hasMissedIllness = patient.appointment_history.some(h => h.status === 'missed' && h.reason && (h.reason.includes('illness') || h.reason.includes('unwell')));
                const hasMissedCost = patient.appointment_history.some(h => h.status === 'missed' && h.reason && h.reason.includes('cost'));
                const hasMissedAnxiety = patient.appointment_history.some(h => h.status === 'missed' && h.reason && h.reason.includes('anxiety'));
                
                if (patient.appointment_history.length === 0) {
                    riskScore = 40;
                    optimalTime = "12:00 PM";
                    reminderPlan = [
                        { days_before: 7, time: "10:00 AM", type: "voice" },
                        { days_before: 3, time: "10:00 AM", type: "voice" },
                        { days_before: 1, time: "09:00 AM", type: "app" }
                    ];
                    rationale = "New AMD patient. Establishing baseline via Voice.";
                } else if (hasMissedTransport || patient.distance_to_clinic > 40) {
                    riskScore = 85 + (missedCount * 5);
                    optimalTime = "09:00 AM";
                    reminderPlan = [
                        { days_before: 7, time: "09:00 AM", type: "voice" },
                        { days_before: 3, time: "14:00 PM", type: "voice" },
                        { days_before: 1, time: "09:00 AM", type: "app" }
                    ];
                    rationale = "Transport risk. Calling early to arrange transit.";
                } else if (hasMissedAnxiety) {
                    riskScore = 75;
                    optimalTime = "14:00 PM";
                    reminderPlan = [
                        { days_before: 5, time: "10:00 AM", type: "voice" },
                        { days_before: 2, time: "10:00 AM", type: "voice" }
                    ];
                    rationale = "Anxiety regarding injections. Soft-touch check-ins.";
                } else if (hasMissedCost) {
                    riskScore = 80;
                    optimalTime = "15:00 PM";
                    reminderPlan = [
                        { days_before: 7, time: "11:00 AM", type: "voice" },
                        { days_before: 3, time: "15:00 PM", type: "voice" }
                    ];
                    rationale = "Cost concerns. Calling to link Medicare aid.";
                } else if (hasMissedCaregiver) {
                    riskScore = 65;
                    optimalTime = "18:30 PM";
                    reminderPlan = [
                        { days_before: 5, time: "12:00 PM", type: "app" },
                        { days_before: 2, time: "17:00 PM", type: "voice" }
                    ];
                    rationale = "Caregiver conflict. Evening call to coordinate family.";
                } else if (hasMissedIllness) {
                    riskScore = 55;
                    optimalTime = "11:00 AM";
                    reminderPlan = [
                        { days_before: 3, time: "10:00 AM", type: "voice" },
                        { days_before: 1, time: "10:00 AM", type: "voice" }
                    ];
                    rationale = "Illness history. Calling to confirm wellness.";
                } else if (hasMissedWeather) {
                    riskScore = 70;
                    optimalTime = "10:00 AM";
                    reminderPlan = [
                        { days_before: 7, time: "09:00 AM", type: "voice" },
                        { days_before: 2, time: "10:00 AM", type: "voice" }
                    ];
                    rationale = "Weather/fall risk. Pre-emptive transit check.";
                } else if (hasMissedIgnored) {
                    riskScore = 80;
                    optimalTime = "16:00 PM";
                    reminderPlan = [
                        { days_before: 3, time: "11:00 AM", type: "voice" },
                        { days_before: 1, time: "09:00 AM", type: "voice" },
                        { days_before: 1, time: "16:00 PM", type: "voice" }
                    ];
                    rationale = "Vision impairment (ignores App). Shifted entirely to Voice.";
                } else if (hasMissedForgot) {
                    riskScore = 60;
                    optimalTime = "09:00 AM";
                    reminderPlan = [
                        { days_before: 7, time: "09:00 AM", type: "voice" },
                        { days_before: 3, time: "09:00 AM", type: "voice" },
                        { days_before: 1, time: "08:00 AM", type: "voice" }
                    ];
                    rationale = "Memory issues. Max frequency Voice confirmation.";
                } else if (missedCount > 0) {
                    riskScore = 55 + (missedCount * 12);
                    if (riskScore > 99) riskScore = 95;
                    optimalTime = "13:00 PM";
                    reminderPlan = [
                        { days_before: 3, time: "10:00 AM", type: "app" },
                        { days_before: 1, time: "18:00 PM", type: "voice" }
                    ];
                    rationale = "History of no-shows. Direct call to secure commitment.";
                } else {
                    riskScore = 15;
                    optimalTime = "10:00 AM";
                    reminderPlan = [
                        { days_before: 3, time: "10:00 AM", type: "voice" }
                    ];
                    rationale = "Perfect attendance. Low-friction single reminder.";
                }
                
                responseText = JSON.stringify({
                    risk_score: riskScore > 99 ? 99 : riskScore,
                    reminder_plan: reminderPlan,
                    optimal_reschedule_time: optimalTime,
                    rationale: rationale
                });
            }
            
            // Clean markdown json fences if any
            responseText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            const result = JSON.parse(responseText);
            
            let schedule_status = "blue";
            let days_behind = 0;
            let latestMissedDate = null;
            for (let i = patient.appointment_history.length - 1; i >= 0; i--) {
                if (patient.appointment_history[i].status === 'missed') {
                    latestMissedDate = new Date(patient.appointment_history[i].date);
                    break;
                }
            }
            if (latestMissedDate) {
                const rawDaysBehind = (getCurrentDate() - latestMissedDate) / (1000 * 60 * 60 * 24);
                days_behind = Math.max(1, Math.floor(rawDaysBehind));
                if (days_behind < 7) {
                    schedule_status = "yellow";
                    result.rationale += " <1wk overdue: AI gently pushing rebooking.";
                } else {
                    schedule_status = "red";
                    result.rationale += " >=1wk overdue: AI using elevated urgency.";
                }
            } else {
                result.rationale += " On schedule: Friendly tone.";
            }

            patient.risk_score = result.risk_score;
            patient.reminder_plan = result.reminder_plan;
            patient.optimal_reschedule_time = result.optimal_reschedule_time || "10:00 AM";
            patient.rationale = result.rationale;
            patient.current_plan = patient.current_plan || "";
            patient.schedule_status = schedule_status;
            patient.days_behind = days_behind;
        } catch (e) {
            console.error("Error evaluating patient", patient.id, e);
        }
        updatedPatients.push(patient);
    }

    saveDB({ patients: updatedPatients });
    res.json({ success: true, patients: updatedPatients });
});

// Trigger Voice (called by frontend when "I can't make it" is clicked)
app.post('/api/trigger-voice', (req, res) => {
    const { patientId } = req.body;
    const db = getDB();
    const patient = db.patients.find(p => p.id === patientId);
    if (patient) {
        patient.current_plan = "Initiating Voice AI...";
        saveDB(db);
        // In reality, this would trigger a Twilio call. We simulate it returning success.
        res.json({ success: true, message: "Voice AI Triggered" });
    } else {
        res.status(404).json({ error: "Patient not found" });
    }
});

app.post('/api/respond-reminder', (req, res) => {
    const { patientId, response } = req.body;
    const db = getDB();
    const patient = db.patients.find(p => p.id === patientId);
    if (!patient) return res.status(404).json({ error: "Patient not found" });

    if (response === 'confirm') {
        patient.current_plan = "Confirmed via App. Continuing with remaining scheduled reminders.";
        // Do not clear reminder_plan, keep it intact for elderly patients
        saveDB(db);
        res.json({ success: true, callTriggered: false });
    } else if (response === 'cancel') {
        // Cancel the remaining reminders for the OLD appointment
        // We schedule an AI call at their best time to reschedule
        const bestTime = patient.optimal_reschedule_time || "10:00 AM"; 
        patient.reminder_plan = [{
            days_before: 0,
            time: bestTime,
            type: "voice",
            purpose: "reschedule"
        }];

        const cancelledDate = patient.upcoming_appointments.shift();
        patient.appointment_history.push({
            status: "missed",
            reason: "cancelled-via-app",
            date: cancelledDate,
            reminders: []
        });

        // Schedule new appointment date 7 days from cancelled date
        const oldDateObj = new Date(cancelledDate);
        const newDateObj = new Date(oldDateObj.getTime() + 7 * 24 * 60 * 60 * 1000);
        patient.upcoming_appointments.unshift(newDateObj.toISOString());

        // Push all following appointments to be 1 month apart
        for (let i = 1; i < patient.upcoming_appointments.length; i++) {
            const prevDate = new Date(patient.upcoming_appointments[i-1]);
            const nextDate = new Date(prevDate);
            nextDate.setMonth(nextDate.getMonth() + 1);
            patient.upcoming_appointments[i] = nextDate.toISOString();
        }

        patient.current_plan = `Reschedule AI Call queued for optimal time (${bestTime}).`;
        saveDB(db);
        res.json({ success: true, callTriggered: false, optimalTime: bestTime });
    } else {
        res.status(400).json({ error: "Invalid response" });
    }
});

// Provide API key for frontend Gemini Live API WebSocket
app.get('/api/gemini-key', (req, res) => {
    res.json({ key: process.env.GEMINI_API_KEY || '' });
});

app.post('/api/call-summary', async (req, res) => {
    const { patientId, summary, outcome, needs_ride } = req.body;
    const db = getDB();
    const patient = db.patients.find(p => p.id === patientId);
    if (!patient) return res.status(404).json({ error: "Patient not found" });

    patient.current_plan = `AI Call Summary: ${summary}`;
    
    if (outcome === 'cancelled' || outcome === 'rescheduled') {
        const bestTime = patient.optimal_reschedule_time || "10:00 AM"; 
        patient.reminder_plan = [{
            days_before: 0,
            time: bestTime,
            type: "voice",
            purpose: "reschedule"
        }];

        const cancelledDate = patient.upcoming_appointments.shift();
        patient.appointment_history.push({
            status: "missed",
            reason: summary,
            date: cancelledDate,
            reminders: []
        });

        const oldDateObj = new Date(cancelledDate);
        const newDateObj = new Date(oldDateObj.getTime() + 7 * 24 * 60 * 60 * 1000);
        patient.upcoming_appointments.unshift(newDateObj.toISOString());

        for (let i = 1; i < patient.upcoming_appointments.length; i++) {
            const prevDate = new Date(patient.upcoming_appointments[i-1]);
            const nextDate = new Date(prevDate);
            nextDate.setMonth(nextDate.getMonth() + 1);
            patient.upcoming_appointments[i] = nextDate.toISOString();
        }
    } else {
        patient.current_plan += " - Appointment Confirmed.";
    }

    if (needs_ride) {
        patient.current_plan += " - Transportation Arranged.";
    }

    saveDB(db);

    try {
        await fetch(`http://localhost:${PORT}/api/evaluate-patients`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (e) {
        console.error("Failed to reevaluate after call summary", e);
    }

    res.json({ success: true, optimalTime: patient.optimal_reschedule_time });
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
});
