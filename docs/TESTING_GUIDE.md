# Acme Solar CRM - Complete Backend Testing Guide

## Prerequisites

1. **Server running**: `pnpm dev`
2. **Environment variables set** in `.env`:
   - `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`
   - `RESEND_API_KEY`, `EMAIL_FROM`
   - `OPENAI_API_KEY`
   - `PUBLIC_URL` (your ngrok or public URL)
   - `QUEUE_SMS_ENABLED=true` (set to `false` to disable ALL SMS)
   - `QUEUE_VOICE_ENABLED=true` (set to `false` to disable ALL calls)
3. **Supabase database accessible**

---

## Template Usage Summary

| Template | Service | Method/Location |
|----------|---------|-----------------|
| `AI_SYSTEM_PROMPT_INITIAL_CALL` | socket.service.js | Line 33 (imported) |
| `AI_SYSTEM_PROMPT_FOLLOWUP_90_DAY` | socket.service.js | Line 1040 (90-day trigger) |
| `SMS_HOT_LEAD_WELCOME` | sms.service.js | `sendHotLeadWelcome()` |
| `SMS_APPOINTMENT_CONFIRMATION` | sms.service.js | `sendAppointmentConfirmation()` |
| `SMS_MISSED_CALL_FOLLOWUP` | sms.service.js | `sendMissedCallFollowup()` |
| `SMS_APPOINTMENT_REMINDER_24H/1H` | queue.service.js | Line 429 (automated_reminder) |
| `SMS_FOLLOWUP_90_DAY` | queue.service.js | Line 445 (followup_90_day) |
| `EMAIL_COLD_LEAD_SUBJECT/HTML` | email.service.js | `sendColdLeadEmail()` |
| `EMAIL_APPOINTMENT_REMINDER_*` | queue.service.js | Line 333 (automated_reminder) |

---

## Test 1: Cold Lead Import ✅ VERIFIED

**Steps:**
1. Create a test CSV:
   ```csv
   name,phone,email,source
   Test Cold,+12025551234,cold@test.com,csv
   ```
2. POST to `/api/leads/bulk` OR use frontend upload

**Expected:**
- Lead created with `type: 'cold'`
- 1 email task in `communication_tasks` table
- NO SMS or voice task (cold leads only get email)

**Verify:**
```sql
SELECT * FROM leads WHERE email = 'cold@test.com';
SELECT * FROM communication_tasks WHERE lead_id = '<lead_id>';
```

---

## Test 2: Hot Lead Creation ✅ VERIFIED

**Steps:**
```bash
curl -X POST http://localhost:3000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Hot","phone":"+12025551234","email":"hot@test.com","type":"hot"}'
```

**Expected:**
- Lead created with `type: 'hot'`
- 3 tasks created: email, sms, voice

**Verify:**
```sql
SELECT * FROM communication_tasks WHERE lead_id = '<lead_id>';
-- Should show 3 tasks
```

---

## ⚡ Power User: Hacking Time (Skip the Wait)

If Quiet Hours moved your call to tomorrow, or you want to trigger a redial/90-day task immediately:

**1. Force specific task to run NOW:**
```sql
UPDATE communication_tasks 
SET scheduled_at = NOW() 
WHERE lead_id = '<lead_id>' AND status = 'pending';
```

**2. Force 90-Day Scheduler to pick up a lead:**
```sql
UPDATE leads 
SET created_at = NOW() - INTERVAL '91 days', status = 'declined' 
WHERE id = '<lead_id>';
```
*After running this, wait 30s for the scheduler to run.*

---

---

## Test 3: Voice Call System

**Steps:**
```bash
curl -X POST http://localhost:3000/api/test/call \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber":"+1YOUR_REAL_PHONE"}'
```

**Expected:**
- Phone rings
- AI greets with: "Hi, this is Sarah from Acme Solar. Am I catching you at a bad time?"
- AI attempts to book appointment

**Server Logs to Check:**
```
[Voice] Initiating call
[OPENAI] Sending session.update
[STATE] Lead ID set to: ...
```

---

## Test 4: SMS Queue (requires QUEUE_SMS_ENABLED=true) ✅ VERIFIED

**Steps:**
1. Create a hot lead (Test 2)
2. Wait for scheduler (30 sec)

**Expected:**
- SMS sent using `SMS_HOT_LEAD_WELCOME` template
- Log: `[QueueService] Sent hot lead welcome SMS`

**Verify:**
```sql
SELECT * FROM sms_logs WHERE lead_id = '<lead_id>';
```

