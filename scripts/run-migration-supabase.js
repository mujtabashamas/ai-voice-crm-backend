#!/usr/bin/env node

/**
 * Migration Runner Script (Supabase)
 * Runs SQL migration files using Supabase JS client
 * 
 * Usage: node scripts/run-migration-supabase.js migrations/003_create_lead_documents.sql
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { supabaseAdmin } = require('../src/lib/supabase');

const migrationFile = process.argv[2];

if (!migrationFile) {
  console.error('❌ Usage: node scripts/run-migration-supabase.js <migration-file.sql>');
  console.error('   Example: node scripts/run-migration-supabase.js migrations/003_create_lead_documents.sql');
  process.exit(1);
}

const filePath = path.resolve(process.cwd(), migrationFile);

if (!fs.existsSync(filePath)) {
  console.error(`❌ Migration file not found: ${filePath}`);
  process.exit(1);
}

const sql = fs.readFileSync(filePath, 'utf8');

async function runMigration() {
  console.log(`📄 Reading migration: ${migrationFile}`);
  console.log(`🔗 Connecting to Supabase...\n`);

  try {
    // Split SQL into individual statements (by semicolon, but handle multi-line statements)
    const statements = sql
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith('--'));

    console.log(`📝 Executing ${statements.length} SQL statement(s)...\n`);

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      // Skip comments
      if (statement.startsWith('--') || statement.length === 0) {
        continue;
      }

      try {
        console.log(`Executing statement ${i + 1}/${statements.length}...`);
        const { error } = await supabaseAdmin.rpc('exec_sql', {
          sql_query: statement + ';',
        });

        // If RPC doesn't exist, try direct query (Supabase might not have exec_sql)
        if (error && error.message.includes('function') && error.message.includes('does not exist')) {
          // Fallback: Use Supabase's REST API to execute SQL
          console.log('⚠️  RPC method not available, trying direct execution...');
          
          // For CREATE TABLE, we can use Supabase's table creation via REST API
          // But the easiest is to tell user to run in SQL Editor
          console.error('\n❌ Direct SQL execution via JS client is not supported.');
          console.error('   Please run this migration in Supabase SQL Editor:\n');
          console.error('   1. Go to Supabase Dashboard → SQL Editor');
          console.error('   2. Click "New Query"');
          console.error('   3. Paste the SQL from the migration file');
          console.error('   4. Click "Run"\n');
          console.error('   Or set DATABASE_URL in .env to use the pg client script.\n');
          process.exit(1);
        }

        if (error) {
          // Some errors are expected (e.g., IF NOT EXISTS)
          if (
            error.message.includes('already exists') ||
            error.message.includes('duplicate') ||
            error.message.includes('IF NOT EXISTS')
          ) {
            console.log(`⚠️  ${error.message.split('\n')[0]} (this is OK)\n`);
          } else {
            throw error;
          }
        } else {
          console.log(`✅ Statement ${i + 1} executed successfully\n`);
        }
      } catch (error) {
        console.error(`❌ Statement ${i + 1} failed:`, error.message);
        throw error;
      }
    }

    console.log('✨ Migration completed successfully!\n');

    // Verify table was created
    console.log('🔍 Verifying table "lead_documents"...');
    const { data, error: checkError } = await supabaseAdmin
      .from('lead_documents')
      .select('id')
      .limit(1);

    if (checkError) {
      if (checkError.message.includes('does not exist') || checkError.message.includes('relation')) {
        console.log('❌ Table "lead_documents" not found');
        console.log('   The migration may have failed. Please check the SQL Editor for errors.');
      } else {
        console.log('⚠️  Could not verify table:', checkError.message);
      }
    } else {
      console.log('✅ Table "lead_documents" exists and is accessible');
    }
  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    console.error('\n💡 Alternative: Run the SQL directly in Supabase SQL Editor:');
    console.error('   1. Go to Supabase Dashboard → SQL Editor');
    console.error('   2. Click "New Query"');
    console.error('   3. Copy the SQL from:', migrationFile);
    console.error('   4. Paste and click "Run"\n');
    process.exit(1);
  }
}

runMigration();
