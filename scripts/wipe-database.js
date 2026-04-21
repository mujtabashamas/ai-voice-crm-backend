#!/usr/bin/env node
/**
 * Wipe Database Script
 * 
 * WARNING: This script will DELETE ALL DATA from the database!
 * Use with extreme caution - only for development/testing environments.
 * 
 * Usage: node scripts/wipe-database.js [--confirm]
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing Supabase credentials in .env file');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Tables to wipe (in order to respect foreign key constraints)
const TABLES_TO_WIPE = [
  'communication_tasks',
  'call_logs',
  'sms_logs',
  'email_logs',
  'lead_sequence_tracking',
  'email_sequence_steps',
  'email_sequences',
  'email_templates',
  'appointments',
  'lead_documents',
  'leads',
  'users',
  'settings'
];

async function confirmWipe() {
  const args = process.argv.slice(2);
  
  if (!args.includes('--confirm')) {
    console.log('⚠️  WARNING: This will DELETE ALL DATA from the database!');
    console.log('⚠️  This action CANNOT be undone!');
    console.log('');
    console.log('To proceed, run:');
    console.log('  node scripts/wipe-database.js --confirm');
    console.log('');
    return false;
  }
  
  return true;
}

async function wipeTable(tableName) {
  try {
    console.log(`🗑️  Wiping table: ${tableName}...`);
    
    const { error, count } = await supabase
      .from(tableName)
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all rows
    
    if (error) {
      // If table doesn't exist, that's okay
      if (error.code === '42P01') {
        console.log(`   ⚠️  Table ${tableName} does not exist, skipping...`);
        return;
      }
      throw error;
    }
    
    console.log(`   ✓ Wiped ${tableName}`);
  } catch (error) {
    console.error(`   ❌ Error wiping ${tableName}:`, error.message);
    throw error;
  }
}

async function wipeDatabase() {
  console.log('');
  console.log('🚨 WIPING DATABASE 🚨');
  console.log('='.repeat(50));
  console.log('');
  
  let successCount = 0;
  let errorCount = 0;
  
  for (const table of TABLES_TO_WIPE) {
    try {
      await wipeTable(table);
      successCount++;
    } catch (error) {
      errorCount++;
      console.error(`Failed to wipe ${table}:`, error.message);
    }
  }
  
  console.log('');
  console.log('='.repeat(50));
  console.log(`✓ Successfully wiped ${successCount} tables`);
  if (errorCount > 0) {
    console.log(`❌ Failed to wipe ${errorCount} tables`);
  }
  console.log('');
  console.log('Database has been wiped clean!');
  console.log('');
}

async function main() {
  try {
    const confirmed = await confirmWipe();
    
    if (!confirmed) {
      process.exit(0);
    }
    
    console.log('');
    console.log('Starting database wipe in 3 seconds...');
    console.log('Press Ctrl+C to cancel');
    
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    await wipeDatabase();
    
    process.exit(0);
  } catch (error) {
    console.error('');
    console.error('❌ Fatal error:', error.message);
    console.error('');
    process.exit(1);
  }
}

main();