---

## Test 5: Email Queue & Cold Lead Conversion ✅ VERIFIED

**Steps:**
1. Create a cold lead (Test 1)
2. Wait for scheduler (30 sec)
3. Click the link in the email (simulates conversion)

**Expected:**
- Email sent using `EMAIL_COLD_LEAD_HTML` template
- Lead status updates to 'hot' (if configured)
- New task queue generated (Email, SMS, Voice)

**Verify:**
```sql
SELECT * FROM email_logs WHERE lead_id = '<lead_id>';
SELECT type FROM leads WHERE id = '<lead_id>';
```

---

## Test 6: Appointment Reminders ✅ VERIFIED

**Steps:**
1. Insert a test appointment:
   ```sql
   INSERT INTO appointments (lead_id, scheduled_time, status)
   VALUES ('<lead_id>', NOW() + INTERVAL '24 hours', 'scheduled');
   ```
2. Wait for scheduler

**Expected:**
- Email reminder created (uses `EMAIL_APPOINTMENT_REMINDER_24H_*`)
- SMS reminder created (uses `SMS_APPOINTMENT_REMINDER_24H`)
- Log: `[Scheduler] Scheduled 24h reminder for appointment`

---

## Test 7: 90-Day Re-engagement ✅ VERIFIED

**Steps:**
1. Insert an old declined lead:
   ```sql
   INSERT INTO leads (name, phone, status, type, created_at)
   VALUES ('Old Lead', '+12025551234', 'declined', 'hot', NOW() - INTERVAL '91 days');
   ```
2. Wait for scheduler (30 sec)

**Expected:**
- ONE Voice task created with `trigger: 'followup_90_day'`
- ONE SMS task created with `trigger: 'followup_90_day'`
- Log: `[Scheduler] Found 1 leads eligible for 90-day re-engagement`

> **Note:** If you see double voice tasks, check your global Double Dial settings. The system may effectively double-dial 90-day leads too if configured.

**Verify:**
```sql
SELECT * FROM communication_tasks 
WHERE metadata->>'trigger' = 'followup_90_day' 
ORDER BY created_at DESC;
```

**If call is made:**
- Server logs: `📆 90-day follow-up call detected - using re-engagement prompt`
- AI uses different greeting from `AI_SYSTEM_PROMPT_FOLLOWUP_90_DAY`

---

## Test 8: Double Dial & SMS Fallback ✅ VERIFIED

**Steps:**
1. Create hot lead
2. Let first call attempt fail (don't answer)
3. Wait for scheduler

**Expected (if Double Dial enabled in settings):**
- Second call attempt after delay
- If both fail → SMS sent using `SMS_MISSED_CALL_FOLLOWUP`

---

## Troubleshooting

| Issue | Check |
|-------|-------|
| No SMS sending | Verify `QUEUE_SMS_ENABLED=true` in `.env` |
| No calls | Verify `QUEUE_VOICE_ENABLED=true` and `PUBLIC_URL` is accessible |
| 90-day leads not found | Ensure lead `status='declined'` and `created_at` > 90 days ago |
| AI audio not heard | Check WebSocket connection in logs, verify `PUBLIC_URL` is HTTPS |
| Scheduler not running | Check for `[Scheduler] Running...` in logs every 30 sec |

---

## Quick Commands

```bash
# Test scripts.js loads
node -e "console.log(require('./src/config/scripts'))"

# Check lead tasks
curl http://localhost:3000/api/leads/<id>/tasks

# Manual scheduler trigger (if endpoint exists)
curl -X POST http://localhost:3000/api/admin/run-scheduler
```

---

## 🏁 Status & Roadmap

| Feature | Status | Notes |
|---------|--------|-------|
| Cold Lead Import | ✅ VERIFIED | CSV upload + Email sending verified |
| Cold → Hot Conversion | ✅ VERIFIED | Email tracking link works |
| Hot Lead Creation | ✅ VERIFIED | Creates Email/SMS/Voice tasks |
| SMS Queue | ✅ VERIFIED | Hot lead welcome SMS works |
| 90-Day Re-engagement | ✅ VERIFIED | Creates correct tasks with correct scripts |
| Double Dial Logic | ✅ VERIFIED | Redials happen correctly on failure |
| Appointment Reminders | ✅ VERIFIED | 24h/1h reminders verified via manual test |
| **Voice AI Audio** | ⚠️ **TO TEST** | Verify AI can hear/speak clearly |

