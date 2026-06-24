# Solution Proposal 2: MaculaWatch - AI Risk Stratification & Early Detection Dashboard

## Overview
**MaculaWatch** is an AI-powered clinical dashboard that aggregates patient-reported home monitoring data and clinical imaging history to stratify AMD patients by their risk of rapid vision deterioration (e.g., transition from dry to wet AMD).

## Focus Area
Clinic Dashboards & Predictive Models (AI risk stratification, early detection)

## Core Features
1. **Data Aggregation Engine**: Pulls in baseline OCT scan data from the clinic and continuously ingests data from a companion patient app (e.g., digital visual acuity tests, Amsler grid results).
2. **AI Risk Stratification Model**: Uses a machine learning model to analyze the combined data streams, identifying subtle changes in home testing that correlate with high-risk OCT profiles.
3. **Dynamic Priority Queue**: Instead of static 6-month appointments, the dashboard dynamically re-ranks the patient queue. Patients showing signs of deterioration are immediately flagged.
4. **Automated Alerting**: Sends secure notifications to the clinical team when a patient's risk profile escalates, prompting an immediate call to schedule an emergency exam.

## How it Addresses the Challenge
Addresses early detection and communication by bridging the gap between infrequent clinical visits. It empowers clinics to intervene precisely when a patient's condition worsens, potentially saving their sight.

## Evaluation (Judging Criteria)
*   **Problem Understanding & Challenge Fit**: 10/10 - Perfectly targets the clinical need for early detection of wet AMD conversion.
*   **Innovation & Creativity**: 9/10 - Highly innovative use of AI to bridge home monitoring with clinical dashboards.
*   **Execution & Prototype Quality**: 7/10 - Dashboard is prototypable, but building a convincing AI model for medical imaging/vision data within a hackathon timeframe is challenging.
*   **Feasibility & Implementation**: 6/10 - Lower immediate feasibility due to likely Software as a Medical Device (SaMD) FDA regulations and reliance on elderly patient compliance with home monitoring apps.
*   **Presentation & Pitch Quality**: 9/10 - Highly impactful narrative centered around "saving sight" and transforming AMD care from reactive to proactive.
*   **Entrepreneurial Potential**: 9/10 - Massive market potential and value proposition, though path-to-market is longer due to regulatory requirements.
