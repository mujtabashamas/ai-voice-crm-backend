/**
 * Retry Logic with Exponential Backoff
 * 
 * Automatically retries failed operations with increasing delays to handle transient failures.
 * Implements exponential backoff: delay = min(initialDelay * (2 ^ attemptNumber), maxDelay)
 */

class RetryLogic {
  constructor(config = {}) {
    this.config = {
      maxRetries: config.maxRetries || 1, // Only 1 retry attempt
      initialDelayMs: config.initialDelayMs || 1000,
      maxDelayMs: config.maxDelayMs || 32000,
      backoffMultiplier: config.backoffMultiplier || 2,
      retryableErrors: config.retryableErrors || [
        'ETIMEDOUT',
        'ECONNREFUSED',
        'ECONNRESET',
        'ENOTFOUND',
        'UND_ERR_CONNECT_TIMEOUT',
        'ConnectTimeoutError',
        'TypeError: fetch failed'
      ]
    };
    
    this.retryCounters = new Map(); // Track retry attempts per operation
  }

  /**
   * Calculate delay for a given retry attempt using exponential backoff
   * @param {number} attemptNumber - The retry attempt number (1-based)
   * @returns {number} Delay in milliseconds
   */
  calculateDelay(attemptNumber) {
    const delay = this.config.initialDelayMs * Math.pow(this.config.backoffMultiplier, attemptNumber - 1);
    return Math.min(delay, this.config.maxDelayMs);
  }

  /**
   * Check if an error is retryable based on configuration
   * @param {Error} error - The error to check
   * @returns {boolean} True if error should be retried
   */
  isRetryableError(error) {
    if (!error) return false;
    
    const errorMessage = error.message || '';
    const errorCode = error.code || '';
    const errorName = error.name || '';
    
    return this.config.retryableErrors.some(retryableError => {
      return errorMessage.includes(retryableError) || 
             errorCode === retryableError ||
             errorName === retryableError;
    });
  }

  /**
   * Execute a function with retry logic
   * @param {Function} fn - Async function to execute
   * @param {Object} options - Execution options
   * @param {string} options.operationId - Unique identifier for the operation
   * @param {string} options.operationName - Human-readable operation name for logging
   * @param {Function} options.onRetry - Callback called before each retry
   * @returns {Promise<any>} Result of the function execution
   */
  async executeWithRetry(fn, options = {}) {
    const { operationId, operationName = 'operation', onRetry } = options;
    const startTime = Date.now();
    let lastError;
    
    for (let attempt = 1; attempt <= this.config.maxRetries; attempt++) {
      try {
        const result = await fn();
        
        // Success - reset retry counter
        if (operationId) {
          this.retryCounters.delete(operationId);
        }
        
        if (attempt > 1) {
          console.log(`[RetryLogic] ✓ ${operationName} succeeded after ${attempt} attempts (${Date.now() - startTime}ms)`);
        }
        
        return result;
      } catch (error) {
        lastError = error;
        
        // Check if we should retry this error
        if (!this.isRetryableError(error)) {
          console.log(`[RetryLogic] ✗ ${operationName} failed with non-retryable error:`, error.message);
          throw error;
        }
        
        // Check if we've exhausted retries
        if (attempt >= this.config.maxRetries) {
          console.error(`[RetryLogic] ✗ ${operationName} failed after ${this.config.maxRetries} attempt(s)`);
          if (operationId) {
            this.retryCounters.delete(operationId);
          }
          throw error;
        }
        
        // Calculate delay and wait
        const delay = this.calculateDelay(attempt);
        console.log(`[RetryLogic] ⟳ ${operationName} failed (attempt ${attempt}/${this.config.maxRetries}), retrying in ${delay}ms...`);
        console.log(`[RetryLogic]   Error: ${error.message}`);
        
        // Update retry counter
        if (operationId) {
          this.retryCounters.set(operationId, attempt);
        }
        
        // Call onRetry callback if provided
        if (onRetry) {
          await onRetry({
            attemptNumber: attempt,
            delayMs: delay,
            error,
            timestamp: Date.now()
          });
        }
        
        // Wait before retrying
        await this.sleep(delay);
      }
    }
    
    throw lastError;
  }

  /**
   * Sleep for specified milliseconds
   * @param {number} ms - Milliseconds to sleep
   * @returns {Promise<void>}
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get current retry count for an operation
   * @param {string} operationId - Operation identifier
   * @returns {number} Current retry count
   */
  getRetryCount(operationId) {
    return this.retryCounters.get(operationId) || 0;
  }

  /**
   * Reset retry counter for an operation
   * @param {string} operationId - Operation identifier
   */
  resetRetryCount(operationId) {
    this.retryCounters.delete(operationId);
  }

  /**
   * Get all active retry counters
   * @returns {Map<string, number>} Map of operation IDs to retry counts
   */
  getActiveRetries() {
    return new Map(this.retryCounters);
  }
}

module.exports = RetryLogic;
