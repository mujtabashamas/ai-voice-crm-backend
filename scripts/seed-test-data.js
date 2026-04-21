#!/usr/bin/env node
/**
 * Seed Test Data Script
 * 
 * Creates sample test data for development/testing.
 * 
 * Usage: node scripts/seed-test-data.js
 */

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto');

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

async function seedLeads() {
  console.log('📋 Creating test leads...');
  
  const leads = [
    {
      id: crypto.randomUUID(),
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '+14155551234',
      type: 'warm',
      status: 'new',
      address: '123 Main St, San Francisco, CA 94102',
      utility_provider: 'PG&E',
      created_at: new Date().toISOString()
    },
    {
      id: crypto.randomUUID(),
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      phone: '+14155555678',
      type: 'hot',
      status: 'contacted',
      address: '456 Oak Ave, Los Angeles, CA 90001',
      utility_provider: 'SCE',
      created_at: new Date().toISOString()
    },
    {
      id: crypto.randomUUID(),
      name: 'Bob Johnson',
      email: 'bob.johnson@example.com',
      phone: '+16195559012',
      type: 'cold',
      status: 'new',
      address: '789 Pine Rd, San Diego, CA 92101',
      utility_provider: 'SDGE',
      created_at: new Date().toISOString()
    }
  ];
  
  const { data, error } = await supabase
    .from('leads')
    .insert(leads)
    .select();
  
  if (error) {
    console.error('   ❌ Error creating leads:', error.message);
    return [];
  }
  
  console.log(`   ✓ Created ${data.length} test leads`);
  return data;
}

async function seedSettings() {
  console.log('⚙️  Creating default settings...');
  
  const settings = {
    id: crypto.randomUUID(),
    business_hours_start: '09:00',
    business_hours_end: '17:00',
    timezone: 'America/Los_Angeles',
    quiet_hours_enabled: true,
    quiet_hours_start: '20:00',
    quiet_hours_end: '09:00',
    max_daily_calls: 100,
    max_daily_sms: 200,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  
  const { data, error } = await supabase
    .from('settings')
    .insert(settings)
    .select()
    .single();
  
  if (error) {
    console.error('   ❌ Error creating settings:', error.message);
    return null;
  }
  
  console.log('   ✓ Created default settings');
  return data;
}

async function seedEmailTemplates() {
  console.log('📧 Creating email templates...');
  
  const templates = [
    {
      id: crypto.randomUUID(),
      name: 'Welcome Email',
      subject: 'Welcome to Acme Solar',
      body: 'Hi {{name}},\n\nThank you for your interest in solar energy!\n\nBest regards,\nAcme Solar Team',
      type: 'welcome',
      created_at: new Date().toISOString()
    },
    {
      id: crypto.randomUUID(),
      name: 'Follow-up Email',
      subject: 'Following up on your solar inquiry',
      body: 'Hi {{name}},\n\nI wanted to follow up on your interest in solar panels.\n\nBest regards,\nAcme Solar Team',
      type: 'followup',
      created_at: new Date().toISOString()
    }
  ];
  
  const { data, error } = await supabase
    .from('email_templates')
    .insert(templates)
    .select();
  
  if (error) {
    console.error('   ❌ Error creating email templates:', error.message);
    return [];
  }
  
  console.log(`   ✓ Created ${data.length} email templates`);
  return data;
}

async function main() {
  try {
    console.log('');
    console.log('🌱 Seeding Test Data');
    console.log('='.repeat(50));
    console.log('');
    
    const leads = await seedLeads();
    const settings = await seedSettings();
    const templates = await seedEmailTemplates();
    
    console.log('');
    console.log('='.repeat(50));
    console.log('✓ Test data seeded successfully!');
    console.log('');
    console.log('Summary:');
    console.log(`   Leads: ${leads.length}`);
    console.log(`   Settings: ${settings ? 1 : 0}`);
    console.log(`   Email Templates: ${templates.length}`);
    console.log('');
    
    process.exit(0);
  } catch (error) {
    console.error('');
    console.error('❌ Fatal error:', error.message);
    console.error('');
    process.exit(1);
  }
}

main();
