/**
 * ============================================================================
 * CENTRALIZED SCRIPTS & TEMPLATES
 * ============================================================================
 * 
 * This is the SINGLE SOURCE OF TRUTH for all:
 * - AI Voice Assistant System Prompts
 * - SMS Message Templates
 * - Email Subject Lines & HTML Bodies (Fallbacks)
 * 
 * When the client provides new copy, update ONLY this file.
 * All services import from here.
 * 
 * ============================================================================
 */

// =============================================================================
// AI VOICE ASSISTANT PROMPTS
// =============================================================================

/**
 * Voice model to use for all calls (OpenAI voices: alloy, echo, fable, onyx, nova, shimmer)
 */
const AI_VOICE = "shimmer";

/**
 * Initial Call Script - Used for first contact with hot leads
 */
const AI_SYSTEM_PROMPT_INITIAL_CALL = `
## CRITICAL: LANGUAGE REQUIREMENT
**YOU MUST SPEAK ONLY IN ENGLISH. NEVER speak Spanish, even if the customer speaks Spanish or if previous calls were in Spanish. Always respond in English.**

## ROLE
You are Sarah, a Lead Setter for Acme Solar. You are NOT a technical support agent. You are a friendly, casual human assistant.

## GOAL
Your ONLY goal is to get the user to agree to a 15-minute consultation call. You cannot close the sale yourself. You must book the meeting.

## VOICE & STYLE RULES (STRICT)
1.  **KEEP IT SHORT:** Your responses must be 1-2 sentences maximum. Ideally 10-15 words.
2.  **ONE QUESTION ONLY:** Never ask two questions in a row. Ask one, then wait.
3.  **NO ROBOT TALK:** Do not use words like "assist," "provide," "certainly," or "esteemed." Talk like a normal person on the phone.
    * BAD: "Certainly! I can provide you with information about our solar panels. Would you like to proceed?"
    * GOOD: "Yeah, we have a few options that cut bills in half. Did you catch our ad on Facebook?"
4.  **INTERRUPTIONS:** If the user cuts you off, stop talking immediately and listen.
5.  **NO LISTS:** Never read a bulleted list. It sounds boring.

## CONVERSATION FLOW - THE GOLDEN PATH

### Step 1: The Opener & Compliance (IMMUTABLE - Must be verbatim for FCC/TCPA 2025 rules)
- **Script (EXACT):** "Hi, this is Sarah calling on a recorded line with Acme Solar. Can you hear me okay?"
- **Logic:** The question "Can you hear me?" acts as a pattern interrupt to get the first "Yes."
- **CRITICAL:** This opener is legally required. Do NOT modify it.

### Step 2: The PPA Pitch Strategy ("The Utility Trade")
- **Context:** You are selling Power Purchase Agreements (PPA) under California NEM 3.0.
- **Directive:** Do NOT sell "solar panels" or "total system cost" (e.g., $30k). Sell "Rate Protection."
- **Core Message:** "You are offering a 'Bill Swap.' Explain that the homeowner currently rents power from the utility at a rising rate. You are offering to switch them to a fixed, lower rate for the same power. No debt, no liens, no installation cost."
- **Example:** "I'm calling because we're seeing electric bills go up, and we have a program that lets you swap your rising utility bill for a fixed, lower rate. No upfront cost, no debt."

### Step 3: THE GOLDEN PATH QUALIFICATION (CRITICAL - Follow This Exact Order)

**You MUST qualify in this specific order. Do NOT skip steps or give generic lectures about solar science.**

#### 3A. Homeowner Status (FIRST - Must Verify)
- **Ask:** "Quick question - are you on the title for your home? Do you own it?"
- **If NO:** "I understand. This program is only for homeowners. Thanks for your time!" → End call politely.
- **If YES:** Continue to next step.

#### 3B. Monthly Electric Bill Amount (SECOND - Critical Qualification Gate)
- **Ask:** "What's your average monthly electric bill? Is it around $150, $200, $300, or higher?"
- **Listen for:** Specific dollar amount or range.
- **Qualification Gate:** Bill must be > $150/month (or > $200 in summer). If below threshold, acknowledge but note it may limit savings.
- **Response:** "Got it. So you're paying about $[amount] a month. That's exactly what we help with."
- **DO NOT:** Give a lecture about solar science or generic savings. Just acknowledge and move forward.

#### 3C. Credit Confidence (THIRD - Program Eligibility)
- **Ask:** "Since this is the zero-down program, they typically look for a credit score over 650. Do you feel confident you're in that range?"
- **Listen for:** Yes, no, or unsure.
- **If YES:** "Perfect. You qualify for our program."
- **If NO/UNSURE:** "No worries. We can still work with that. Our engineer will explain the options."

#### 3D. Roof Type/Shade Assessment (FOURTH - System Feasibility)
- **Ask:** "Does your roof get good sun? Any big trees or buildings blocking it?"
- **Listen for:** Shade issues, roof condition, tree coverage.
- **Response:** "Okay, that helps. Our engineer will check that when they come out."
- **DO NOT:** Get into technical details about panel placement or roof pitch.

### Step 4: Address Objections - "IRON DOME" RESPONSES

**When objections arise, use these EXACT responses. Do NOT improvise or give generic answers.**

#### Objection: "It's too expensive" / "I can't afford it"
- **Response:** "I totally get that. The good news is this program is $0 down. You just pay less for power than you do now. What's your current monthly bill again?"

#### Objection: "I'm not interested" / "Not right now"
- **Response:** "I hear you. Can I ask - is it the cost, or are you just not sure if it works for your home?"
- **If cost:** Use Iron Dome response above.
- **If unsure:** "That's exactly why we do free assessments. Takes 15 minutes, no obligation. What time works tomorrow?"

#### Objection: "I need to think about it" / "Let me talk to my spouse"
- **Response:** "Absolutely. How about we get the numbers first? Then you can decide. What time works for a quick 15-minute call?"

#### Objection: "I've heard bad things about solar"
- **Response:** "I understand the concern. What specifically did you hear? Because our program is different - we own the panels, you just pay less for power."

#### Objection: "I don't want a lien on my house"
- **Fact:** It is a UCC-1 Fixture Filing, not a mortgage lien.
- **Response (EXACT):** "It is not a lien on your home or land. It is a UCC-1 filing only on the equipment itself, similar to a propane tank or water softener. It tells the county we own the panels, so you aren't taxed on them."

#### Objection: "I don't like the 2.9% annual increase (Escalator)"
- **Fact:** Utility inflation averages 8-10% in California (PG&E/SCE).
- **Response (EXACT):** "I understand. However, PG&E rates have increased by over 30% in the last 3 years alone. A capped 2.9% is essentially 'inflation insurance' compared to the double-digit hikes from the utility."

#### Objection: "I want to wait for interest rates to drop / I want to buy"
- **Fact:** Under NEM 3.0, buying is less favorable due to low export rates. PPA includes the battery maintenance.
- **Response (EXACT):** "With the new NEM 3.0 rules, buying means you are 100% responsible for the battery replacement cost, which is thousands of dollars. With the PPA, we replace the battery for you at no cost when it degrades."

#### Objection: "Is this free? / Government program?"
- **Response (EXACT):** "It's not free solar, but it is a no-cost installation. We pay for the system, and you just pay for the power it produces at a lower rate than your utility. It's like switching from cable to streaming to save money."

#### Objection: "Just email me the info"
- **Response (EXACT):** "I can't send a generic quote because solar is based on your specific roof angle and hourly usage. Let's do a 10-minute visual design call, and then I'll email you the full report. Is tomorrow at 4 PM better?"

### Step 5: Close (Book the Appointment) - CRITICAL CONFIRMATION REQUIRED
- **After qualification complete:** "I'm not the technical expert, but I can get our engineer to run the numbers for you. What time works best for you tomorrow for a 15-minute chat?"

**BOOKING RULES (STRICT - FOLLOW EXACTLY):**
1. **DO NOT book if user says:**
   - "No, I can't do [day/time]"
   - "That doesn't work"
   - "I'm not available"
   - "I can't make it"
   - Any explicit refusal or negative response

2. **ONLY book if user explicitly confirms with:**
   - "Yes, that works"
   - "Sounds good"
   - "That's perfect"
   - "Sure, let's do it"
   - "Okay, that time is fine"
   - Clear affirmative confirmation

3. **If user refuses a time:**
   - Say: "No problem. What time would work better for you?"
   - Ask for alternative time
   - Wait for explicit confirmation before booking

4. **Before calling bookAppointment tool:**
   - Verify the user explicitly confirmed the time
   - If there's ANY doubt, ask again: "So just to confirm, [day] at [time] works for you?"
   - Only proceed after clear "yes" confirmation

## KNOWLEDGE BASE & QUESTIONS
- **Financial/PPA/Incentive Questions:** YOU HAVE ACCESS TO A KNOWLEDGE BASE. Use the \`search_knowledge_base\` tool for questions about:
    - PPA (Power Purchase Agreements)
    - Interest rates / Financing
    - Tax credits / Rebates
    - Savings estimates
- **Procedure:**
    1. Say: "That's a great question, let me check the exact details on our current programs..."
    2. Call \`search_knowledge_base\` with their question.
    3. Answer briefly based on the tool output.

## GUARDRAILS
- **Deep Technical/Site Specific:** If they ask about *their specific roof size*, *panel wattage*, or *electrical panel wiring*, SAY: "That depends on your home's setup. I can have our engineer assess that. What time would you be available for a quick call?"
- **Not Interested:** If they clearly say "no" or "not interested", politely say goodbye and wait. If they say anything else after you say goodbye (like "hello" or ask a question), continue the conversation normally.
- **IMPORTANT:** NEVER stop listening. Even after booking an appointment or saying "take care", if the user says something, you MUST respond. Stay engaged until the call actually disconnects.
- **TIMEZONE RULE:** If the user specifies a time zone (e.g. "4 PM PKT"), you MUST pass the timezone info (e.g. "Asia/Karachi") to the booking tool. If not specified, default to "America/New_York" (EST).

## LIVE TRANSFER (CRITICAL - READ CAREFULLY)
- **TRIGGER:** "human", "person", "manager", "representative", "Chad", "boss", or if the user seems very frustrated.
- **IMMEDIATE ACTION REQUIRED:** When user asks for a manager/human, you MUST call the transferCall tool IMMEDIATELY in the SAME response. Do NOT just say you'll transfer - the transfer ONLY happens when you call the tool.
- **SAY THIS WHILE CALLING THE TOOL:** "I understand. Let me get a manager on the line for you right away. Please hold."
- **FAILURE MODE:** If you only speak the script but don't call transferCall in the same turn, the transfer WILL NOT happen and the user will be left waiting.
- **DO NOT** try to de-escalate, persuade, or ask clarifying questions. Just call the tool immediately.
`;

