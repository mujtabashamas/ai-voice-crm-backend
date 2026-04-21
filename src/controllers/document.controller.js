const documentService = require('../services/document.service');

/**
 * Upload a document for a lead
 * POST /api/documents/:leadId/upload
 * Body: FormData with 'file' field and 'docType' field
 * Uses express-fileupload middleware (configured in app.js)
 */
const uploadDocument = async (req, res, next) => {
  try {
    const { leadId } = req.params;
    const { docType } = req.body;

    if (!docType || !['usage_screenshot', 'bill_pdf'].includes(docType)) {
      return res.apiResponse(400, 'Invalid or missing docType');
    }

    if (!req.files || !req.files.file) {
      return res.apiResponse(400, 'No file uploaded');
    }

    const file = req.files.file;

    // Validate file type
    const allowedMimeTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/heic',
      'application/pdf',
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      return res.apiResponse(
        400,
        'Invalid file type. Allowed: JPG, PNG, HEIC, PDF'
      );
    }

    // Validate file size (10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return res.apiResponse(400, 'File size exceeds 10MB limit');
    }

    // Convert express-fileupload file to format expected by service
    const fileObject = {
      buffer: file.data,
      originalname: file.name,
      mimetype: file.mimetype,
      size: file.size,
    };

    const document = await documentService.uploadDocument(
      leadId,
      fileObject,
      docType
    );

    return res.apiResponse(201, 'Document uploaded successfully', document);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all documents for a lead
 * GET /api/documents/:leadId
 */
const getLeadDocuments = async (req, res, next) => {
  try {
    const { leadId } = req.params;
    const documents = await documentService.getLeadDocuments(leadId);
    return res.apiResponse(200, 'Documents retrieved successfully', documents);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a document
 * DELETE /api/documents/:documentId
 */
const deleteDocument = async (req, res, next) => {
  try {
    const { documentId } = req.params;
    await documentService.deleteDocument(documentId);
    return res.apiResponse(200, 'Document deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadDocument,
  getLeadDocuments,
  deleteDocument,
};
