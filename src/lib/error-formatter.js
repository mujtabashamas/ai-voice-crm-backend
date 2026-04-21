/**
 * Error Response Formatter
 * 
 * Provides standardized error responses with correlation IDs for tracking
 */

const { v4: uuidv4 } = require('crypto');

// Error code constants
const ERROR_CODES = {
  CONNECTION_TIMEOUT: 'CONNECTION_TIMEOUT',
  CONNECTION_FAILED: 'CONNECTION_FAILED',
  CIRCUIT_BREAKER_OPEN: 'CIRCUIT_BREAKER_OPEN',
  INTERNATIONAL_CALL_BLOCKED: 'INTERNATIONAL_CALL_BLOCKED',
  DUPLICATE_CALL: 'DUPLICATE_CALL',
  DUPLICATE_REQUEST: 'DUPLICATE_REQUEST',
  INVALID_TOKEN: 'INVALID_TOKEN',
  STALE_REQUEST: 'STALE_REQUEST',
  VALIDATION_ERROR: 'VALIDATION_ERROR'
};

/**
 * Generate a correlation ID for tracking
 * @returns {string} UUID v4 correlation ID
 */
function generateCorrelationId() {
  // Use crypto.randomUUID if available, otherwise generate manually
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  
  // Fallback: generate UUID v4 manually
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Format an error into a standardized response
 * @param {Object} options - Error options
 * @param {string} options.code - Machine-readable error code
 * @param {string} options.message - User-friendly error message
 * @param {any} options.details - Additional error details
 * @param {string} options.correlationId - Optional correlation ID (generated if not provided)
 * @param {Error} options.originalError - Original error object for logging
 * @returns {Object} Formatted error response
 */
function formatError({ code, message, details, correlationId, originalError }) {
  const errorResponse = {
    success: false,
    error: {
      code: code || ERROR_CODES.VALIDATION_ERROR,
      message: message || 'An error occurred',
      correlationId: correlationId || generateCorrelationId(),
      timestamp: Date.now()
    }
  };
  
  if (details) {
    errorResponse.error.details = details;
  }
  
  // Log error with correlation ID for debugging
  if (originalError) {
    console.error(`[ErrorFormatter] ${errorResponse.error.correlationId}:`, {
      code: errorResponse.error.code,
      message: errorResponse.error.message,
      originalError: originalError.message,
      stack: originalError.stack
    });
  }
  
  return errorResponse;
}

/**
 * Format a connection timeout error
 * @param {Error} error - Original error
 * @param {string} operation - Operation that timed out
 * @param {number} timeout - Timeout value in ms
 * @returns {Object} Formatted error response
 */
function formatConnectionTimeoutError(error, operation, timeout) {
  return formatError({
    code: ERROR_CODES.CONNECTION_TIMEOUT,
    message: `Connection timeout while ${operation}. Please try again.`,
    details: {
      operation,
      timeout,
      error: error.message
    },
    originalError: error
  });
}

/**
 * Format a connection failed error
 * @param {Error} error - Original error
 * @param {string} operation - Operation that failed
 * @returns {Object} Formatted error response
 */
function formatConnectionFailedError(error, operation) {
  return formatError({
    code: ERROR_CODES.CONNECTION_FAILED,
    message: `Connection failed while ${operation}. Please try again.`,
    details: {
      operation,
      error: error.message
    },
    originalError: error
  });
}

/**
 * Format a circuit breaker open error
 * @param {string} service - Service name
 * @returns {Object} Formatted error response
 */
function formatCircuitBreakerOpenError(service) {
  return formatError({
    code: ERROR_CODES.CIRCUIT_BREAKER_OPEN,
    message: `Service temporarily unavailable. Please try again in a moment.`,
    details: {
      service,
      reason: 'Circuit breaker is open due to repeated failures'
    }
  });
}

/**
 * Format an international call blocked error
 * @param {string} phoneNumber - Phone number
 * @param {string} country - Destination country
 * @returns {Object} Formatted error response
 */
function formatInternationalCallBlockedError(phoneNumber, country) {
  return formatError({
    code: ERROR_CODES.INTERNATIONAL_CALL_BLOCKED,
    message: 'International calls are not supported. Please use a domestic phone number.',
    details: {
      phoneNumber,
      country
    }
  });
}

/**
 * Format a duplicate call error
 * @param {string} phoneNumber - Phone number
 * @returns {Object} Formatted error response
 */
function formatDuplicateCallError(phoneNumber) {
  return formatError({
    code: ERROR_CODES.DUPLICATE_CALL,
    message: 'A call to this number is already in progress',
    details: {
      phoneNumber
    }
  });
}

/**
 * Format a duplicate request error
 * @param {string} requestId - Request ID
 * @returns {Object} Formatted error response
 */
function formatDuplicateRequestError(requestId) {
  return formatError({
    code: ERROR_CODES.DUPLICATE_REQUEST,
    message: 'This request has already been processed',
    details: {
      requestId
    }
  });
}

/**
 * Format an invalid token error
 * @returns {Object} Formatted error response
 */
function formatInvalidTokenError() {
  return formatError({
    code: ERROR_CODES.INVALID_TOKEN,
    message: 'Invalid or missing authentication token'
  });
}

/**
 * Format a stale request error
 * @param {number} timestamp - Request timestamp
 * @param {number} maxAge - Maximum allowed age in seconds
 * @returns {Object} Formatted error response
 */
function formatStaleRequestError(timestamp, maxAge) {
  return formatError({
    code: ERROR_CODES.STALE_REQUEST,
    message: 'Request timestamp is too old',
    details: {
      timestamp,
      maxAgeSeconds: maxAge
    }
  });
}

/**
 * Format a validation error
 * @param {string} message - Validation error message
 * @param {Object} details - Validation details
 * @returns {Object} Formatted error response
 */
function formatValidationError(message, details) {
  return formatError({
    code: ERROR_CODES.VALIDATION_ERROR,
    message,
    details
  });
}

module.exports = {
  ERROR_CODES,
  generateCorrelationId,
  formatError,
  formatConnectionTimeoutError,
  formatConnectionFailedError,
  formatCircuitBreakerOpenError,
  formatInternationalCallBlockedError,
  formatDuplicateCallError,
  formatDuplicateRequestError,
  formatInvalidTokenError,
  formatStaleRequestError,
  formatValidationError
};
