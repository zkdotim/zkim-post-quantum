/**
 * Singleton Pattern Base Classes
 *
 * This file provides two singleton pattern implementations:
 *
 * 1. SingletonBase - For simple singletons without initialization
 * 2. ServiceBase - For services that require initialization and cleanup
 *
 * IMPORTANT USAGE RULES:
 *
 * 🔴 CONSTRUCTOR REQUIREMENTS:
 * - SingletonBase extensions: MUST use `protected constructor()`
 * - ServiceBase extensions: MUST use `public constructor()` (required by getServiceInstance)
 *
 * 🔴 INSTANTIATION PATTERNS:
 * - SingletonBase: Use `MyService.getInstance()`
 * - ServiceBase: Use `MyService.getServiceInstance()` (async)
 *
 * 🔴 ASYNC/AWAIT REQUIREMENTS:
 * - ServiceBase.initialize(): MUST be async and return Promise<void>
 * - ServiceBase.cleanup(): MUST be async and return Promise<void>
 * - If no async operations needed, use `await Promise.resolve()`
 *
 * 🔴 INHERITANCE RULES:
 * - Services with initialization logic: Extend ServiceBase
 * - Simple singletons without initialization: Extend SingletonBase
 * - NEVER mix patterns or use both base classes
 */

import { ErrorUtils } from "./error-handling";
import { ServiceError } from "../types";
import { Logging } from "./logger";

/**
 * Base Singleton Class
 *
 * Use this for simple singletons that don't require initialization or cleanup.
 */
export abstract class SingletonBase {
  protected static instances = new Map<new () => unknown, unknown>();

  /**
   * REQUIRED: Protected constructor to prevent direct instantiation
   */
  protected constructor() {
    // Prevent direct instantiation
    if (SingletonBase.instances.has(this.constructor as new () => unknown)) {
      throw new ServiceError(
        `${this.constructor.name} is a singleton. Use getInstance() instead.`,
        {
          code: "SINGLETON_INSTANTIATION_ERROR",
          details: {
            className: this.constructor.name,
          },
        }
      );
    }
  }

  /**
   * Get or create the singleton instance
   */
  public static getInstance<T>(this: new () => T): T {
    if (!SingletonBase.instances.has(this)) {
      SingletonBase.instances.set(this, new this());
    }
    return SingletonBase.instances.get(this) as T;
  }

  /**
   * Clear all singleton instances (useful for testing)
   */
  public static clearInstances(): void {
    SingletonBase.instances.clear();
  }

  /**
   * Check if an instance exists
   */
  public static hasInstance<T>(this: new () => T): boolean {
    return SingletonBase.instances.has(this);
  }
}

/**
 * Service Base Class
 *
 * Use this for services that require initialization, cleanup, and lifecycle management.
 */
export abstract class ServiceBase extends SingletonBase {
  protected initialized = false;
  protected initializing = false;

  /**
   * REQUIRED: Public constructor for ServiceBase extensions
   */
  public constructor() {
    super();
  }

  /**
   * REQUIRED: Initialize the service
   */
  public abstract initialize(): Promise<void>;

  /**
   * REQUIRED: Cleanup the service
   */
  public abstract cleanup(): Promise<void>;

  /**
   * Get service status
   */
  public getStatus(): { initialized: boolean; [key: string]: unknown } {
    return {
      initialized: this.initialized,
      initializing: this.initializing,
      serviceName: this.constructor.name,
    };
  }

  /**
   * Ensure service is initialized before use
   */
  protected async ensureInitialized(): Promise<void> {
    if (!this.initialized) {
      if (this.initializing) {
        // Wait for initialization to complete
        await new Promise((resolve) => setTimeout(resolve, 10));
      } else {
        // Initialize if not already doing so
        await this.initialize();
      }
    }
  }

  /**
   * Common service initialization pattern
   */
  protected async initializeService(
    serviceName: string,
    initFn: () => Promise<void>
  ): Promise<void> {
    if (this.initialized) return;

    this.initializing = true;
    const context = ErrorUtils.createContext("ServiceBase", "initializeService", {
      serviceName,
      sessionId: "init",
      severity: "high",
    });

    try {
      const result = await ErrorUtils.withErrorHandling(async () => {
        await Logging.info(`Initializing ${serviceName}`);
        await initFn();
        this.initialized = true;
        await Logging.info(`${serviceName} initialized successfully`);
      }, context);

      if (!result.success) {
        await Logging.error(`Failed to initialize ${serviceName}`, result.error);
        throw new ServiceError(`Failed to initialize ${serviceName}: ${result.error}`, {
          code: "SERVICE_INITIALIZATION_ERROR",
          details: {
            serviceName,
            error: result.error,
          },
        });
      }
    } finally {
      this.initializing = false;
    }
  }

  /**
   * Check if the service is ready
   */
  public isReady(): boolean {
    return this.initialized;
  }

  /**
   * Get or create and initialize the singleton instance
   */
  public static async getServiceInstance<T extends ServiceBase>(
    this: new () => T
  ): Promise<T> {
    // Create instance if it doesn't exist
    if (!SingletonBase.instances.has(this)) {
      SingletonBase.instances.set(this, new this());
    }
    const instance = SingletonBase.instances.get(this) as T;

    // Initialize if not already initialized and not currently initializing
    if (!instance.initialized && !instance.initializing) {
      instance.initializing = true;
      const context = ErrorUtils.createContext("ServiceBase", "getServiceInstance", {
        serviceName: instance.constructor.name,
        sessionId: "init",
        severity: "high",
      });

      try {
        const result = await ErrorUtils.withErrorHandling(async () => {
          await instance.initialize();
          instance.initialized = true;
        }, context);

        if (!result.success) {
          throw new ServiceError(
            `Failed to initialize service instance: ${result.error}`,
            {
              code: "SERVICE_INSTANCE_INITIALIZATION_ERROR",
              details: {
                serviceName: instance.constructor.name,
                error: result.error,
              },
            }
          );
        }
      } finally {
        instance.initializing = false;
      }
    }
    return instance;
  }
}
