#!/usr/bin/env node
/**
 * Seed Admin User Script
 * 
 * Creates an admin user in the database for testing/development.
 * 
 * Usage: 
 *   node scripts/seed-admin-user.js
 *   node scripts/seed-admin-user.js --email admin@example.com --name "Admin User"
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

function parseArgs() {
  const args = process.argv.slice(2);
  const config = {
    email: 'admin@acmesolarsolar.com',
    name: 'Admin User',
    role: 'admin'
  };
  
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--email' && args[i + 1]) {
      config.email = args[i + 1];
      i++;
    } else if (args[i] === '--name' && args[i + 1]) {
      config.name = args[i + 1];
      i++;
    } else if (args[i] === '--role' && args[i + 1]) {
      config.role = args[i + 1];
      i++;
    }
  }
  
  return config;
}

async function createAdminUser(config) {
  try {
    console.log('');
    console.log('👤 Creating Admin User');
    console.log('='.repeat(50));
    console.log('');
    console.log(`Email: ${config.email}`);
    console.log(`Name: ${config.name}`);
    console.log(`Role: ${config.role}`);
    console.log('');
    
    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id, email, name, role')
      .eq('email', config.email)
      .single();
    
    if (existingUser) {
      console.log('⚠️  User already exists:');
      console.log(`   ID: ${existingUser.id}`);
      console.log(`   Email: ${existingUser.email}`);
      console.log(`   Name: ${existingUser.name}`);
      console.log(`   Role: ${existingUser.role}`);
      console.log('');
      console.log('To update this user, delete them first or use a different email.');
      console.log('');
      return existingUser;
    }
    
    // Create new user
    const userId = crypto.randomUUID();
    const { data: newUser, error } = await supabase
      .from('users')
      .insert({
        id: userId,
        email: config.email,
        name: config.name,
        role: config.role,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();
    
    if (error) {
      throw error;
    }
    
    console.log('✓ Admin user created successfully!');
    console.log('');
    console.log('User Details:');
    console.log(`   ID: ${newUser.id}`);
    console.log(`   Email: ${newUser.email}`);
    console.log(`   Name: ${newUser.name}`);
    console.log(`   Role: ${newUser.role}`);
    console.log('');
    console.log('⚠️  Note: This user is created in the database only.');
    console.log('   You may need to create a corresponding auth user in Supabase Auth.');
    console.log('');
    
    return newUser;
  } catch (error) {
    console.error('');
    console.error('❌ Error creating admin user:', error.message);
    console.error('');
    throw error;
  }
}

async function createAuthUser(email, password) {
  try {
    console.log('🔐 Creating Auth User...');
    console.log('');
    
    // Note: This requires admin privileges in Supabase Auth
    // For now, we'll just provide instructions
    console.log('To create an auth user, go to:');
    console.log(`   ${SUPABASE_URL}/project/_/auth/users`);
    console.log('');
    console.log('Or use the Supabase CLI:');
    console.log(`   supabase auth users create ${email} --password YOUR_PASSWORD`);
    console.log('');
  } catch (error) {
    console.error('Error creating auth user:', error.message);
  }
}

async function main() {
  try {
    const config = parseArgs();
    
    const user = await createAdminUser(config);
    
    if (user) {
      await createAuthUser(config.email);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('');
    console.error('❌ Fatal error:', error.message);
    console.error('');
    process.exit(1);
  }
}

main();
