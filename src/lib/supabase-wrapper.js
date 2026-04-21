/**
 * Supabase Client Wrapper
 * 
 * Wraps Supabase client with retry logic, circuit breaker protection,
 * and comprehensive error logging with correlation IDs
 */

const { createClient } = require('@supabase/supabase-js');
const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = require('../config');
const RetryLogic = require('./retry-logic');
const CircuitBreaker = require('./circuit-breaker');
const { 
  generateCorrelationId,
  formatConnectionTimeoutError,
  formatConnectionFailedError,
  formatCircuitBreakerOpenError
} = require('./error-formatter');

class SupabaseClientWrapper {
  constructor(config = {}) {
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Missing Supabase credentials');
    }
    
    // Initialize Supabase client with increased timeout
    this.client = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
      global: {
        fetch: this.createFetchWithTimeout.bind(this)
      }
    });
    
    // Initialize retry logic
    this.retryLogic = new RetryLogic({
      maxRetries: config.maxRetries || 1, // Only 1 retry attempt
      initialDelayMs: config.initialDelayMs || 1000,
      maxDelayMs: config.maxDelayMs || 32000,
      backoffMultiplier: 2
    });
    
    // Initialize circuit breaker
    this.circuitBreaker = new CircuitBreaker({
      failureThreshold: config.failureThreshold || 0.5,
      windowDuration: config.windowDuration || 60000,
      openStateDuration: config.openStateDuration || 30000
    });
    
    // Default timeout
    this.defaultTimeout = config.timeout || 30000; // 30 seconds
    
    // Health tracking
    this.lastSuccessTimestamp = null;
    this.consecutiveFailures = 0;
  }

  /**
   * Create a fetch function with timeout
   * @param {number} timeout - Timeout in milliseconds
   * @returns {Function} Fetch function with timeout
   */
  createFetchWithTimeout(timeout = this.defaultTimeout) {
    return async (url, options = {}) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);
      
      try {
        const response = await fetch(url, {
          ...options,
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        return response;
      } catch (error) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
          const timeoutError = new Error(`Request timeout after ${timeout}ms`);
          timeoutError.code = 'CONNECTION_TIMEOUT';
          throw timeoutError;
        }
        throw error;
      }
    };
  }

  /**
   * Execute a Supabase query with retry logic and circuit breaker protection
   * @param {string} operationName - Human-readable operation name
   * @param {Function} queryFn - Async function that performs the query
   * @param {Object} options - Execution options
   * @returns {Promise<any>} Query result
   */
  async executeQuery(operationName, queryFn, options = {}) {
    const correlationId = generateCorrelationId();
    const timeout = options.timeout || this.defaultTimeout;
    const startTime = Date.now();
    
    console.log(`[SupabaseWrapper] ${correlationId}: Starting ${operationName}`);
    
    try {
      // Execute with circuit breaker protection
      const result = await this.circuitBreaker.execute(async () => {
        // Execute with retry logic
        return await this.retryLogic.executeWithRetry(
          queryFn,
          {
            operationId: correlationId,
            operationName,
            onRetry: (attempt) => {
              this.logRetryAttempt(correlationId, operationName, attempt);
            }
          }
        );
      });
      
      // Success - update health tracking
      this.lastSuccessTimestamp = Date.now();
      this.consecutiveFailures = 0;
      
      const duration = Date.now() - startTime;
      console.log(`[SupabaseWrapper] ${correlationId}: ✓ ${operationName} completed in ${duration}ms`);
      
      return result;
      
    } catch (error) {
      // Failure - update health tracking
      this.consecutiveFailures++;
      
      const duration = Date.now() - startTime;
      
      // Log comprehensive error details
      this.logError(correlationId, operationName, error, {
        timeout,
        duration,
        consecutiveFailures: this.consecutiveFailures
      });
      
      // Format and throw appropriate error
      if (error.code === 'CIRCUIT_BREAKER_OPEN') {
        throw formatCircuitBreakerOpenError('Supabase');
      } else if (error.code === 'CONNECTION_TIMEOUT' || error.message.includes('timeout')) {
        throw formatConnectionTimeoutError(error, operationName, timeout);
      } else {
        throw formatConnectionFailedError(error, operationName);
      }
    }
  }

  /**
   * Log retry attempt
   * @param {string} correlationId - Correlation ID
   * @param {string} operationName - Operation name
   * @param {Object} attempt - Retry attempt details
   */
  logRetryAttempt(correlationId, operationName, attempt) {
    console.log(`[SupabaseWrapper] ${correlationId}: Retry attempt ${attempt.attemptNumber} for ${operationName}`);
    console.log(`[SupabaseWrapper] ${correlationId}: Waiting ${attempt.delayMs}ms before retry`);
    console.log(`[SupabaseWrapper] ${correlationId}: Error: ${attempt.error.message}`);
  }

  /**
   * Log comprehensive error details
   * @param {string} correlationId - Correlation ID
   * @param {string} operationName - Operation name
   * @param {Error} error - Error object
   * @param {Object} context - Additional context
   */
  logError(correlationId, operationName, error, context) {
    console.error(`[SupabaseWrapper] ${correlationId}: ✗ ${operationName} failed`);
    console.error(`[SupabaseWrapper] ${correlationId}: Error message: ${error.message}`);
    console.error(`[SupabaseWrapper] ${correlationId}: Error code: ${error.code || 'N/A'}`);
    console.error(`[SupabaseWrapper] ${correlationId}: Timeout: ${context.timeout}ms`);
    console.error(`[SupabaseWrapper] ${correlationId}: Duration: ${context.duration}ms`);
    console.error(`[SupabaseWrapper] ${correlationId}: Consecutive failures: ${context.consecutiveFailures}`);
    
    // Detect Cloudflare errors
    if (error.message && (error.message.includes('cloudflare') || error.message.includes('502') || error.message.includes('522'))) {
      console.error(`[SupabaseWrapper] ${correlationId}: ⚠️ Cloudflare error detected`);
    }
    
    // Log stack trace for debugging
    if (error.stack) {
      console.error(`[SupabaseWrapper] ${correlationId}: Stack trace:`, error.stack);
    }
  }

  /**
   * Get current health status
   * @returns {Object} Health status
   */
  getHealthStatus() {
    const circuitBreakerStatus = this.circuitBreaker.getStatus();
    
    return {
      isHealthy: circuitBreakerStatus.state === 'closed' && this.consecutiveFailures < 3,
      circuitBreakerState: circuitBreakerStatus.state,
      lastSuccessTimestamp: this.lastSuccessTimestamp,
      consecutiveFailures: this.consecutiveFailures,
      circuitBreakerDetails: circuitBreakerStatus
    };
  }

  /**
   * Reset circuit breaker (for manual recovery)
   */
  resetCircuitBreaker() {
    console.log('[SupabaseWrapper] Manual circuit breaker reset');
    this.circuitBreaker.reset();
    this.consecutiveFailures = 0;
  }

  /**
   * Get the underlying Supabase client (for direct access when needed)
   * @returns {Object} Supabase client
   */
  getClient() {
    return this.client;
  }
}

// Create singleton instance
const supabaseWrapper = new SupabaseClientWrapper();

module.exports = {
  SupabaseClientWrapper,
  supabaseWrapper,
  // Export the client for backward compatibility
  supabaseAdmin: supabaseWrapper.getClient()
};
