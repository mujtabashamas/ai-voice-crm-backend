#!/usr/bin/env node

/**
 * Create lead_documents table using Supabase JS client
 * This script executes the migration SQL directly
 * 
 * Usage: node scripts/create-lead-documents-table.js
 */

require('dotenv').config();
const { supabaseAdmin } = require('../src/lib/supabase');

const migrationSQL = `
-- Migration: Create lead_documents table for utility usage uploads
CREATE TABLE IF NOT EXISTS lead_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    storage_path TEXT NOT NULL,
    doc_type VARCHAR(50) NOT NULL CHECK (doc_type IN ('usage_screenshot', 'bill_pdf')),
    file_name TEXT NOT NULL,
    file_size INTEGER,
    mime_type VARCHAR(100),
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lead_documents_lead_id ON lead_documents(lead_id);
CREATE INDEX IF NOT EXISTS idx_lead_documents_doc_type ON lead_documents(doc_type);
`;

async function createTable() {
  console.log('\n📦 Creating lead_documents table in Supabase\n');
  console.log('='.repeat(60));

  try {
    // Supabase JS client doesn't support raw SQL execution directly
    // We need to use the REST API or tell user to run in SQL Editor
    console.log('⚠️  Supabase JS client cannot execute raw DDL SQL directly.');
    console.log('\n📝 Please run this SQL in Supabase SQL Editor:\n');
    console.log('─'.repeat(60));
    console.log(migrationSQL);
    console.log('─'.repeat(60));
    console.log('\nSteps:');
    console.log('1. Go to: https://supabase.com/dashboard');
    console.log('2. Select your project');
    console.log('3. Go to SQL Editor → New Query');
    console.log('4. Copy and paste the SQL above');
    console.log('5. Click "Run"\n');

    // Try to verify if table exists
    console.log('🔍 Checking if table already exists...');
    const { error } = await supabaseAdmin.from('lead_documents').select('id').limit(1);

    if (error) {
      if (error.message.includes('does not exist') || error.message.includes('relation')) {
        console.log('❌ Table does not exist yet - please run the SQL above\n');
      } else {
        console.log('⚠️  Error checking table:', error.message);
      }
    } else {
      console.log('✅ Table "lead_documents" already exists!\n');
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  createTable();
}

module.exports = { createTable };