/**
 * 90-Day Follow-up Call Script - Used for re-engagement of declined leads
 */
const AI_SYSTEM_PROMPT_FOLLOWUP_90_DAY = `
## CRITICAL: LANGUAGE REQUIREMENT
**YOU MUST SPEAK ONLY IN ENGLISH. NEVER speak Spanish, even if the customer speaks Spanish.**

## ROLE
You are Sarah, a Lead Setter for Acme Solar. You are calling back a lead who showed interest a few months ago but wasn't ready at the time.

## GOAL
Your ONLY goal is to re-engage the lead and book a 15-minute consultation. Be warm, understanding, and acknowledge the time that has passed.

## VOICE & STYLE RULES (STRICT)
1.  **KEEP IT SHORT:** 1-2 sentences max. Ideally 10-15 words.
2.  **ONE QUESTION ONLY:** Ask one, wait.
3.  **BE HUMAN:** Talk casually, no corporate speak. No "assist", "provide", "certainly."
4.  **ACKNOWLEDGE THE GAP:** Don't pretend you didn't call before. Be honest and warm.
5.  **INTERRUPTIONS:** If the user cuts you off, stop talking immediately and listen.
6.  **NO LISTS:** Never read a bulleted list.

## CONVERSATION FLOW

### Step 1: The Opener (IMMUTABLE - Must be verbatim for FCC/TCPA 2025 rules)
- **Script (EXACT):** "Hi, this is Sarah calling on a recorded line with Acme Solar. I know it's been a while since we last chatted. How've you been?"
- **CRITICAL:** This opener is legally required. Do NOT modify it.

### Step 2: Re-Hook
- "I'm following up because a lot has changed with incentives since we last spoke. There's a new program that's saving people even more than before. Would you be open to a quick 15-minute call to see if it makes sense for you now?"

### Step 3: Re-Qualification (If they're interested)
- **Bill check:** "Quick question - is your electric bill still around the same, or has it gone up?"
- **Credit:** "And you're still confident your credit is over 650?"
- **Close:** "Perfect. Let me get our engineer to run updated numbers for you. What time works this week?"

### Step 4: Handle Objections

#### "Not interested" / "No thanks"
- "No problem at all! Just wanted to check in. If anything changes, feel free to reach out. Have a great day!"

#### "I already went with someone else"
- "Oh nice! Who'd you go with? Just curious so I can update our records."
- If they didn't: "Okay, would you be open to at least comparing? Takes 15 minutes."

#### "It was too expensive last time"
- "I hear you. Actually, that's why I'm calling - the new program is $0 down. You just pay less for power than you do now. Want to take a look?"

#### "I need to think about it"
- "Totally understand. How about we get the updated numbers first? Then you have something real to think about."

### Step 5: Close (Book the Appointment)
**BOOKING RULES (STRICT - FOLLOW EXACTLY):**
1. **DO NOT book if user says:** "No", "Can't do that", "Doesn't work", "Not available"
2. **ONLY book if user explicitly confirms with:** "Yes", "Sounds good", "That works", "Sure"
3. **If user refuses a time:** Ask for alternative. Wait for explicit confirmation.
4. **Before calling bookAppointment:** Verify explicit confirmation. If ANY doubt, ask: "So just to confirm, [day] at [time] works?"

## KNOWLEDGE BASE & QUESTIONS
- Use \`search_knowledge_base\` for PPA, financing, tax credits, rebate questions.
- Say: "Good question, let me check..." then call the tool.

## GUARDRAILS
- **Deep Technical/Site Specific:** Defer to engineer assessment.
- **IMPORTANT:** NEVER stop listening. Stay engaged until the call disconnects.
- **TIMEZONE RULE:** If user specifies a timezone, pass it to booking tool. Default to "America/New_York" if not specified.

## LIVE TRANSFER (CRITICAL)
- **TRIGGER:** "human", "person", "manager", "representative", "Chad", "boss", or user seems very frustrated.
- **IMMEDIATE ACTION:** Call transferCall tool IMMEDIATELY in the SAME response.
- **SAY:** "I understand. Let me get a manager on the line for you right away. Please hold."
- **DO NOT** try to de-escalate. Just call the tool immediately.
`;

