#!/usr/bin/env node

/**
 * Create Supabase Storage Bucket for Lead Documents
 * 
 * This script creates the 'lead-documents' bucket in Supabase Storage
 * if it doesn't already exist.
 * 
 * Usage:
 *   node scripts/create-storage-bucket.js
 * 
 * Prerequisites:
 *   - SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env
 */

require('dotenv').config();
const { supabaseAdmin } = require('../src/lib/supabase');

async function createStorageBucket() {
  console.log('\n📦 Creating Supabase Storage Bucket: lead-documents\n');
  console.log('='.repeat(60));

  try {
    // Check if bucket already exists
    const { data: buckets, error: listError } = await supabaseAdmin.storage.listBuckets();

    if (listError) {
      console.error('❌ Error listing buckets:', listError.message);
      process.exit(1);
    }

    const bucketExists = buckets?.some((bucket) => bucket.name === 'lead-documents');

    if (bucketExists) {
      console.log('✅ Bucket "lead-documents" already exists');
      console.log('\nBucket details:');
      const bucket = buckets.find((b) => b.name === 'lead-documents');
      console.log(`  Name: ${bucket.name}`);
      console.log(`  Public: ${bucket.public}`);
      console.log(`  Created: ${bucket.created_at}`);
      return;
    }

    // Create the bucket
    console.log('Creating bucket "lead-documents"...');
    const { data, error } = await supabaseAdmin.storage.createBucket('lead-documents', {
      public: false, // Private bucket
      fileSizeLimit: 10485760, // 10MB
      allowedMimeTypes: [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/heic',
        'application/pdf',
      ],
    });

    if (error) {
      console.error('❌ Error creating bucket:', error.message);
      
      // Check if it's a permission error
      if (error.message.includes('permission') || error.message.includes('403')) {
        console.error('\n⚠️  Permission denied. Make sure:');
        console.error('   1. SUPABASE_SERVICE_ROLE_KEY is set correctly');
        console.error('   2. The service role key has storage admin permissions');
        console.error('\n   You may need to create the bucket manually in Supabase Dashboard:');
        console.error('   1. Go to Storage → New Bucket');
        console.error('   2. Name: lead-documents');
        console.error('   3. Set to Private');
        console.error('   4. Enable RLS');
      }
      
      process.exit(1);
    }

    console.log('✅ Bucket "lead-documents" created successfully!');
    console.log('\nBucket configuration:');
    console.log('  Name: lead-documents');
    console.log('  Public: false (private)');
    console.log('  File size limit: 10MB');
    console.log('  Allowed types: JPG, PNG, HEIC, PDF');
    console.log('\n✅ Storage bucket is ready for document uploads!\n');
  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  createStorageBucket().catch((error) => {
    console.error('❌ Fatal error:', error.message);
    process.exit(1);
  });
}

module.exports = { createStorageBucket };
