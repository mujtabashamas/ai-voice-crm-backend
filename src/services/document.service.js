const { supabaseAdmin } = require('../lib/supabase');
const path = require('path');

class DocumentService {
  /**
   * Upload a document to Supabase Storage and save metadata
   * @param {string} leadId - Lead UUID
   * @param {Object} file - File object with { buffer, originalname, mimetype, size }
   * @param {string} docType - 'usage_screenshot' or 'bill_pdf'
   * @returns {Object} Document metadata
   */
  async uploadDocument(leadId, file, docType) {
    if (!leadId) {
      throw { statusCode: 400, message: 'Lead ID is required' };
    }

    if (!file) {
      throw { statusCode: 400, message: 'File is required' };
    }

    if (!['usage_screenshot', 'bill_pdf'].includes(docType)) {
      throw { statusCode: 400, message: 'Invalid document type' };
    }

    // Validate file type
    const allowedMimeTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/heic',
      'application/pdf',
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw {
        statusCode: 400,
        message: 'Invalid file type. Allowed: JPG, PNG, HEIC, PDF',
      };
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      throw { statusCode: 400, message: 'File size exceeds 10MB limit' };
    }

    try {
      // Generate unique filename
      const timestamp = Date.now();
      const ext = path.extname(file.originalname);
      const fileName = `lead_${leadId}_${docType}_${timestamp}${ext}`;
      const storagePath = `${leadId}/${fileName}`;

      // Upload to Supabase Storage bucket "lead-documents"
      const { data: uploadData, error: uploadError } =
        await supabaseAdmin.storage
          .from('lead-documents')
          .upload(storagePath, file.buffer, {
            contentType: file.mimetype,
            upsert: false, // Don't overwrite existing files
          });

      if (uploadError) {
        console.error('[DocumentService] Upload error:', uploadError);
        throw {
          statusCode: 500,
          message: `Failed to upload file: ${uploadError.message}`,
        };
      }

      console.log('[DocumentService] ✓ File uploaded to Supabase Storage');

      // Save metadata to database
      const { data: documentData, error: dbError } = await supabaseAdmin
        .from('lead_documents')
        .insert({
          lead_id: leadId,
          storage_path: storagePath,
          doc_type: docType,
          file_name: file.originalname,
          file_size: file.size,
          mime_type: file.mimetype,
        })
        .select()
        .single();

      if (dbError) {
        console.error('[DocumentService] Database error:', dbError);
        // Try to clean up uploaded file
        await supabaseAdmin.storage
          .from('lead-documents')
          .remove([storagePath]);
        throw {
          statusCode: 500,
          message: `Failed to save document metadata: ${dbError.message}`,
        };
      }

      console.log('[DocumentService] ✓ Document metadata saved');

      return {
        id: documentData.id,
        lead_id: documentData.lead_id,
        storage_path: documentData.storage_path,
        doc_type: documentData.doc_type,
        file_name: documentData.file_name,
        file_size: documentData.file_size,
        mime_type: documentData.mime_type,
        uploaded_at: documentData.uploaded_at,
      };
    } catch (error) {
      console.error('[DocumentService] Error:', error);
      throw error;
    }
  }

  /**
   * Get all documents for a lead
   * @param {string} leadId - Lead UUID
   * @returns {Array} List of documents with signed URLs
   */
  async getLeadDocuments(leadId) {
    if (!leadId) {
      throw { statusCode: 400, message: 'Lead ID is required' };
    }

    try {
      // Fetch document metadata from database
      const { data: documents, error } = await supabaseAdmin
        .from('lead_documents')
        .select('*')
        .eq('lead_id', leadId)
        .order('uploaded_at', { ascending: false });

      if (error) {
        throw { statusCode: 500, message: error.message };
      }

      // Generate signed URLs for each document (valid for 1 hour)
      const documentsWithUrls = await Promise.all(
        documents.map(async (doc) => {
          const { data: urlData, error: urlError } =
            await supabaseAdmin.storage
              .from('lead-documents')
              .createSignedUrl(doc.storage_path, 3600); // 1 hour expiry

          if (urlError) {
            console.error(
              `[DocumentService] Failed to generate signed URL for ${doc.storage_path}:`,
              urlError
            );
            return {
              ...doc,
              signed_url: null,
              url_error: urlError.message,
            };
          }

          return {
            ...doc,
            signed_url: urlData.signedUrl,
          };
        })
      );

      return documentsWithUrls;
    } catch (error) {
      console.error('[DocumentService] Error fetching documents:', error);
      throw error;
    }
  }

  /**
   * Delete a document
   * @param {string} documentId - Document UUID
   * @returns {boolean} Success status
   */
  async deleteDocument(documentId) {
    if (!documentId) {
      throw { statusCode: 400, message: 'Document ID is required' };
    }

    try {
      // Get document metadata
      const { data: document, error: fetchError } = await supabaseAdmin
        .from('lead_documents')
        .select('storage_path')
        .eq('id', documentId)
        .single();

      if (fetchError || !document) {
        throw { statusCode: 404, message: 'Document not found' };
      }

      // Delete from storage
      const { error: storageError } = await supabaseAdmin.storage
        .from('lead-documents')
        .remove([document.storage_path]);

      if (storageError) {
        console.error('[DocumentService] Storage deletion error:', storageError);
        // Continue with DB deletion even if storage deletion fails
      }

      // Delete from database
      const { error: dbError } = await supabaseAdmin
        .from('lead_documents')
        .delete()
        .eq('id', documentId);

      if (dbError) {
        throw { statusCode: 500, message: dbError.message };
      }

      return true;
    } catch (error) {
      console.error('[DocumentService] Error deleting document:', error);
      throw error;
    }
  }
}

module.exports = new DocumentService();
