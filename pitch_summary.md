# Keeping Sight InFocus: Pitch & Demo Summary

This document serves as the comprehensive guide for the pitch team, presentation designers, and demo engineers. It synthesizes the entire application concept, value proposition, and implementation strategy into a cohesive narrative for the hackathon presentation.

---

## 1. Application Overview
**Keeping Sight InFocus** is an AI-driven, predictive adherence platform designed specifically for elderly patients with Age-Related Macular Degeneration (AMD). It functions as an autonomous "medical concierge" that predicts which patients are likely to miss critical eye injections, proactively reaches out to them using accessible interfaces (full-screen color UI or conversational voice AI), and automatically resolves logistical blockers (like booking a taxi) to ensure they attend their appointments.

## 2. Target Users & The Problem
### The Problem
Patients with Wet AMD require regular eye injections (often every 4-8 weeks). Missing or delaying an appointment by even a short period allows fluid to build up in the retina, leading to **irreversible vision loss**. Despite this, no-show rates are high due to:
*   Cognitive decline or forgetfulness.
*   Lack of transportation.
*   Low tech-literacy and poor vision, making standard SMS links or app notifications useless.

### The Users
1.  **The Patient (Elderly, Visually Impaired):** Needs a "zero-friction" interface that accommodates failing eyesight and requires no technical know-how.
2.  **The Clinic/Hospital (Ichilov):** Needs an automated way to reduce no-shows without burdening the administrative staff with manual phone calls.

## 3. Core Features & Differentiators
*   **Predictive Risk Engine:** The app ingests patient data (distance to clinic, past attendance, commuting options) to calculate a dynamic **No-Show Risk Score**.
*   **Adaptive Learning:** The system learns *how* a patient responds best. It tracks whether a patient attends more often when prompted by voice calls vs. visual alerts, and adjusts the frequency and timing of future reminders accordingly.
*   **Accessible "Zero-Friction" UI:** A full-screen, color-coded visual alert system (Blue = Tomorrow, Yellow = Soon, Red = Overdue/Danger) with massive text and two massive buttons: *"I can make it"* and *"I can't make it"*.
*   **Conversational Voice AI:** A natural-language phone agent that negotiates logistics. If a patient clicks *"I can't make it,"* the AI calls them, identifies the blocker (e.g., "I don't have a ride"), and resolves it.
*   **Autonomous Logistics:** The AI can autonomously order a local taxi to the patient's house (utilizing cash payments to bypass credit card friction for the elderly).

## 4. Value Proposition & Business Impact
*   **For the Patient:** Prevents irreversible blindness by removing the friction of attending appointments.
*   **For the Hospital:** Massive ROI. Missed high-margin procedures (like intravitreal injections) cost clinics millions annually. By recovering just a small percentage of no-shows, the software instantly pays for itself.
*   **For the Staff:** Automates the grueling administrative work of triage and follow-up calls, acting as a tireless digital receptionist.

## 5. Key Workflows & User Journey
1.  **The Cold Start:** A new patient is enrolled. The engine assigns a diverse "baseline plan" (mix of UI alerts and voice calls) to gather data on what works best for them.
2.  **The Escalation:** A patient is supposed to go to the clinic next week.
    *   *Step 1:* Their phone screen turns bright Yellow with giant text.
    *   *Step 2:* They click "I can't make it."
    *   *Step 3:* The Twilio Voice AI immediately calls them.
    *   *Step 4:* The patient says they don't have a ride. The AI books a cash-payment taxi for the day of the appointment.
3.  **The Clinic View:** The doctor checks the Clinic Dashboard. The patient's status updates in real-time from *High Risk* to *Resolved: Taxi Booked*.

## 6. Technical Details for Demo Planning
*   **Mock the Data (Crucial):** Do not attempt to build real hospital EHR integrations or LLM parsing of unstructured medical notes for the demo. Hardcode a mock JSON database with 3 distinct patient personas.
*   **The "Magic Moment":** The demo must climax with the AI Voice interaction. Have the presenter hold a phone to the microphone, showing the Red/Yellow UI, click "I can't make it," and let the audience hear the AI call and negotiate the taxi.
*   **Time Travel:** Build a hidden "Simulate Engine" button into the dashboard so you can instantly advance time to show how the system reacts (e.g., colors changing from Blue to Red, risk scores updating).

## 7. Likely Objections & Risks (Prepare to Defend)
*   **Objection 1: App Distribution.** *How do you get an 80-year-old to install an app to see the colors?*
    *   *Defense:* The clinic installs a Progressive Web App (PWA) directly onto the patient's phone during their in-person onboarding, or it is delivered via an SMS web link.
*   **Objection 2: Payment Friction.** *How does the patient pay for the taxi?*
    *   *Defense:* We utilize local taxi networks that accept cash to bypass the massive friction of capturing credit card info from the elderly over an AI phone call.
*   **Objection 3: Medical Liability.** *What if the AI hallucinates the wrong date?*
    *   *Defense:* The LLM operates strictly as a logistical reasoning engine bounded by strict prompt guardrails. It pulls dates from a structured database, not from generative guessing. If the patient expresses confusion, the system immediately routes the call to a human.

## 8. Storytelling & Presentation Positioning
*   **The Hook:** Start with a stark statistic about blindness caused by missed AMD follow-ups. Paint a picture of a patient who *wants* to go but is blocked by a simple logistical failure (no ride, forgot the day).
*   **The "Aha" Moment:** Contrast tiny, unreadable SMS appointment reminders with your massive, color-coded, full-screen UI and human-like voice agent. Emphasize *Empathy in Design*.
*   **The Closer:** Highlight that you aren't just solving a medical problem; you are solving an enterprise revenue problem. "We save sight, and we save the hospital's bottom line."

---
*Note on Missing Context: The exact formula for calculating the "Risk Score" is currently unspecified. For the hackathon, it is assumed the team will hardcode a simple heuristic (e.g., heavily weighting past no-shows) driven by an LLM prompt.*
