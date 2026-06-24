const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');
const twilio = require('twilio');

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
            patient.risk_score = 50;
            patient.current_plan = "Baseline Diverse Plan (SMS, Email)";
            updatedPatients.push(patient);
            continue;
        }

        try {
            const promptText = `You are a medical adherence algorithm. Analyze the patient JSON:\n${JSON.stringify(patient, null, 2)}\n\nAssign a risk_score (1-100) prioritizing past no-shows (heavy weight) and distance (medium weight). If they ignore UI alerts, shift the recommended_plan to Voice. Output ONLY valid JSON: { "risk_score": 85, "recommended_plan": [{"days_before": 1, "type": "voice"}] }`;
            
            let responseText = "";
            if (process.env.GEMINI_API_KEY) {
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: promptText,
                });
                responseText = response.text;
            } else {
                // Mock response for hackathon speed
                let riskScore = 20;
                let recommendedPlan = "Standard SMS Reminders (3d, 1d)";
                
                if (patient.appointment_history.includes('no-show')) riskScore += 50;
                if (patient.distance_to_clinic > 40) riskScore += 20;
                
                if (patient.appointment_history.includes('ignored-alert')) {
                    recommendedPlan = "High Risk Escalation: Direct AI Voice Call (Mitigates past ignored SMS)";
                } else if (patient.distance_to_clinic > 40) {
                    recommendedPlan = "Logistics Focus: AI Voice Call to offer Taxi & Travel Assist";
                } else if (patient.appointment_history.length === 0) {
                    recommendedPlan = "Baseline Onboarding: SMS + Email with Wayfinding link";
                }
                
                responseText = JSON.stringify({
                    risk_score: riskScore,
                    recommended_plan: [{ type: recommendedPlan }]
                });
            }
            
            // Clean markdown json fences if any
            responseText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            const result = JSON.parse(responseText);
            
            patient.risk_score = result.risk_score;
            patient.current_plan = result.recommended_plan.map(p => p.type).join(', ');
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

// Twilio Voice Webhook
app.post('/api/voice-webhook', async (req, res) => {
    // This is the incoming call webhook from Twilio, or after a gather.
    const twiml = new twilio.twiml.VoiceResponse();
    
    const speechResult = req.body.SpeechResult;
    
    if (!speechResult) {
        const gather = twiml.gather({
            input: 'speech',
            action: '/api/voice-webhook',
            timeout: 5,
        });
        gather.say("Hello. I am the AI assistant for Ichilov Hospital. You indicated you cannot make your eye injection appointment. Can you tell me why?");
    } else {
        // Evaluate speech with LLM
        let responseText = "I have booked a cash-payment taxi for you. See you soon.";
        if (process.env.GEMINI_API_KEY) {
            const ai = new GoogleGenAI({});
            try {
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: `You are an AI assistant for Ichilov Hospital. The patient cannot make their eye injection. Their speech: "${speechResult}". Offer to book a cash-payment taxi. Be brief and conversational.`
                });
                responseText = response.text;
            } catch(e) {}
        }
        
        twiml.say(responseText);
        
        // Fake the Taxi update
        if (responseText.toLowerCase().includes("taxi")) {
             const db = getDB();
             // Just updating patient 3 for demo, or assuming a phone number match in reality
             const patient = db.patients.find(p => p.name.includes("Logistics Issue"));
             if (patient) {
                 patient.current_plan = "Taxi Confirmed";
                 saveDB(db);
             }
        }
    }
    
    res.type('text/xml');
    res.send(twiml.toString());
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
});
