// Error logging utility with toggle functionality
interface ErrorLog {
  timestamp: string
  level: 'error' | 'warn' | 'info' | 'debug'
  message: string
  context?: any
  stack?: string
  userId?: string
  endpoint?: string
}

class ErrorLogger {
  private logs: ErrorLog[] = []
  private isEnabled: boolean = true
  private maxLogs: number = 1000 // Keep only last 1000 logs

  // Toggle error logging on/off
  toggleLogging(enabled: boolean) {
    this.isEnabled = enabled
    console.log(`Error logging ${enabled ? 'enabled' : 'disabled'}`)
  }

  // Check if logging is enabled
  isLoggingEnabled(): boolean {
    return this.isEnabled
  }

  // Log an error
  logError(message: string, context?: any, userId?: string, endpoint?: string) {
    if (!this.isEnabled) return

    const errorLog: ErrorLog = {
      timestamp: new Date().toISOString(),
      level: 'error',
      message,
      context,
      stack: context?.stack,
      userId,
      endpoint
    }

    this.addLog(errorLog)
    console.error(`[ERROR] ${message}`, context)
  }

  // Log a warning
  logWarning(message: string, context?: any, userId?: string, endpoint?: string) {
    if (!this.isEnabled) return

    const errorLog: ErrorLog = {
      timestamp: new Date().toISOString(),
      level: 'warn',
      message,
      context,
      userId,
      endpoint
    }

    this.addLog(errorLog)
    console.warn(`[WARN] ${message}`, context)
  }

  // Log info
  logInfo(message: string, context?: any, userId?: string, endpoint?: string) {
    if (!this.isEnabled) return

    const errorLog: ErrorLog = {
      timestamp: new Date().toISOString(),
      level: 'info',
      message,
      context,
      userId,
      endpoint
    }

    this.addLog(errorLog)
    console.info(`[INFO] ${message}`, context)
  }

  // Log debug info
  logDebug(message: string, context?: any, userId?: string, endpoint?: string) {
    if (!this.isEnabled) return

    const errorLog: ErrorLog = {
      timestamp: new Date().toISOString(),
      level: 'debug',
      message,
      context,
      userId,
      endpoint
    }

    this.addLog(errorLog)
    console.debug(`[DEBUG] ${message}`, context)
  }

  // Add log to internal storage
  private addLog(log: ErrorLog) {
    this.logs.push(log)
    
    // Keep only the last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs)
    }
  }

  // Get all logs
  getAllLogs(): ErrorLog[] {
    return [...this.logs]
  }

  // Get logs by level
  getLogsByLevel(level: ErrorLog['level']): ErrorLog[] {
    return this.logs.filter(log => log.level === level)
  }

  // Get logs by user
  getLogsByUser(userId: string): ErrorLog[] {
    return this.logs.filter(log => log.userId === userId)
  }

  // Get logs by endpoint
  getLogsByEndpoint(endpoint: string): ErrorLog[] {
    return this.logs.filter(log => log.endpoint === endpoint)
  }

  // Get recent logs (last N entries)
  getRecentLogs(count: number = 50): ErrorLog[] {
    return this.logs.slice(-count)
  }

  // Clear all logs
  clearLogs() {
    this.logs = []
    console.log('All error logs cleared')
  }

  // Export logs as JSON
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2)
  }

  // Get error statistics
  getErrorStats() {
    const stats = {
      total: this.logs.length,
      byLevel: {
        error: this.logs.filter(log => log.level === 'error').length,
        warn: this.logs.filter(log => log.level === 'warn').length,
        info: this.logs.filter(log => log.level === 'info').length,
        debug: this.logs.filter(log => log.level === 'debug').length
      },
      byEndpoint: {} as Record<string, number>,
      byUser: {} as Record<string, number>,
      recentErrors: this.getLogsByLevel('error').slice(-10)
    }

    // Count by endpoint
    this.logs.forEach(log => {
      if (log.endpoint) {
        stats.byEndpoint[log.endpoint] = (stats.byEndpoint[log.endpoint] || 0) + 1
      }
    })

    // Count by user
    this.logs.forEach(log => {
      if (log.userId) {
        stats.byUser[log.userId] = (stats.byUser[log.userId] || 0) + 1
      }
    })

    return stats
  }
}

// Create singleton instance
const errorLogger = new ErrorLogger()

// Export the singleton instance
export default errorLogger

// Export types for use in other files
export type { ErrorLog }
