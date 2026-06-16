"use client";

import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@platform/auth-sdk";
import { MaintenanceProvider } from "@platform/maintenance-sdk";
import { ToastProvider } from "@platform/shared-ui";
import { ThemeProvider } from "./ThemeProvider";
import type { CompanyConfig, ThemeResponse } from "@platform/configs";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
});

interface AppProvidersProps {
  children: React.ReactNode;
  companyConfig: CompanyConfig;
  initialTheme: ThemeResponse;
}

export function AppProviders({
  children,
  companyConfig,
  initialTheme,
}: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider
        loginUrl={`${companyConfig.apiBase}/auth/login`}
        refreshUrl={`${companyConfig.apiBase}/auth/refresh`}
      >
        <ThemeProvider
          initialTheme={initialTheme}
          themeEndpoint={companyConfig.themeEndpoint}
        >
          <MaintenanceProvider
            companyId={companyConfig.companyId}
            maintenanceApiUrl={`${companyConfig.apiBase}/maintenance/status`}
          >
            <ToastProvider>
              {children}
            </ToastProvider>
          </MaintenanceProvider>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
