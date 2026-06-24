# Autonomous Implementation Prompt: Keeping Sight InFocus POC

**Instructions for the AI Harness (Codex / Claude Code):**

Please execute this prompt using the `/goal` command or equivalent autonomous mode. Do not stop until the entire Minimal Viable Product (MVP) described below is fully functional. 

## 1. Prerequisites & Skill Loading
Before beginning implementation, please review the list of installed and available agent skills in your environment. Determine which skills are best suited for executing an implementation plan autonomously, optionally dispatching parallel subagents, and finding the latest documentation (e.g., for Twilio Programmable Voice, Vite, and Tailwind CSS). Load and read these skills using your available tools to ensure you are equipped with the optimal workflows for this task.

---

## 2. Phase 1: Foundation & Fake Data Generation
1. **Initialize Monorepo:** Set up a root folder with two subdirectories: `frontend/` (React via Vite + Tailwind CSS) and `backend/` (Node.js + Express).
2. **Generate Fake Database:** Create `backend/mock_db.json`. 
   Generate 3 specific patient personas using the schema below:
   * **Patient A (The Cold Start):** No appointment history.
   * **Patient B (The Tech-Averse):** History of ignoring UI alerts ("no-show" and "ignored-alert").
   * **Patient C (The Logistics Issue):** High risk due to living far from the clinic (`distance_to_clinic` > 40 miles).

   **Data Schema:**
   ```json
   {
     "patients": [
       {
         "id": "string",
         "name": "string",
         "distance_to_clinic": "number",
         "appointment_history": ["attended", "no-show", "ignored-alert"],
         "current_appointment": "ISO 8601 Date String (Set some to tomorrow, some to 3 days out)",
         "risk_score": 0,
         "current_plan": "string"
       }
     ]
   }
   ```

---

## 3. Phase 2: The LLM Reasoning Engine (Backend)
1. Set up the **Express server** in `backend/`.
2. Create an endpoint **`/api/evaluate-patients`**.
3. **Implement LLM Engine:** Write a function that connects to OpenAI/Gemini. 
   * **System Prompt:** "You are a medical adherence algorithm. Analyze the patient JSON. Assign a `risk_score` (1-100) prioritizing past no-shows (heavy weight) and distance (medium weight). If they ignore UI alerts, shift the `recommended_plan` to Voice. Output ONLY valid JSON: `{ \"risk_score\": 85, \"recommended_plan\": [{\"days_before\": 1, \"type\": \"voice\"}] }`."
4. **Cold Start Fallback:** Wrap the LLM call. If `patient.appointment_history.length === 0`, return a default score (e.g., 50) and a "baseline_diverse_plan" without calling the LLM.

---

## 4. Phase 3: Patient Interfaces
1. **Patient Web App (Frontend):** 
   * Build a React route `/patient/:id`. Fetch patient data from the backend.
   * Render a full-screen background that reacts to the appointment date: **Blue** = Tomorrow, **Yellow** = Soon, **Red** = Overdue/Today.
   * Display giant text + 2 massive buttons: "I can make it" and "I can't make it".
   * If "I can't make it" is clicked, trigger backend endpoint `/api/trigger-voice`.
2. **Voice Agent Webhook (Backend):**
   * Create an endpoint `/api/voice-webhook` for Twilio to hit.
   * Return TwiML `<Gather>` to capture user speech.
   * Pass the speech to the LLM with the prompt: *"You are an AI assistant for Ichilov Hospital. The patient cannot make their eye injection. Offer to book a cash-payment taxi."*
   * Return the LLM response as TwiML `<Say>`.

---

## 5. Phase 4: Clinic Dashboard
1. **Dashboard UI (Frontend):** 
   * Build a clean table layout at the root route `/` or `/dashboard`.
   * Columns: Patient Name, Next Appointment, Risk Score (include a visual Tailwind progress bar), and Active Plan.
2. **Magic Button:** Add a hidden or subtle "Simulate Engine" button that triggers `/api/evaluate-patients` to update the dashboard dynamically.

---

## 6. Critical Hacks (Mandatory)
* **Time Travel Endpoint:** Create `/api/time-travel` in the backend to globally offset the server's "current date". This is crucial to demonstrate the UI background turning from Blue to Red during the live pitch.
* **Fake the Taxi:** When the Voice AI says "I booked the taxi," do not integrate an external API. Simply update the patient's `current_plan` in `mock_db.json` to "Taxi Confirmed".

Please proceed sequentially. If you run into blockers, use your tools to find workarounds, but prioritize speed and the "demo path". Let me know when the application is fully running locally!
