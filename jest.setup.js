// Populate dummy env vars so modules that read config at import time
// can load. Individual tests still mock their own dependencies as needed.
process.env.SUPABASE_URL = process.env.SUPABASE_URL || "https://test.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "test-service-role-key";
process.env.OPENAI_API_KEY = process.env.OPENAI_API_KEY || "sk-test";
process.env.OPENAI_VECTOR_STORE_ID = process.env.OPENAI_VECTOR_STORE_ID || "vs_test";
process.env.TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || "ACtest0000000000000000000000000000";
process.env.TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN || "test-auth-token";
process.env.TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER || "+12025550111";
process.env.RESEND_API_KEY = process.env.RESEND_API_KEY || "re_test";
process.env.EMAIL_FROM = process.env.EMAIL_FROM || "Test <noreply@example.com>";
process.env.GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "test-google-client-id";
process.env.GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || "test-google-secret";
process.env.GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || "http://localhost:8000/auth/callback";
process.env.LIVE_TRANSFER_NUMBER = process.env.LIVE_TRANSFER_NUMBER || "+12025550999";
process.env.BASE_URL = process.env.BASE_URL || "http://localhost:8000";
process.env.PUBLIC_URL = process.env.PUBLIC_URL || "http://localhost:8000";
process.env.FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";
