/**
 * Health Check Controller
 * 
 * Provides system health status for monitoring and alerting
 */

const { supabaseWrapper } = require('../lib/supabase-wrapper');
const { supabaseAdmin } = require('../lib/supabase');
const schedulerService = require('../services/scheduler.service');
const queueService = require('../services/queue.service');

/**
 * Check Supabase connectivity
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise<Object>} Health status
 */
async function checkSupabaseHealth(timeout = 5000) {
  try {
    const startTime = Date.now();
    
    // Simple query to test connectivity
    const { data, error } = await Promise.race([
      supabaseAdmin.from('leads').select('id').limit(1),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Health check timeout')), timeout)
      )
    ]);
    
    const duration = Date.now() - startTime;
    
    if (error) {
      return {
        status: 'unhealthy',
        message: `Database query failed: ${error.message}`,
        lastCheck: Date.now(),
        details: {
          error: error.message,
          duration
        }
      };
    }
    
    return {
      status: 'healthy',
      message: 'Database connection successful',
      lastCheck: Date.now(),
      details: {
        duration,
        responseTime: `${duration}ms`
      }
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      message: `Database connection failed: ${error.message}`,
      lastCheck: Date.now(),
      details: {
        error: error.message
      }
    };
  }
}

/**
 * Check circuit breaker status
 * @returns {Object} Circuit breaker health
 */
function checkCircuitBreakerHealth() {
  const wrapperHealth = supabaseWrapper.getHealthStatus();
  
  return {
    status: wrapperHealth.circuitBreakerState === 'closed' ? 'healthy' : 'unhealthy',
    message: `Circuit breaker is ${wrapperHealth.circuitBreakerState}`,
    lastCheck: Date.now(),
    details: {
      state: wrapperHealth.circuitBreakerState,
      consecutiveFailures: wrapperHealth.consecutiveFailures,
      lastSuccess: wrapperHealth.lastSuccessTimestamp,
      ...wrapperHealth.circuitBreakerDetails
    }
  };
}

/**
 * Check scheduler health
 * @returns {Object} Scheduler health
 */
function checkSchedulerHealth() {
  const taskStatus = schedulerService.getTaskStatus();
  const unhealthyTasks = Object.entries(taskStatus).filter(([_, status]) => !status.isHealthy);
  
  if (unhealthyTasks.length > 0) {
    return {
      status: 'unhealthy',
      message: `${unhealthyTasks.length} scheduler task(s) failing`,
      lastCheck: Date.now(),
      details: taskStatus
    };
  }
  
  return {
    status: 'healthy',
    message: 'All scheduler tasks healthy',
    lastCheck: Date.now(),
    details: taskStatus
  };
}

/**
 * Check queue service health
 * @returns {Object} Queue service health
 */
function checkQueueHealth() {
  const queueConfig = queueService.getConfig();
  
  return {
    status: 'healthy',
    message: 'Queue service operational',
    lastCheck: Date.now(),
    details: {
      smsEnabled: queueConfig.smsEnabled,
      emailEnabled: queueConfig.emailEnabled
    }
  };
}

/**
 * GET /api/health
 * Health check endpoint
 */
async function checkHealth(req, res) {
  try {
    // Check all components
    const [supabase, circuitBreaker, scheduler, queue] = await Promise.all([
      checkSupabaseHealth(),
      Promise.resolve(checkCircuitBreakerHealth()),
      Promise.resolve(checkSchedulerHealth()),
      Promise.resolve(checkQueueHealth())
    ]);
    
    // Determine overall status
    const components = { supabase, circuitBreaker, scheduler, queue };
    const unhealthyComponents = Object.entries(components)
      .filter(([_, health]) => health.status === 'unhealthy');
    
    let overallStatus = 'healthy';
    if (unhealthyComponents.length > 0) {
      overallStatus = unhealthyComponents.length === Object.keys(components).length 
        ? 'unhealthy' 
        : 'degraded';
    }
    
    const response = {
      status: overallStatus,
      timestamp: Date.now(),
      components
    };
    
    // Return appropriate HTTP status code
    const statusCode = overallStatus === 'healthy' ? 200 : 503;
    
    res.status(statusCode).json(response);
    
  } catch (error) {
    console.error('[HealthController] Error checking health:', error);
    res.status(503).json({
      status: 'unhealthy',
      timestamp: Date.now(),
      error: error.message
    });
  }
}

module.exports = {
  checkHealth
};
