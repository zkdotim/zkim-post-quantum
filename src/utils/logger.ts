/**
 * Minimal Logging Interface
 *
 * Provides a pluggable logging interface for the post-quantum package.
 * Supports both browser and Node.js environments with console fallback.
 *
 * Developers can provide their own logger implementation by setting
 * a custom logger via `setLogger()`.
 */

/**
 * Logging levels
 */
export type LogLevel = "error" | "warn" | "info" | "debug" | "trace";

/**
 * Logging interface
 */
export interface Logger {
  error(message: string, error?: unknown, context?: Record<string, unknown>): Promise<void>;
  warn(message: string, context?: Record<string, unknown>): Promise<void>;
  info(message: string, context?: Record<string, unknown>): Promise<void>;
  debug(message: string, context?: Record<string, unknown>): Promise<void>;
  trace(message: string, context?: Record<string, unknown>): Promise<void>;
}

/**
 * Default console-based logger implementation
 */
class ConsoleLogger implements Logger {
  async error(
    message: string,
    error?: unknown,
    context?: Record<string, unknown>
  ): Promise<void> {
    const formattedContext = context ? ` ${JSON.stringify(context)}` : "";
    let formattedError = "";
    if (error instanceof Error) {
      formattedError = `\nError: ${error.message}\nStack: ${error.stack ?? "no stack"}`;
    } else if (error && typeof error === "object") {
      try {
        formattedError = `\nError: ${JSON.stringify(error)}`;
      } catch {
        formattedError = `\nError: ${String(error)}`;
      }
    } else if (error) {
      formattedError = `\nError: ${String(error)}`;
    }

    if (typeof window !== "undefined") {
      // Browser: Dispatch logging event
      window.dispatchEvent(
        new CustomEvent("logging", {
          detail: { level: "error", message, error, context },
        })
      );
    } else if (typeof process !== "undefined" && process.stderr) {
      // Node.js: Output to stderr
      process.stderr.write(`[ERROR] ${message}${formattedContext}${formattedError}\n`);
    }
  }

  async warn(message: string, context?: Record<string, unknown>): Promise<void> {
    const formattedContext = context ? ` ${JSON.stringify(context)}` : "";
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("logging", {
          detail: { level: "warn", message, context },
        })
      );
    } else if (typeof process !== "undefined" && process.stdout) {
      process.stdout.write(`[WARN] ${message}${formattedContext}\n`);
    }
  }

  async info(message: string, context?: Record<string, unknown>): Promise<void> {
    const formattedContext = context ? ` ${JSON.stringify(context)}` : "";
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("logging", {
          detail: { level: "info", message, context },
        })
      );
    } else if (typeof process !== "undefined" && process.stdout) {
      process.stdout.write(`[INFO] ${message}${formattedContext}\n`);
    }
  }

  async debug(message: string, context?: Record<string, unknown>): Promise<void> {
    const formattedContext = context ? ` ${JSON.stringify(context)}` : "";
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("logging", {
          detail: { level: "debug", message, context },
        })
      );
    } else if (
      typeof process !== "undefined" &&
      process.stdout &&
      (process.env.DEBUG || process.env.LOG_LEVEL === "debug")
    ) {
      process.stdout.write(`[DEBUG] ${message}${formattedContext}\n`);
    }
  }

  async trace(message: string, context?: Record<string, unknown>): Promise<void> {
    const formattedContext = context ? ` ${JSON.stringify(context)}` : "";
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("logging", {
          detail: { level: "trace", message, context },
        })
      );
    } else if (
      typeof process !== "undefined" &&
      process.stdout &&
      (process.env.DEBUG || process.env.LOG_LEVEL === "trace")
    ) {
      process.stdout.write(`[TRACE] ${message}${formattedContext}\n`);
    }
  }
}

/**
 * Global logger instance
 */
let logger: Logger = new ConsoleLogger();

/**
 * Set custom logger implementation
 */
export function setLogger(customLogger: Logger): void {
  logger = customLogger;
}

/**
 * Get current logger instance
 */
export function getLogger(): Logger {
  return logger;
}

/**
 * Logging interface exported for use throughout the package
 */
export const Logging: Logger = {
  error: (message: string, error?: unknown, context?: Record<string, unknown>) =>
    logger.error(message, error, context),
  warn: (message: string, context?: Record<string, unknown>) => logger.warn(message, context),
  info: (message: string, context?: Record<string, unknown>) => logger.info(message, context),
  debug: (message: string, context?: Record<string, unknown>) => logger.debug(message, context),
  trace: (message: string, context?: Record<string, unknown>) => logger.trace(message, context),
};
