import React from "react";
import type { ModuleConfig } from "@platform/configs";

export interface RemoteModuleProps {
  companyId: string;
  path?: string;
  [key: string]: unknown;
}

type LazyModule = React.LazyExoticComponent<React.ComponentType<RemoteModuleProps>>;

const moduleCache = new Map<string, LazyModule>();

/**
 * Dynamically loads a remote microfrontend module via Module Federation.
 *
 * Each module remote exposes a default export: `ModuleApp`.
 * The shell renders it inside an ErrorBoundary so a single module crash
 * doesn't take down the entire shell.
 *
 * Caches the lazy component per moduleId so React doesn't re-create it
 * on every render.
 */
export function getRemoteModule(moduleId: string): LazyModule {
  const cached = moduleCache.get(moduleId);
  if (cached) return cached;

  const lazy = React.lazy(async () => {
    const federationKey = moduleId.replace(/-/g, "_");

    try {
      // Dynamic import using Module Federation runtime.
      // The container name must match what's declared in next.config.ts remotes.
      const container = await (window as unknown as Record<string, unknown>)[federationKey];

      if (!container) {
        throw new Error(
          `Module Federation container "${federationKey}" not found. ` +
          `Is the remote running and the remoteEntry.js loaded?`
        );
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (container as any).init(__webpack_share_scopes__.default);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const factory = await (container as any).get("./ModuleApp");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const Module = (factory as any)();
      return { default: Module.default ?? Module };
    } catch (err) {
      console.error(`[module-loader] Failed to load module "${moduleId}":`, err);
      throw err;
    }
  });

  moduleCache.set(moduleId, lazy);
  return lazy;
}

export function shouldLoadModule(
  moduleConfig: ModuleConfig,
  isAuthenticated: boolean
): boolean {
  if (moduleConfig.requiresAuth && !isAuthenticated) return false;
  return true;
}

export function preloadModule(moduleId: string): void {
  // Trigger the lazy load so it's ready before the user navigates
  getRemoteModule(moduleId);
}
