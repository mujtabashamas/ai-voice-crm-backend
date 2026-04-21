const { supabaseAdmin } = require("../lib/supabase");
const { supabaseWrapper } = require("../lib/supabase-wrapper");
const queueService = require("./queue.service");
const googleAuthService = require("./google-auth.service");
const config = require("../config");

// Simple date helpers since date-fns is not available
const addMinutes = (date, minutes) => new Date(date.getTime() + minutes * 60000);
const subMinutes = (date, minutes) => new Date(date.getTime() - minutes * 60000);

class SchedulerService {
  constructor() {
    this.isRunning = false;
    this.intervalId = null;
    this.CHECK_INTERVAL_MS = config.QUEUE_CHECK_INTERVAL;
    
    // Task failure tracking
    this.taskFailures = new Map(); // taskName -> { count, lastFailure }
    this.MAX_CONSECUTIVE_FAILURES = 3;
  }

  /**
   * Start the scheduler
   */
  start() {
    if (this.isRunning) {
      console.log("[Scheduler] Already running");
      return;
    }

    console.log("[Scheduler] Starting - queue-only mode");
    this.isRunning = true;

    // Run immediately, then on interval
    this.runChecks();
    this.intervalId = setInterval(
      () => this.runChecks(),
      this.CHECK_INTERVAL_MS
    );
  }

