# Backend Documentation

This directory contains all documentation for the Acme Solar CRM backend.

## Documentation Files

### Error Handling & Fixes
- **[BACKEND_FIXES_SUMMARY.md](./BACKEND_FIXES_SUMMARY.md)** - Comprehensive summary of backend error handling improvements including retry logic, circuit breaker, and Supabase wrapper
- **[FIXES_APPLIED.md](./FIXES_APPLIED.md)** - Historical record of fixes applied to the backend

### Voice & Call System
- **[CALL_ANALYSIS_REPORT.md](./CALL_ANALYSIS_REPORT.md)** - Analysis of call system behavior and issues
- **[VOICE_QUEUE_BUG_FIX.md](./VOICE_QUEUE_BUG_FIX.md)** - Documentation of voice queue bug fixes
- **[TWILIO_WEBHOOK_SETUP.md](./TWILIO_WEBHOOK_SETUP.md)** - Guide for setting up Twilio webhooks

### Testing
- **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** - Comprehensive testing guide for the backend
- **[TEST_GUIDE.md](./TEST_GUIDE.md)** - Additional testing documentation

## Quick Links

### Health Check
```bash
curl http://localhost:3001/api/health
```

### Database Scripts
See [../scripts/README.md](../scripts/README.md) for database management scripts.

## Architecture Overview

The backend is built with:
- **Express.js** - Web framework
- **Supabase** - Database and authentication
- **Twilio** - Voice and SMS
- **OpenAI** - AI analysis and transcription
- **Socket.io** - Real-time updates

### Key Components

1. **Error Handling Infrastructure**
   - Retry Logic with exponential backoff
   - Circuit Breaker pattern
   - Correlation IDs for request tracking
   - Comprehensive error logging

2. **Services**
   - Scheduler Service - Automated task scheduling
   - Queue Service - Communication task management
   - Voice Service - Twilio call handling
   - Email Service - Email sending and templates
   - SMS Service - SMS messaging

3. **Controllers**
   - Health Check - System health monitoring
   - Lead Management - Lead CRUD operations
   - Appointment Management - Booking and scheduling
   - Voice - Call initiation and handling
   - Webhooks - Twilio callback handling

## Environment Variables

See `.env.example` for required environment variables.

## Getting Started

1. Install dependencies: `pnpm install`
2. Set up environment variables: `cp .env.example .env`
3. Run database migrations: `node scripts/run-migration-supabase.js`
4. Start the server: `pnpm start`

## Monitoring

- Health endpoint: `GET /api/health`
- Check logs for correlation IDs
- Monitor circuit breaker state transitions
- Watch for scheduler alerts

## Support

For issues or questions, refer to the specific documentation files above or check the main project documentation in `docs/`.
