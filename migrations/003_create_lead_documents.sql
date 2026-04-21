-- Migration: Create lead_documents table for utility usage uploads
-- Purpose: Store metadata for uploaded utility bills and usage screenshots
-- Date: 2026-01-26

-- Create lead_documents table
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

-- Create index for faster lookups by lead_id
CREATE INDEX IF NOT EXISTS idx_lead_documents_lead_id ON lead_documents(lead_id);

-- Create index for doc_type filtering
CREATE INDEX IF NOT EXISTS idx_lead_documents_doc_type ON lead_documents(doc_type);

-- Add comment explaining the table
COMMENT ON TABLE lead_documents IS 'Stores metadata for utility usage screenshots and bill PDFs uploaded by leads';
COMMENT ON COLUMN lead_documents.storage_path IS 'Path in Supabase Storage bucket (lead-documents)';
COMMENT ON COLUMN lead_documents.doc_type IS 'Type of document: usage_screenshot or bill_pdf';
COMMENT ON COLUMN lead_documents.file_name IS 'Original filename from user upload';
