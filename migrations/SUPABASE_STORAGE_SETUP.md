# Supabase Storage Setup for Lead Documents

## Required Bucket: `lead-documents`

This bucket stores utility usage screenshots and bill PDFs uploaded by leads.

### Setup Steps

1. **Create the bucket in Supabase Dashboard:**
   - Go to Storage → New Bucket
   - Name: `lead-documents`
   - **Important:** Set to **Private** (not public)
   - Enable RLS (Row Level Security)

2. **Configure RLS Policies:**

   The bucket should be private, but the backend uses the service role key to upload/access files.
   Signed URLs are generated for viewing/downloading documents.

   **Policy for service role (automatic):**
   - Service role key bypasses RLS, so no policy needed for backend operations

   **Optional: If you want to allow authenticated users to view:**
   ```sql
   -- Allow authenticated users to view files
   CREATE POLICY "Authenticated users can view lead documents"
   ON storage.objects FOR SELECT
   USING (bucket_id = 'lead-documents' AND auth.role() = 'authenticated');
   ```

3. **Verify bucket exists:**
   - The migration `003_create_lead_documents.sql` creates the database table
   - Make sure the bucket `lead-documents` exists in Supabase Storage before testing uploads

### File Structure

Files are stored with the following path structure:
```
lead-documents/
  {lead_id}/
    lead_{lead_id}_{doc_type}_{timestamp}.{ext}
```

Example:
```
lead-documents/
  82350b11-2d39-41f6-bc2d-6f4ddfd5c9fd/
    lead_82350b11-2d39-41f6-bc2d-6f4ddfd5c9fd_usage_screenshot_1706284800000.jpg
```

### File Limits

- **Max file size:** 10MB
- **Allowed types:** JPG, PNG, HEIC, PDF
- **Signed URL expiry:** 1 hour (configurable in `document.service.js`)
