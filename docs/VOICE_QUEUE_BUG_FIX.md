# Voice Queue Bug Fix

## Issue

Voice calls were not being sent even when tasks were scheduled with `scheduled_at` set to "now" or in the past.

## Root Causes Identified

### 1. Missing Debug Logging

- No logs when voice queue processing starts
- No logs when voice queue is disabled
- No logs when tasks are found/not found
- Silent failures made debugging impossible

### 2. Possible Issues to Check

#### A. QUEUE_VOICE_ENABLED Environment Variable

If `QUEUE_VOICE_ENABLED` is set to `'false'` (string) in `.env`, voice calls won't process.

**Check:**

```bash
grep QUEUE_VOICE_ENABLED .env
```

**Fix:** Set to `true`:

```env
QUEUE_VOICE_ENABLED=true
```

#### B. Quiet Hours

If `QUIET_HOURS_ENABLED` is `true` and current time is outside business hours (9am-8pm EST), calls won't process.

**Check current UTC hour:**

```javascript
new Date().getUTCHours(); // Should be >= 14 (9am EST) or < 1 (8pm EST)
```

**Fix:** Disable quiet hours for testing:

```env
QUIET_HOURS_ENABLED=false
```

#### C. Active Call Check

If there's an active call in `call_logs` with status `initiated`, `ringing`, `in-progress`, or `queued`, new calls won't start (sequential calling).

**Check:**

```sql
SELECT * FROM call_logs
WHERE status IN ('initiated', 'ringing', 'in-progress', 'queued')
ORDER BY created_at DESC;
```

**Fix:** Mark stale calls as failed or wait for current call to complete.

#### D. Task Status or Scheduled Time

Tasks must have:

- `status = 'pending'`
- `scheduled_at <= NOW()`
- `task_type = 'voice'`

**Check:**

```sql
SELECT id, task_type, status, scheduled_at, NOW() as current_time
FROM communication_tasks
WHERE task_type = 'voice'
  AND status = 'pending'
ORDER BY scheduled_at ASC;
```

**Fix:** Update task if needed:

```sql
UPDATE communication_tasks
SET scheduled_at = NOW()
WHERE id = '<task-id>';
```

#### E. Lead Validation Failures

Voice tasks will be skipped if:

- Lead is not `type = 'hot'`
- Lead has `status = 'exhausted'`
- Lead has `consent_status = 'opted_out'`
- Lead has no phone number
- Lead has reached max call attempts

**Check:**

```sql
SELECT l.id, l.type, l.status, l.consent_status, l.phone,
       COUNT(cl.id) as call_count
FROM leads l
LEFT JOIN call_logs cl ON l.id = cl.lead_id
WHERE l.id = '<lead-id>'
GROUP BY l.id;
```

## Fixes Applied

### 1. Added Debug Logging

- Log when voice queue processing starts
- Log when voice queue is disabled (with reason)
- Log when quiet hours block calls
- Log when active call blocks new calls
- Log when tasks are found/not found
- Log task details when found

### 2. Enhanced Error Handling

- Better error stack traces
- More descriptive error messages

## How to Debug

### Step 1: Check Environment Variables

```bash
# In backend directory
cat .env | grep QUEUE_VOICE
cat .env | grep QUIET_HOURS
```

Should see:

```
QUEUE_VOICE_ENABLED=true
QUIET_HOURS_ENABLED=false  # For testing, set to false
```

### Step 2: Check Logs

After restarting the backend, you should now see:

```
[QueueService] Processing voice queue...
[QueueService] Found 1 voice task(s) to process
[QueueService] Found 1 pending voice task(s): [...]
```

If you see:

```
[QueueService] Voice queue is DISABLED (QUEUE_VOICE_ENABLED=false)
```

→ Set `QUEUE_VOICE_ENABLED=true` in `.env`

If you see:

```
[QueueService] Voice queue skipped - Quiet hours (UTC hour: X)
```

→ Set `QUIET_HOURS_ENABLED=false` in `.env` or wait for business hours

If you see:

```
[QueueService] Voice queue skipped - Active call in progress
```

→ Wait for current call to complete or mark stale calls as failed

### Step 3: Check Database

```sql
-- Check for pending voice tasks
SELECT
  ct.id,
  ct.task_type,
  ct.status,
  ct.scheduled_at,
  NOW() as current_time,
  ct.scheduled_at <= NOW() as is_due,
  l.type as lead_type,
  l.status as lead_status,
  l.phone
FROM communication_tasks ct
JOIN leads l ON ct.lead_id = l.id
WHERE ct.task_type = 'voice'
  AND ct.status = 'pending'
ORDER BY ct.scheduled_at ASC
LIMIT 10;
```

### Step 4: Manually Trigger Call (For Testing)

```sql
-- Update task to be due now
UPDATE communication_tasks
SET scheduled_at = NOW() - INTERVAL '1 minute'
WHERE task_type = 'voice'
  AND status = 'pending'
LIMIT 1;
```

## Testing

1. **Create a test voice task:**

```sql
INSERT INTO communication_tasks (
  lead_id,
  task_type,
  status,
  scheduled_at,
  attempt_number,
  max_attempts
)
SELECT
  id,
  'voice',
  'pending',
  NOW(),
  1,
  2
FROM leads
WHERE type = 'hot'
  AND phone IS NOT NULL
  AND status != 'exhausted'
LIMIT 1;
```

2. **Restart backend** and watch logs

3. **Expected logs:**

```
[QueueService] Processing voice queue...
[QueueService] Found 1 voice task(s) to process
[QueueService] Found 1 pending voice task(s): [...]
[QueueService] Voice call initiated to +1234567890, SID: CAxxxxx
```

## Next Steps

1. Restart the backend server
2. Check logs for the new debug messages
3. Verify environment variables are set correctly
4. Check database for pending tasks
5. If still not working, check each validation step above

## Files Modified

- `src/services/queue.service.js`
  - Added debug logging to `processVoiceQueue()`
  - Added debug logging to `getPendingTasks()` for voice tasks
  - Enhanced error logging in `processQueues()`
  - Added logging for quiet hours and active call checks
