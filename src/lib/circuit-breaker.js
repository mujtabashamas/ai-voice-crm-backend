/**
 * Circuit Breaker Pattern Implementation
 * 
 * Prevents cascading failures by stopping requests to a failing service.
 * States: closed (normal), open (blocking), half-open (testing recovery)
 */

class CircuitBreaker {
  constructor(config = {}) {
    this.config = {
      failureThreshold: config.failureThreshold || 0.5, // 50%
      windowDuration: config.windowDuration || 60000, // 60 seconds
      openStateDuration: config.openStateDuration || 30000, // 30 seconds
      halfOpenMaxAttempts: config.halfOpenMaxAttempts || 1
    };
    
    this.state = 'closed';
    this.failures = [];
    this.successes = [];
    this.openedAt = null;
    this.halfOpenAttempts = 0;
  }

  /**
   * Execute a function with circuit breaker protection
   * @param {Function} fn - Async function to execute
   * @returns {Promise<any>} Result of function execution
   */
  async execute(fn) {
    // Check if circuit breaker should transition states
    this.updateState();
    
    // If open, reject immediately
    if (this.state === 'open') {
      const error = new Error('Circuit breaker is OPEN - request rejected');
      error.code = 'CIRCUIT_BREAKER_OPEN';
      throw error;
    }
    
    // If half-open, check if we can allow this request
    if (this.state === 'half-open') {
      if (this.halfOpenAttempts >= this.config.halfOpenMaxAttempts) {
        const error = new Error('Circuit breaker is HALF-OPEN - max test attempts reached');
        error.code = 'CIRCUIT_BREAKER_HALF_OPEN';
        throw error;
      }
      this.halfOpenAttempts++;
    }
    
    try {
      const result = await fn();
      this.recordSuccess();
      return result;
    } catch (error) {
      this.recordFailure();
      throw error;
    }
  }

  /**
   * Record a successful execution
   */
  recordSuccess() {
    const now = Date.now();
    this.successes.push(now);
    this.cleanOldRecords();
    
    // If in half-open state and success, transition to closed
    if (this.state === 'half-open') {
      this.transitionTo('closed', 'Test request succeeded');
      this.halfOpenAttempts = 0;
    }
  }

  /**
   * Record a failed execution
   */
  recordFailure() {
    const now = Date.now();
    this.failures.push(now);
    this.cleanOldRecords();
    
    // If in half-open state and failure, transition back to open
    if (this.state === 'half-open') {
      this.transitionTo('open', 'Test request failed');
      this.halfOpenAttempts = 0;
    }
  }

  /**
   * Update circuit breaker state based on current conditions
   */
  updateState() {
    const now = Date.now();
    
    // If open, check if we should transition to half-open
    if (this.state === 'open') {
      if (now - this.openedAt >= this.config.openStateDuration) {
        this.transitionTo('half-open', `Open state duration (${this.config.openStateDuration}ms) elapsed`);
        this.halfOpenAttempts = 0;
      }
      return;
    }
    
    // If closed, check if failure rate exceeds threshold
    if (this.state === 'closed') {
      this.cleanOldRecords();
      const failureRate = this.getFailureRate();
      
      if (failureRate >= this.config.failureThreshold && this.failures.length > 0) {
        this.transitionTo('open', `Failure rate ${(failureRate * 100).toFixed(1)}% exceeds threshold ${(this.config.failureThreshold * 100)}%`);
      }
    }
  }

  /**
   * Transition to a new state
   * @param {string} newState - New state (closed, open, half-open)
   * @param {string} reason - Reason for transition
   */
  transitionTo(newState, reason) {
    const oldState = this.state;
    this.state = newState;
    
    if (newState === 'open') {
      this.openedAt = Date.now();
    }
    
    console.log(`[CircuitBreaker] State transition: ${oldState} → ${newState}`);
    console.log(`[CircuitBreaker] Reason: ${reason}`);
    console.log(`[CircuitBreaker] Timestamp: ${new Date().toISOString()}`);
  }

  /**
   * Get current failure rate in the time window
   * @returns {number} Failure rate (0-1)
   */
  getFailureRate() {
    const totalRequests = this.failures.length + this.successes.length;
    if (totalRequests === 0) return 0;
    return this.failures.length / totalRequests;
  }

  /**
   * Clean old records outside the time window
   */
  cleanOldRecords() {
    const now = Date.now();
    const cutoff = now - this.config.windowDuration;
    
    this.failures = this.failures.filter(timestamp => timestamp > cutoff);
    this.successes = this.successes.filter(timestamp => timestamp > cutoff);
  }

  /**
   * Get current state
   * @returns {string} Current state (closed, open, half-open)
   */
  getState() {
    this.updateState();
    return this.state;
  }

  /**
   * Get detailed status
   * @returns {Object} Status object
   */
  getStatus() {
    this.cleanOldRecords();
    return {
      state: this.state,
      failureCount: this.failures.length,
      successCount: this.successes.length,
      failureRate: this.getFailureRate(),
      openedAt: this.openedAt,
      halfOpenAttempts: this.halfOpenAttempts,
      config: this.config
    };
  }

  /**
   * Manually reset circuit breaker to closed state
   */
  reset() {
    console.log('[CircuitBreaker] Manual reset to closed state');
    this.state = 'closed';
    this.failures = [];
    this.successes = [];
    this.openedAt = null;
    this.halfOpenAttempts = 0;
  }
}

module.exports = CircuitBreaker;
