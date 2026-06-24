# Hackathon 24-Hour POC Implementation Plan
**Project:** Keeping Sight InFocus (AMD Adherence Platform)
**Timeline:** 24 Hours (Build + Pitch Prep)
**Constraint Context:** Optimized for speed using AI coding tools. Focus entirely on the "demo path." Do not build features the judges won't see.

---

## 1. Architecture & Tech Stack (Built for Speed)
*   **Backend:** Node.js (Express) or Python (FastAPI). *Why: AI tools write boilerplate for these instantly.*
*   **Database:** Local JSON file (`mock_db.json`) or SQLite. *Why: Zero setup time, easy to manipulate for the demo.*
*   **Patient UI & Clinic Dashboard:** React (Vite) + Tailwind CSS. *Why: Tailwind is perfect for rapid, color-coded UI building.*
*   **Voice/Telephony:** Twilio Programmable Voice.
*   **LLM Engine:** OpenAI API (gpt-4o or gpt-4o-mini) or Gemini.
*   **Tunneling:** Ngrok (to expose local backend to Twilio).

---

## 2. Execution Timeline

### Phase 1: Foundation & Data Mocking (Hours 1 - 4)
**Goal:** Create the fake reality that your app will manage.
1.  **Initialize Monorepo:** Setup backend and frontend folders.
2.  **Create `mock_db.json`:** Design 3 specific patient personas to tell a story during the pitch:
    *   *Patient A (The Cold Start):* No history. Demonstrates the baseline learning plan.
    *   *Patient B (The Tech-Averse):* History of ignoring UI alerts, responds to voice. Demonstrates the LLM adapting modality.
    *   *Patient C (The Logistics Issue):* High risk due to distance. Demonstrates the Twilio voice agent booking a taxi.
3.  **Define Schema:** Include fields for `id`, `name`, `distance_to_clinic`, `appointment_history` (array of past attendance), `current_appointment`, `risk_score`, `current_plan`.

### Phase 2: The LLM Reasoning Engine (Hours 4 - 9)
**Goal:** Build the brain that generates Risk Scores and Reminder Plans.
1.  **The Prompt Engineering (Scoring Weights):** Create a robust System Prompt. 
    *   *Prompt Logic:* "You are a medical adherence algorithm. Analyze the patient JSON. Assign a `risk_score` (1-100) prioritizing past no-shows (heavy weight) and distance (medium weight). If they ignore UI alerts, shift the `recommended_plan` to Voice. Output ONLY valid JSON: `{ \"risk_score\": 85, \"recommended_plan\": [{\"days_before\": 1, \"type\": \"voice\"}] }`."
2.  **The Cold Start Logic:** Write a simple backend wrapper. `if (patient.history.length === 0) return { risk_score: 50, recommended_plan: "baseline_diverse_plan" } else return call_LLM(patient);`
3.  **API Endpoint:** Build `/api/evaluate-patients` to trigger this engine and update `mock_db.json`.

### Phase 3: Patient Interfaces (Hours 9 - 15)
**Goal:** Build the patient-facing touchpoints.
1.  **Patient Web App (UI Alert):** 
    *   Build a simple React route `/patient/:id`.
    *   Read the URL parameter, fetch the patient.
    *   Render full-screen background (Blue=Tomorrow, Yellow=Soon, Red=Overdue).
    *   Giant text + 2 massive buttons ("I can make it", "I can't make it").
    *   If "I can't make it" -> trigger backend endpoint `/api/trigger-voice`.
2.  **Voice Agent (Twilio):**
    *   Setup Twilio Webhook to hit `/api/voice-webhook`.
    *   Use Twilio TwiML `<Gather>` to capture speech.
    *   Pass speech to LLM. Prompt: *"You are an AI assistant for Ichilov Hospital. The patient cannot make their eye injection. Offer to book a cash-payment taxi."*
    *   Return LLM response as TwiML `<Say>`. (Keep it to 1-2 turns to avoid latency issues during the live pitch).

### Phase 4: Clinic Dashboard (Hours 15 - 19)
**Goal:** Build the UI the judges will actually look at while you present.
1.  **Dashboard View:** A clean table layout.
2.  **Key Columns:** Patient Name, Next Appointment, **Risk Score (with a visual progress bar)**, and **Active Plan (e.g., "AI Voice Call Scheduled")**.
3.  **The "Magic" Button:** Add a hidden "Simulate Engine" button that triggers the Phase 2 LLM Engine, allowing you to show the dashboard updating in real-time during the pitch.

### Phase 5: Demo Script & Pitch Prep (Hours 19 - 24)
**Goal:** De-risk the presentation. Do not code here unless fixing a demo-breaking bug.
1.  **Write the Script:** Map exactly what you will click and say. 
    *   *Example:* "Here is Patient B on the dashboard. They have a high risk score. Let's see what happens when they get a UI alert." -> *Switch to phone showing Red UI* -> *Click 'I can't make it'* -> *Phone rings immediately.*
2.  **Record a Backup:** Screen-record the flawless Twilio voice interaction. If the internet fails in the presentation hall, play the video.
3.  **Refine Pitch Deck:** Ensure the slides hit the judging criteria (20% Problem, 20% Innovation, 15% Feasibility). Emphasize that cash payments solve the logistical liability.

---

## 💡 Critical Hacks for 24-Hour Success
*   **Fake Time Passing:** Build an API endpoint `/api/time-travel` that changes the fake current date in the backend so you can instantly demonstrate the UI turning from Blue to Red.
*   **Fake the Uber:** When the Voice AI says "I booked the taxi," just update the Clinic Dashboard to say "Taxi Confirmed." Do not attempt to integrate a real mapping/taxi API.
*   **Leverage AI Generation:** Use Cursor, GitHub Copilot, or standard AI chats to generate the entire React Tailwind UI and the Twilio Express boilerplate. Do not write standard routing/UI code from scratch.
