const express = require('express');
const router = express.Router();
const documentController = require('../controllers/document.controller');

// Upload document for a lead
router.post('/:leadId/upload', documentController.uploadDocument);

// Get all documents for a lead
router.get('/:leadId', documentController.getLeadDocuments);

// Delete a document
router.delete('/:documentId', documentController.deleteDocument);

module.exports = router;
