/**
 * Error Handling Utilities
 *
 * Provides standardized error handling for post-quantum operations.
 * Simplified version without ZKIM-specific context dependencies.
 */

import { ServiceError, ErrorContext, ServiceResult } from "../types";

/**
 * Timeout wrapper for async operations
 * Prevents operations from hanging indefinitely
 */
export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  errorMessage: string
): Promise<T> {
  const timeoutPromise = new Promise<never>((_, reject) => {
    const timeoutId = setTimeout(() => {
      reject(
        new ServiceError(errorMessage, {
          code: "OPERATION_TIMEOUT",
          details: { timeoutMs },
        })
      );
    }, timeoutMs);

    // Clean up timeout if promise resolves/rejects before timeout
    promise
      .then(() => clearTimeout(timeoutId))
      .catch(() => clearTimeout(timeoutId));
  });

  return Promise.race([promise, timeoutPromise]);
}

/**
 * Error handling utilities for services
 */
export class ErrorUtils {
  /**
   * Create error context for consistent error handling
   */
  static createContext(
    service: string,
    operation: string,
    additionalContext?: Record<string, unknown>
  ): ErrorContext {
    // Runtime validation
    if (!service || typeof service !== "string") {
      throw new ServiceError("Service name is required and must be a string", {
        code: "INVALID_ERROR_CONTEXT",
        details: { service, operation },
      });
    }

    if (!operation || typeof operation !== "string") {
      throw new ServiceError("Operation name is required and must be a string", {
        code: "INVALID_ERROR_CONTEXT",
        details: { service, operation },
      });
    }

    const context: ErrorContext = {
      message: `${service}: ${operation}`,
      type: "service_error",
      source: service,
      operation,
      timestamp: Date.now(),
      severity: "medium",
      ...additionalContext,
    };

    // Validate severity if provided
    if (additionalContext?.severity) {
      const validSeverities = ["low", "medium", "high", "critical"];
      const severityValue = String(additionalContext.severity);
      if (!validSeverities.includes(severityValue)) {
        throw new ServiceError(
          `Invalid severity level: ${severityValue}. Must be one of: ${validSeverities.join(", ")}`,
          {
            code: "INVALID_ERROR_CONTEXT",
            details: {
              service,
              operation,
              severity: additionalContext.severity,
            },
          }
        );
      }
    }

    return context;
  }

  /**
   * Extract error message from unknown error type
   */
  static getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }

  /**
   * Create a standardized service result
   */
  static createServiceResult<T>(
    success: boolean,
    data?: T,
    error?: string
  ): ServiceResult<T> {
    return {
      success,
      data: success ? data : (undefined as T | undefined),
      error: success ? (undefined as string | undefined) : error,
    };
  }

  /**
   * Create a successful service result
   */
  static createSuccessResult<T>(data: T): ServiceResult<T> {
    return {
      success: true,
      data,
      error: undefined as string | undefined,
    };
  }

  /**
   * Create a failed service result
   */
  static createErrorResult<T>(error: string | ServiceError): ServiceResult<T> {
    const errorMessage = error instanceof ServiceError ? error.message : error;
    return {
      success: false,
      data: undefined as T | undefined,
      error: errorMessage as string | undefined,
    };
  }

  /**
   * Wrap async operations with error handling
   */
  static async withErrorHandling<T>(
    operation: () => Promise<T>,
    context: ErrorContext,
    fallback?: T
  ): Promise<ServiceResult<T>> {
    // Runtime validation
    if (!operation || typeof operation !== "function") {
      throw new ServiceError("Operation must be a function", {
        code: "INVALID_OPERATION",
        details: { context },
      });
    }

    if (!context || typeof context !== "object") {
      throw new ServiceError("Context is required and must be an object", {
        code: "INVALID_ERROR_CONTEXT",
        details: { context },
      });
    }

    if (!context.source || !context.operation) {
      throw new ServiceError("Context must include source and operation", {
        code: "INVALID_ERROR_CONTEXT",
        details: { context },
      });
    }

    try {
      const result = await operation();
      return ErrorUtils.createSuccessResult(result);
    } catch (error) {
      if (fallback !== undefined) {
        return ErrorUtils.createSuccessResult(fallback);
      }
      return ErrorUtils.createErrorResult(ErrorUtils.getErrorMessage(error));
    }
  }

  /**
   * Wrap synchronous operations with error handling
   * Returns the result directly or throws on error
   */
  static withErrorHandlingSync<T>(operation: () => T, context: ErrorContext): T {
    if (!operation || typeof operation !== "function") {
      throw new ServiceError("Operation must be a function", {
        code: "INVALID_OPERATION",
        details: { context },
      });
    }

    if (!context || typeof context !== "object") {
      throw new ServiceError("Context is required and must be an object", {
        code: "INVALID_ERROR_CONTEXT",
        details: { context },
      });
    }

    try {
      return operation();
    } catch (error) {
      throw error;
    }
  }
}