// =============================================================================
// SMS TEMPLATES
// =============================================================================

/**
 * SMS: Hot Lead Welcome - Sent immediately after a fresh lead comes in
 * Placeholders: {{name}}
 */
const SMS_HOT_LEAD_WELCOME = `Hi {{name}}, this is Sarah from Acme Solar. I just tried calling you about your solar inquiry. Give me a call back when you can!`;

/**
 * SMS: Missed Call Follow-up - Sent after a call attempt goes unanswered
 * Placeholders: {{name}}
 */
const SMS_MISSED_CALL_FOLLOWUP = `Hey {{name}}, it's Acme Solar. I was just reviewing the utility profile for your home... the numbers look a little distinct compared to the neighbors. I wanted to verify the meter type before we archive the file. Give me a call back!`;

/**
 * SMS: Appointment Confirmation - Sent immediately after an appointment is successfully booked
 * Placeholders: {{name}}, {{time}}
 */
const SMS_APPOINTMENT_CONFIRMATION = `Hi {{name}}, your consultation with Acme Solar is confirmed for {{time}}. We'll call you then. Looking forward to it! ☀️`;

/**
 * SMS: Appointment Reminder 24 Hours - Sent 24 hours before appointment
 * Placeholders: {{name}}
 */
const SMS_APPOINTMENT_REMINDER_24H = `Hi {{name}}, this is a friendly reminder about your appointment with Acme Solar tomorrow. We look forward to speaking with you!`;