  /**
   * Stop the scheduler
   */
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log("[Scheduler] Stopped");
  }

  /**
   * Run all scheduled checks
   * ✨ SIMPLIFIED: Only processes queue tasks, no direct lead querying
   * ✨ ENHANCED: Task isolation - one failure doesn't stop others
   */
  async runChecks() {
    // Run each task independently with error isolation
    await this.runTask('scheduleReminders', () => this.scheduleReminders());
    await this.runTask('scheduleReengagementCalls', () => this.scheduleReengagementCalls());
    await this.runTask('scheduleSequenceEmails', () => this.scheduleSequenceEmails());
    await this.runTask('processQueues', () => queueService.processQueues());
    await this.runTask('checkAndRefreshTokens', () => googleAuthService.checkAndRefreshTokens());
  }

  /**
   * Run a task with error isolation and failure tracking
   * @param {string} taskName - Name of the task
   * @param {Function} taskFn - Async function to execute
   */
  async runTask(taskName, taskFn) {
    try {
      await taskFn();
      
      // Success - reset failure counter
      if (this.taskFailures.has(taskName)) {
        console.log(`[Scheduler] ✓ ${taskName} recovered after previous failures`);
        this.taskFailures.delete(taskName);
      }
      
    } catch (error) {
      // Track failure
      const failures = this.taskFailures.get(taskName) || { count: 0, lastFailure: null };
      failures.count++;
      failures.lastFailure = new Date();
      this.taskFailures.set(taskName, failures);
      
      // Log error with context
      console.error(`[Scheduler] ✗ ${taskName} failed (attempt ${failures.count}/${this.MAX_CONSECUTIVE_FAILURES})`);
      console.error(`[Scheduler]   Error: ${error.message}`);
      console.error(`[Scheduler]   Timestamp: ${failures.lastFailure.toISOString()}`);
      
      // Send alert after max consecutive failures
      if (failures.count >= this.MAX_CONSECUTIVE_FAILURES) {
        this.sendAlert(taskName, failures);
      }
      
      // Continue with other tasks (don't throw)
    }
  }

  /**
   * Send alert for task failures
   * @param {string} taskName - Name of the failed task
   * @param {Object} failures - Failure details
   */
  sendAlert(taskName, failures) {
    console.error(`[Scheduler] 🚨 ALERT: ${taskName} has failed ${failures.count} consecutive times`);
    console.error(`[Scheduler] 🚨 Last failure: ${failures.lastFailure.toISOString()}`);
    // TODO: Integrate with alerting system (email, Slack, etc.)
  }

  /**
   * Get task status for monitoring
   * @returns {Object} Task status map
   */
  getTaskStatus() {
    const status = {};
    for (const [taskName, failures] of this.taskFailures.entries()) {
      status[taskName] = {
        consecutiveFailures: failures.count,
        lastFailure: failures.lastFailure,
        isHealthy: failures.count < this.MAX_CONSECUTIVE_FAILURES
      };
    }
    return status;
  }

  /**
   * Schedule next emails in sequences for leads
   * Checks leads with active sequences and schedules next step if delay period has passed
   */
  async scheduleSequenceEmails() {
    try {
      // Get all leads with active sequences that haven't completed
      const activeSequences = await supabaseWrapper.executeQuery(
        'fetch active email sequences',
        async () => {
          const { data, error } = await supabaseAdmin
            .from("lead_sequence_tracking")
            .select(`
              *,
              leads(id, email, name, phone, type),
              email_sequences(id, name, lead_type)
            `)
            .is("completed_at", null);
          
          if (error) throw error;
          return data;
        }
      );

      if (!activeSequences || activeSequences.length === 0) {
        return;
      }

      const now = new Date();

      for (const tracking of activeSequences) {
        const lead = tracking.leads;
        if (!lead || !lead.email) continue;

        // Get sequence steps
        const steps = await supabaseWrapper.executeQuery(
          `fetch sequence steps for sequence ${tracking.sequence_id}`,
          async () => {
            const { data, error } = await supabaseAdmin
              .from("email_sequence_steps")
              .select("*")
              .eq("sequence_id", tracking.sequence_id)
              .order("step_order", { ascending: true });
            
            if (error) throw error;
            return data;
          }
        );

        if (!steps || steps.length === 0) continue;

        // Get current step info
        const currentStep = steps.find(
          (s) => s.step_order === tracking.current_step
        );

        if (!currentStep) continue;

        // Check if we need to schedule the next step
        const lastSent = tracking.last_sent_at
          ? new Date(tracking.last_sent_at)
          : null;

        // If no last_sent_at, first email should already be queued
        // Check if delay period has passed for next step
        if (lastSent) {
          const delayMs = currentStep.delay_days * 24 * 60 * 60 * 1000;
          const nextSendTime = new Date(lastSent.getTime() + delayMs);

          if (now < nextSendTime) {
            continue; // Not time yet
          }
        }

        // Check if next step exists
        const nextStepOrder = tracking.current_step + 1;
        const nextStep = steps.find(
          (s) => s.step_order === nextStepOrder
        );

        if (!nextStep) {
          // Sequence completed - will be handled by queue service
          continue;
        }

        // Check if task already exists for this step
        const existingTask = await supabaseWrapper.executeQuery(
          `check existing task for lead ${lead.id} step ${nextStepOrder}`,
          async () => {
            const { data, error } = await supabaseAdmin
              .from("communication_tasks")
              .select("id")
              .eq("lead_id", lead.id)
              .eq("task_type", "email")
              .eq("metadata->>sequence_step", String(nextStepOrder))
              .in("status", ["pending", "processing"])
              .limit(1);
            
            if (error) throw error;
            return data;
          }
        );

        if (existingTask && existingTask.length > 0) {
          continue; // Already scheduled
        }

        // Calculate scheduled time based on delay
        const delayMs = nextStep.delay_days * 24 * 60 * 60 * 1000;
        const scheduledAt = lastSent
          ? new Date(lastSent.getTime() + delayMs)
          : new Date(now.getTime() + 60 * 1000); // Default 60s if no last_sent

        // Create email task for next step
        await queueService.createTask({
          lead_id: lead.id,
          task_type: "email",
          scheduled_at: scheduledAt.toISOString(),
          metadata: {
            sequence_id: tracking.sequence_id,
            sequence_step: nextStepOrder,
          },
        });

        const sequenceName = tracking.email_sequences?.name || 'Unknown';
        console.log(
          `[Scheduler] Scheduled sequence step ${nextStepOrder} for lead ${lead.id} (${sequenceName})`
        );
      }
    } catch (error) {
      console.error("[Scheduler] Error scheduling sequence emails:", error);
      throw error; // Re-throw for task failure tracking
    }
  }

  /**
   * Schedule appointment reminders (24h and 1h)
   */
  async scheduleReminders() {
    const now = new Date();
    const queueService = require("./queue.service"); // Late bind to avoid circular dep

    // Define windows (look ahead 24h and 1h, with 30m buffer)
    const windows = [
      { type: '24h', minutes: 24 * 60 },
      { type: '1h', minutes: 1 * 60 }
    ];

    for (const window of windows) {
      let targetForQuery = addMinutes(now, window.minutes);
      const startWindow = subMinutes(targetForQuery, 15);
      const endWindow = addMinutes(targetForQuery, 15);

      const appointments = await supabaseWrapper.executeQuery(
        `fetch appointments for ${window.type} reminders`,
        async () => {
          const { data, error } = await supabaseAdmin
            .from('appointments')
            .select('*')
            .gte('scheduled_time', startWindow.toISOString())
            .lte('scheduled_time', endWindow.toISOString())
            .eq('status', 'scheduled');
          
          if (error) throw error;
          return data;
        }
      );

      if (appointments && appointments.length > 0) {
        console.log(`[Scheduler] Found ${appointments.length} appointments for ${window.type} reminder.`);
      }

      if (!appointments || appointments.length === 0) continue;

      for (const appt of appointments) {
        // Check if reminder task already exists
        const existing = await supabaseWrapper.executeQuery(
          `check existing reminder for appointment ${appt.id}`,
          async () => {
            const { data, error } = await supabaseAdmin
              .from('communication_tasks')
              .select('id')
              .eq('lead_id', appt.lead_id)
              .eq('metadata->>reminder_type', window.type)
              .eq('metadata->>appointment_id', appt.id)
              .limit(1);
            
            if (error) throw error;
            return data;
          }
        );

        if (existing && existing.length > 0) continue; // Already scheduled

        // Create SMS reminder
        await queueService.createTask({
          lead_id: appt.lead_id,
          task_type: 'sms',
          scheduled_at: new Date().toISOString(),
          metadata: {
            trigger: 'automated_reminder',
            reminder_type: window.type,
            appointment_id: appt.id
          }
        });

        // Create Email reminder
        await queueService.createTask({
          lead_id: appt.lead_id,
          task_type: 'email',
          scheduled_at: new Date().toISOString(),
          metadata: {
            trigger: 'automated_reminder',
            reminder_type: window.type,
            appointment_id: appt.id
          }
        });
        console.log(`[Scheduler] Scheduled ${window.type} reminder for appointment ${appt.id}`);
      }
    }
  }

  /**
   * Schedule 90-day re-engagement calls for declined leads
   * Finds leads that were marked 'declined' more than 90 days ago
   * and creates new voice call tasks with 'followup_90_day' trigger
   */
  async scheduleReengagementCalls() {
    const REENGAGEMENT_DAYS = 90;
    const cutoffDate = new Date(Date.now() - REENGAGEMENT_DAYS * 24 * 60 * 60 * 1000).toISOString();

    try {
      // Find leads that:
      // 1. Have status 'declined'
      // 2. Were created more than 90 days ago
      // 3. Have a phone number
      const eligibleLeads = await supabaseWrapper.executeQuery(
        'fetch leads for 90-day re-engagement',
        async () => {
          const { data, error } = await supabaseAdmin
            .from('leads')
            .select('id, phone, name')
            .eq('status', 'declined')
            .lt('created_at', cutoffDate)
            .not('phone', 'is', null);
          
          if (error) throw error;
          return data;
        }
      );

      if (!eligibleLeads || eligibleLeads.length === 0) {
        return; // No leads need re-engagement
      }

      console.log(`[Scheduler] Found ${eligibleLeads.length} leads eligible for 90-day re-engagement`);

      for (const lead of eligibleLeads) {
        // Check if a 90-day follow-up task already exists for this lead
        const existingTask = await supabaseWrapper.executeQuery(
          `check existing 90-day task for lead ${lead.id}`,
          async () => {
            const { data, error } = await supabaseAdmin
              .from('communication_tasks')
              .select('id')
              .eq('lead_id', lead.id)
              .eq('metadata->>trigger', 'followup_90_day')
              .in('status', ['pending', 'processing', 'completed'])
              .limit(1);
            
            if (error) throw error;
            return data;
          }
        );

        if (existingTask && existingTask.length > 0) {
          continue; // Already has a 90-day task, skip
        }

        // Create voice task for 90-day follow-up
        await queueService.createTask({
          lead_id: lead.id,
          task_type: 'voice',
          scheduled_at: queueService.getNextWorkingHoursTime(0),
          metadata: {
            trigger: 'followup_90_day',
            reason: '90_day_reengagement'
          }
        });

        // Also create an SMS task with the 90-day script
        await queueService.createTask({
          lead_id: lead.id,
          task_type: 'sms',
          scheduled_at: new Date().toISOString(),
          metadata: {
            trigger: 'followup_90_day',
            reason: '90_day_reengagement'
          }
        });

        console.log(`[Scheduler] Scheduled 90-day re-engagement for lead ${lead.name || lead.id}`);
      }
    } catch (error) {
      console.error('[Scheduler] Error in scheduleReengagementCalls:', error);
      throw error; // Re-throw for task failure tracking
    }
  }
}

module.exports = new SchedulerService();
