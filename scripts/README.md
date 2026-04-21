# Scripts Directory

This directory contains utility scripts for database management, setup, and maintenance.

## 🗄️ Database Management Scripts

### Wipe Database
**File**: `wipe-database.js`

Deletes all data from the database. Use with extreme caution!

```bash
# Show warning (safe mode)
node scripts/wipe-database.js

# Actually wipe the database
node scripts/wipe-database.js --confirm
```

⚠️ **WARNING**: This will DELETE ALL DATA and cannot be undone! Only use in development.

**What it does**:
- Deletes all records from all tables
- Respects foreign key constraints
- Shows progress for each table
- Requires `--confirm` flag for safety

---

### Seed Admin User
**File**: `seed-admin-user.js`

Creates an admin user in the database.

```bash
# Create default admin user
node scripts/seed-admin-user.js

# Create custom admin user
node scripts/seed-admin-user.js --email admin@example.com --name "Admin User"

# Create with specific role
node scripts/seed-admin-user.js --email user@example.com --name "Test User" --role user
```

**Default values**:
- Email: `admin@acmesolarsolar.com`
- Name: `Admin User`
- Role: `admin`

**What it does**:
- Creates a user in the `users` table
- Checks if user already exists
- Provides instructions for creating auth user in Supabase

---

### Seed Test Data
**File**: `seed-test-data.js`

Creates sample test data for development.

```bash
node scripts/seed-test-data.js
```

**What it creates**:
- 3 test leads (warm, hot, cold) with different utility providers
- Default system settings (business hours, quiet hours, etc.)
- 2 email templates (welcome, follow-up)

**Sample leads**:
- John Doe (warm, PG&E, San Francisco)
- Jane Smith (hot, SCE, Los Angeles)
- Bob Johnson (cold, SDGE, San Diego)

---

## 🔧 Setup Scripts

### Setup Knowledge Base
**File**: `setup-knowledge-base.js`

Sets up the vector store and knowledge base for RAG (Retrieval Augmented Generation).

```bash
node scripts/setup-knowledge-base.js
```

### Ingest Vectors
**File**: `ingest_vectors.js`

Ingests documents into the vector store for semantic search.

```bash
node scripts/ingest_vectors.js
```

### Create Vector Store
**File**: `create-vector-store.js`

Creates the vector store tables and indexes in Supabase.

```bash
node scripts/create-vector-store.js
```

---

## 📦 Migration Scripts

### Run Migration
**File**: `run-migration.js`

Runs database migrations.

```bash
node scripts/run-migration.js
```

### Run Migration (Supabase)
**File**: `run-migration-supabase.js`

Runs Supabase-specific migrations.

```bash
node scripts/run-migration-supabase.js
```

---

## 🛠️ Utility Scripts

### Cleanup Invalid Phones
**File**: `cleanup-invalid-phones.js`

Cleans up invalid phone numbers in the database.

```bash
node scripts/cleanup-invalid-phones.js
```

### Create Storage Bucket
**File**: `create-storage-bucket.js`

Creates storage buckets in Supabase for file uploads.

```bash
node scripts/create-storage-bucket.js
```

### Create Lead Documents Table
**File**: `create-lead-documents-table.js`

Creates the lead_documents table for document management.

```bash
node scripts/create-lead-documents-table.js
```

---

## 📝 SQL Scripts

### Setup Email Tables
**File**: `setup_email_tables.sql`

SQL script to create email-related tables.

### Setup Vector
**File**: `setup_vector.sql`

SQL script to set up vector search functionality.

### Add Cost Breakdown Field
**File**: `add-cost-breakdown-field.sql`

SQL script to add cost breakdown field to relevant tables.

---

## 🚀 Quick Start

For a fresh development environment:

```bash
# 1. Wipe existing data (if needed)
node scripts/wipe-database.js --confirm

# 2. Create admin user
node scripts/seed-admin-user.js

# 3. Seed test data
node scripts/seed-test-data.js

# 4. Setup knowledge base (optional)
node scripts/setup-knowledge-base.js
```

---

## ⚠️ Important Notes

1. **Never run wipe-database.js in production!**
2. All scripts require proper `.env` configuration
3. Scripts use `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
4. Test scripts are safe to run multiple times
5. Seed scripts check for existing data before inserting

---

## 🔍 Troubleshooting

**"Missing Supabase credentials"**
- Check your `.env` file has `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`

**"Table does not exist"**
- Run migrations first: `node scripts/run-migration.js`

**"User already exists"**
- Use a different email or delete the existing user first

**Permission errors**
- Ensure you're using the service role key, not the anon key
