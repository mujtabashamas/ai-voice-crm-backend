# Scripts Quick Reference

## Most Common Commands

### 🔄 Fresh Start (Development)
```bash
# Complete reset and setup
node scripts/wipe-database.js --confirm
node scripts/seed-admin-user.js
node scripts/seed-test-data.js
```

### 👤 Create Users
```bash
# Default admin
node scripts/seed-admin-user.js

# Custom admin
node scripts/seed-admin-user.js --email admin@company.com --name "Admin Name"

# Regular user
node scripts/seed-admin-user.js --email user@company.com --name "User Name" --role user
```

### 🗑️ Wipe Database
```bash
# Safe mode (shows warning)
node scripts/wipe-database.js

# Actually wipe (DANGEROUS!)
node scripts/wipe-database.js --confirm
```

### 🌱 Seed Test Data
```bash
# Creates 3 leads, settings, and templates
node scripts/seed-test-data.js
```

---

## Script Locations

All scripts are in: `apps/ai-voice-crm-backend/scripts/`

Run from backend root: `cd apps/ai-voice-crm-backend`

---

## Environment Requirements

All scripts need `.env` file with:
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

---

## Safety Notes

⚠️ **NEVER run wipe-database.js in production!**

✅ Safe to run multiple times:
- `seed-admin-user.js` (checks for existing)
- `seed-test-data.js` (creates new records)

❌ Destructive (requires --confirm):
- `wipe-database.js` (deletes everything)

---

## Typical Workflows

### New Developer Setup
```bash
# 1. Clone repo
# 2. Copy .env file
# 3. Run:
node scripts/seed-admin-user.js
node scripts/seed-test-data.js
```

### Reset Test Environment
```bash
node scripts/wipe-database.js --confirm
node scripts/seed-test-data.js
```

### Add New Admin
```bash
node scripts/seed-admin-user.js --email newadmin@company.com --name "New Admin"
```

---

## Troubleshooting

**Script won't run**
- Check you're in `apps/ai-voice-crm-backend` directory
- Verify `.env` file exists and has correct values

**"Missing Supabase credentials"**
- Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to `.env`

**"User already exists"**
- Use different email or delete existing user first

**"Table does not exist"**
- Run migrations first (check migrations folder)
