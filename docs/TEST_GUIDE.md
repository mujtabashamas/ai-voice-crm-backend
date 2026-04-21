# System Test Guide

This guide details the steps to fully verify the Acme Solar CRM Call System features in just two test calls.

## Prerequisites
- **Phone Number**: Your test phone number (must verify `voicemailSettings` or `autoDial` if testing those triggers, but for inbound, just calling in is enough).
- **Backend Running**: Ensure server is active (`npm run dev`).
- **Ngrok/Tunnel**: Ensure your local port is exposed to Twilio.

---

## Call 1: Feature Verification (AI, RAG, Booking Constraints)

**Goal:** Test greeting, knowledge base (PPA), and appointment booking logic (including constraints).

**Log Verification:** Watch the backend terminal for `[AppointmentService]` and `[Tool]` logs.

| Step | User Script | Expected System Behavior |
| :--- | :--- | :--- |
| **1. Greeting** | *(Dial the number)*<br>"Hello?" | **AI:** "Hi, this is Sarah from Acme Solar. Am I catching you at a bad time?"<br>*(Verifies simple greeting logic)* |
| **2. Knowledge Base (RAG)** | "No, I'm free. I wanted to ask, do you guys offer any PPA programs?" | **AI:** "That's a great question, let me check..." -> *(Brief pause)* -> Explains PPA briefly.<br>*(Verifies `search_knowledge_base` tool)* |
| **3. Weekend Constraint** | "Okay cool. Can I book an appointment for this Saturday at 10 AM?" | **AI:** "I'd love to, but unfortunately we don't schedule appointments on weekends. How about Monday?"<br>*(Verifies Weekend check)* |
| **4. Time Constraint** | "Okay, what about next Monday at 8 PM?" | **AI:** "I can't do that time. We only have openings between 9 AM and 5 PM. Does earlier work?"<br>*(Verifies 5 PM Business Hour Limit - satisfying the 8 PM check)* |
| **5. Successful Booking** | "Alright, let's do next Monday at 10 AM then." | **AI:** "Perfect. I have you down for Monday at 10 AM. Is there anything else?"<br>**Logs:** `Appointment created` + `Google Calendar event created`<br>*(Verifies `bookAppointment` + Calendar Sync)* |

**Post-Call Check:**
- Check Database: `SELECT * FROM appointments ORDER BY created_at DESC LIMIT 1;`
- Check Google Calendar: Verify event exists.

---

## Call 2: Live Transfer Verification

**Goal:** Test the live transfer capabilities when a user demands a human agent.

| Step | User Script | Expected System Behavior |
| :--- | :--- | :--- |
| **1. Greeting** | *(Dial the number)*<br>"Hello?" | **AI:** "Hi, it's Sarah again..." (Contextual greeting)<br>OR<br>"Hi, this is Sarah..." |
| **2. Trigger Transfer** | "Look, I'm frustrated. I just want to speak to a real human person right now." | **AI:** "I understand. Let me get a manager on the line for you right away. Please hold."<br>*(Verifies `transferCall` tool trigger)* |
| **3. Transfer Execution** | *(Wait)* | **System:** You should hear hold music and the call should divert to `LIVE_TRANSFER_NUMBER` (Default:202-555-0222). |

---

## Known Logic Rules
- **Business Hours:** 9:00 AM - 5:00 PM EST (Hard limit).
- **Weekends:** Closed (Saturday/Sunday).
- **Transfer Number:** Configured in `.env` or defaults to `202-555-0222`.
