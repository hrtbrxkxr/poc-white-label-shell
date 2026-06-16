"use client";

import React, { Suspense, use } from "react";
import { notFound } from "next/navigation";
import { useAuth } from "@platform/auth-sdk";
import { useMaintenance } from "@platform/maintenance-sdk";
import { MaintenancePage } from "@platform/maintenance-sdk";
import { ModuleErrorBoundary } from "@/components/ErrorBoundary";
import { getRemoteModule, shouldLoadModule } from "@/lib/module-loader";
import { loadCompanyConfig } from "@/lib/company-config-loader";

interface Props {
  params: Promise<{ companyId: string; moduleId: string; path?: string[] }>;
}

export default function ModulePage({ params }: Props) {
  const { companyId, moduleId, path } = use(params);

  const config = loadCompanyConfig(companyId);
  const moduleConfig = config.modules.find((m) => m.id === moduleId);

  if (!moduleConfig) notFound();

  return (
    <ModulePageInner
      companyId={companyId}
      moduleId={moduleId}
      path={path ?? []}
      requiresAuth={moduleConfig.requiresAuth}
    />
  );
}

function ModulePageInner({
  companyId,
  moduleId,
  path,
  requiresAuth,
}: {
  companyId: string;
  moduleId: string;
  path: string[];
  requiresAuth: boolean;
}) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { isGlobalMaintenance, isCompanyMaintenance, message, checkModule } = useMaintenance();
  const [isModuleMaintenance, setIsModuleMaintenance] = React.useState(false);

  React.useEffect(() => {
    checkModule(moduleId).then((v) => setIsModuleMaintenance(!!v));
  }, [moduleId, checkModule]);

  if (isGlobalMaintenance || isCompanyMaintenance || isModuleMaintenance) {
    return <MaintenancePage message={message} />;
  }

  if (authLoading) {
    return <ModuleLoadingSkeleton />;
  }

  if (requiresAuth && !isAuthenticated) {
    // Redirect to login — in production, middleware handles this
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-gray-400">Please log in to access this module.</p>
      </div>
    );
  }

  const RemoteModule = getRemoteModule(moduleId);

  return (
    <ModuleErrorBoundary moduleId={moduleId}>
      <Suspense fallback={<ModuleLoadingSkeleton />}>
        <RemoteModule
          companyId={companyId}
          path={`/${path.join("/")}`}
        />
      </Suspense>
    </ModuleErrorBoundary>
  );
}

function ModuleLoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Loading module">
      <div className="h-8 w-1/3 rounded bg-gray-200" />
      <div className="h-4 w-full rounded bg-gray-100" />
      <div className="h-4 w-5/6 rounded bg-gray-100" />
      <div className="h-64 w-full rounded bg-gray-100" />
    </div>
  );
}
