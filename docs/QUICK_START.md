# Quick Start Guide

## Prerequisites

- Node.js 18+ and pnpm
- Supabase account and credentials
- Twilio account (for voice/SMS)
- OpenAI API key (for AI features)

## Installation

```bash
# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env

# Edit .env with your credentials
nano .env
```

## Required Environment Variables

```bash
# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Twilio
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_twilio_number

# OpenAI
OPENAI_API_KEY=your_openai_key

# Server
PORT=3001
PUBLIC_URL=https://your-domain.com

# Queue Configuration
QUEUE_SMS_ENABLED=false  # Set to true to enable SMS
QUEUE_CHECK_INTERVAL=60000  # 60 seconds
```

## Database Setup

```bash
# Run migrations
node scripts/run-migration-supabase.js

# Create admin user
node scripts/seed-admin-user.js --email admin@example.com --name "Admin User"

# (Optional) Seed test data
node scripts/seed-test-data.js
```

## Running the Server

### Development
```bash
pnpm dev
```

### Production
```bash
pnpm start
```

## Health Check

Once the server is running, verify it's healthy:

```bash
curl http://localhost:3001/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": 1234567890,
  "components": {
    "supabase": { "status": "healthy" },
    "circuitBreaker": { "status": "healthy" },
    "scheduler": { "status": "healthy" },
    "queue": { "status": "healthy" }
  }
}
```

## Common Tasks

### Wipe Database
```bash
node scripts/wipe-database.js --confirm
```

### Create Admin User
```bash
node scripts/seed-admin-user.js --email user@example.com --name "John Doe" --role admin
```

### Seed Test Data
```bash
node scripts/seed-test-data.js
```

### Check Logs
```bash
# Real-time logs
tail -f logs/app.log

# Error logs only
tail -f logs/error.log
```

## Troubleshooting

### Connection Timeouts

If you see Supabase connection timeouts:
1. Check your `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
2. Verify network connectivity
3. Check the health endpoint: `curl http://localhost:3001/api/health`
4. Review logs for correlation IDs

### Circuit Breaker Open

If the circuit breaker opens:
1. Check the health endpoint for details
2. Review recent error logs
3. Wait 30 seconds for automatic recovery
4. If needed, restart the server

### Scheduler Failures

If scheduler tasks fail:
1. Check the health endpoint for task status
2. Review logs for specific task errors
3. Verify database connectivity
4. Check queue configuration

### SMS Not Sending

If SMS messages aren't sending:
1. Verify `QUEUE_SMS_ENABLED=true` in `.env`
2. Check Twilio credentials
3. Verify phone number format (+1XXXXXXXXXX)
4. Review logs for Twilio errors

## Documentation

- [README.md](./README.md) - Documentation index
- [BACKEND_FIXES_SUMMARY.md](./BACKEND_FIXES_SUMMARY.md) - Error handling improvements
- [TESTING_GUIDE.md](./TESTING_GUIDE.md) - Testing guide
- [TWILIO_WEBHOOK_SETUP.md](./TWILIO_WEBHOOK_SETUP.md) - Twilio setup
- [CODE_REVIEW_SUMMARY.md](./CODE_REVIEW_SUMMARY.md) - Latest code review

## Support

For issues or questions:
1. Check the documentation in `docs/`
2. Review the health endpoint
3. Check logs for correlation IDs
4. Refer to the main docs in `docs/`

## Next Steps

1. ✅ Server running and healthy
2. ✅ Database set up with admin user
3. 🔄 Configure Twilio webhooks (see [TWILIO_WEBHOOK_SETUP.md](./TWILIO_WEBHOOK_SETUP.md))
4. 🔄 Test voice calls from the frontend
5. 🔄 Monitor health endpoint and logs
6. 🔄 Set up production deployment

---

**Last Updated**: February 5, 2026
