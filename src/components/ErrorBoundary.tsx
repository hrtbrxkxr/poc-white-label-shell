"use client";

import React from "react";

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  moduleId?: string;
  onError?: (error: Error, info: React.ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ModuleErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    this.props.onError?.(error, info);
    console.error(`[ErrorBoundary] Module "${this.props.moduleId}" crashed:`, error, info);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <ModuleErrorFallback
          moduleId={this.props.moduleId}
          error={this.state.error}
          onReset={() => this.setState({ hasError: false, error: null })}
        />
      );
    }
    return this.props.children;
  }
}

function ModuleErrorFallback({
  moduleId,
  error,
  onReset,
}: {
  moduleId?: string;
  error: Error | null;
  onReset: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-[var(--radius)] border border-red-200 bg-red-50 p-8 text-center"
    >
      <div className="rounded-full bg-red-100 p-3">
        <svg className="h-8 w-8 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4M12 16h.01" strokeLinecap="round" />
        </svg>
      </div>
      <div>
        <p className="font-semibold text-red-700">
          {moduleId ? `Module "${moduleId}" failed to load` : "Something went wrong"}
        </p>
        {process.env["NODE_ENV"] !== "production" && error && (
          <p className="mt-1 text-sm text-red-500">{error.message}</p>
        )}
      </div>
      <button
        onClick={onReset}
        className="rounded-[var(--radius)] bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
      >
        Retry
      </button>
    </div>
  );
}