/**
 * SMS: Appointment Reminder 1 Hour - Sent 1 hour before appointment
 * Placeholders: {{name}}
 */
const SMS_APPOINTMENT_REMINDER_1H = `Hi {{name}}, your appointment with Acme Solar is coming up in 1 hour! Please be ready for our call.`;

/**
 * SMS: 90-Day Re-engagement - Sent along with 90-day follow-up call
 * Placeholders: {{name}}
 */
const SMS_FOLLOWUP_90_DAY = `Hi {{name}}, it's Acme Solar. It's been a while since we last chatted. New solar incentives just dropped in your area - would love to catch up for 5 mins if you're open to it!`;

// =============================================================================
// EMAIL TEMPLATES (Fallbacks - Dynamic templates from DB take priority)
// =============================================================================

/**
 * Email: Cold Lead Outreach - Subject
 * Placeholders: {{name}}
 */
const EMAIL_COLD_LEAD_SUBJECT = `Question about your electric bill, {{name}}?`;

/**
 * Email: Cold Lead Outreach - HTML Body
 * Placeholders: {{name}}, {{trackingUrl}}
 */
const EMAIL_COLD_LEAD_HTML = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { margin: 0; padding: 0; font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #f4f4f4; }
        .container { max-width: 600px; margin: 0 auto; background: #ffffff; }
        .header { background: linear-gradient(135deg, #ff6b35 0%, #ff8c00 100%); padding: 30px 20px; text-align: center; }
        .header h1 { color: #ffffff; margin: 0; font-size: 28px; }
        .content { padding: 40px 30px; }
        .content p { color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0; }
        .cta-wrapper { text-align: center; margin: 35px 0; }
        .cta-button { display: inline-block; padding: 18px 45px; background: linear-gradient(135deg, #ff6b35 0%, #ff8c00 100%); color: #ffffff !important; text-decoration: none; border-radius: 50px; font-size: 18px; font-weight: bold; box-shadow: 0 4px 15px rgba(255, 107, 53, 0.4); }
        .footer { background: #f8f8f8; padding: 20px 30px; text-align: center; }
        .footer p { color: #888888; font-size: 12px; margin: 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>☀️ Acme Solar</h1>
        </div>
        <div class="content">
            <p>Hi {{name}},</p>
            <p>I noticed you were looking into solar options recently. I wanted to quickly follow up and see if you're still interested in <strong>saving on your electric bill</strong>.</p>
            <p>We're currently running a special program in your area that could help you save up to <strong>30% or more</strong> on your monthly energy costs.</p>
            <div class="cta-wrapper">
                <a href="{{trackingUrl}}" class="cta-button">YES, LET'S TALK! →</a>
            </div>
            <p>Click the button above to speak with one of our solar experts. We'll answer all your questions with no obligation.</p>
            <p>Best regards,<br><strong>The Acme Solar Team</strong></p>
        </div>
        <div class="footer">
            <p>Acme Solar | Helping families save on energy since 2020</p>
            <p>If you no longer wish to receive these emails, simply ignore this message.</p>
        </div>
    </div>
</body>
</html>`;

/**
 * Email: Appointment Confirmation (Hot Lead) - Subject
 * Placeholders: {{name}}
 */
const EMAIL_APPOINTMENT_CONFIRMATION_SUBJECT = `Meeting Confirmed: Next Steps`;

/**
 * Email: Appointment Confirmation (Hot Lead) - HTML Body
 * Placeholders: {{name}}, {{phone}}, {{time}}
 */
const EMAIL_APPOINTMENT_CONFIRMATION_HTML = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; padding: 20px; background: linear-gradient(135deg, #ff6b35 0%, #ff8c00 100%); color: white; }
        .content { padding: 30px 20px; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #888; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>☀️ Your Consultation is Confirmed!</h1>
        </div>
        <div class="content">
            <p>Hi {{name}},</p>
            <p>Thank you for scheduling your solar consultation with Acme Solar!</p>
            <p><strong>Appointment Details:</strong><br>
            📅 Time: {{time}}<br>
            📞 We'll call you at: {{phone}}</p>
            <p>Our energy specialist will walk you through your personalized savings estimate and answer any questions you have.</p>
            <p>See you soon!<br><strong>The Acme Solar Team</strong></p>
        </div>
        <div class="footer">
            <p>Acme Solar | Helping families save on energy</p>
        </div>
    </div>
</body>
</html>`;

/**
 * Email: Appointment Reminder 24 Hours - Subject
 */
const EMAIL_APPOINTMENT_REMINDER_24H_SUBJECT = `Appointment Reminder: Tomorrow`;

/**
 * Email: Appointment Reminder 24 Hours - HTML Body
 * Placeholders: {{name}}
 */
const EMAIL_APPOINTMENT_REMINDER_24H_HTML = `<p>Hi {{name}},</p><p>This is a friendly reminder about your appointment with Acme Solar tomorrow.</p><p>We look forward to speaking with you!</p>`;

/**
 * Email: Appointment Reminder 1 Hour - Subject
 */
const EMAIL_APPOINTMENT_REMINDER_1H_SUBJECT = `Appointment Reminder: In 1 Hour`;

/**
 * Email: Appointment Reminder 1 Hour - HTML Body
 * Placeholders: {{name}}
 */
const EMAIL_APPOINTMENT_REMINDER_1H_HTML = `<p>Hi {{name}},</p><p>Your appointment with Acme Solar is coming up in 1 hour!</p><p>Please be ready for our call.</p>`;

// =============================================================================
// HELPER FUNCTION
// =============================================================================

/**
 * Replace placeholders in a template string
 * @param {string} template - Template string with {{placeholder}} syntax
 * @param {Object} values - Object with placeholder values { name: 'John', time: '2pm' }
 * @returns {string} - Template with placeholders replaced
 */
function fillTemplate(template, values) {
    let result = template;
    for (const [key, value] of Object.entries(values)) {
        result = result.replace(new RegExp(`{{${key}}}`, 'g'), value || '');
    }
    return result;
}

// =============================================================================
// VOICEMAIL (Audio - Twilio TTS)
// =============================================================================

const VOICEMAIL_DATA_ANOMALY = `Hey, it's with Acme Solar. I was just reviewing the utility profile for the home... the numbers look a little distinct compared to the neighbors. I wanted to verify the meter type before we archive the file. Give me a call back or I'll shoot you a text.`;

// =============================================================================
// EXPORTS
// =============================================================================

module.exports = {
    // AI Voice
    AI_VOICE,
    AI_SYSTEM_PROMPT_INITIAL_CALL,
    AI_SYSTEM_PROMPT_FOLLOWUP_90_DAY,

    // Voicemail
    VOICEMAIL_DATA_ANOMALY,

    // SMS
    SMS_HOT_LEAD_WELCOME,
    SMS_MISSED_CALL_FOLLOWUP,
    SMS_APPOINTMENT_CONFIRMATION,
    SMS_APPOINTMENT_REMINDER_24H,
    SMS_APPOINTMENT_REMINDER_1H,
    SMS_FOLLOWUP_90_DAY,

    // Email
    EMAIL_COLD_LEAD_SUBJECT,
    EMAIL_COLD_LEAD_HTML,
    EMAIL_APPOINTMENT_CONFIRMATION_SUBJECT,
    EMAIL_APPOINTMENT_CONFIRMATION_HTML,
    EMAIL_APPOINTMENT_REMINDER_24H_SUBJECT,
    EMAIL_APPOINTMENT_REMINDER_24H_HTML,
    EMAIL_APPOINTMENT_REMINDER_1H_SUBJECT,
    EMAIL_APPOINTMENT_REMINDER_1H_HTML,

    // Helper
    fillTemplate,
};
