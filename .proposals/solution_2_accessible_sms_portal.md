# Solution 2: Accessible "One-Tap" SMS Web Portal

## Overview
A hyper-accessible, Progressive Web App (PWA) portal delivered via SMS links. Clinics send an SMS with a unique secure link to the patient. Clicking the link opens a web interface specifically designed for severe visual impairment.

## Key Features
- **Frictionless Access:** No app installation required; secure, passwordless entry via SMS links.
- **Extreme High-Contrast & Large Typography:** Interface relies on massive touch targets, distinct contrasting colors (e.g., yellow on black), and screen-reader compatibility.
- **"One-Tap" Interactions:** Complex forms are replaced with single, massive buttons to "Confirm Appointment" or "Request Call to Reschedule".
- **Digital Amsler Grid Integration:** A simple, high-contrast digital grid that patients can look at, with a single button to tap if they notice distortions.

## Analysis
While a web portal is a standard approach, designing one exclusively around the extreme visual constraints of AMD is a solid incremental improvement. It solves the issue of patients getting lost in complex patient portals. However, it still relies on the patient being able to read the initial SMS and accurately tap the screen, which remains challenging for advanced AMD cases.
