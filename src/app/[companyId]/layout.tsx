import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { loadCompanyConfig } from "@/lib/company-config-loader";
import { fetchTheme } from "@/lib/theme-loader";
import { AppProviders } from "@/providers/AppProviders";
import { SidebarLayout } from "@/components/layouts/SidebarLayout";
import { TopbarLayout } from "@/components/layouts/TopbarLayout";
import { MaintenancePage } from "@platform/maintenance-sdk";

interface CompanyLayoutProps {
  children: React.ReactNode;
  params: Promise<{ companyId: string }>;
}

export async function generateMetadata({ params }: { params: Promise<{ companyId: string }> }): Promise<Metadata> {
  const { companyId } = await params;
  try {
    const config = loadCompanyConfig(companyId);
    return { title: config.displayName, description: `${config.displayName} Platform` };
  } catch {
    return { title: "Platform" };
  }
}

export default async function CompanyLayout({ children, params }: CompanyLayoutProps) {
  const { companyId } = await params;

  let config;
  try {
    config = loadCompanyConfig(companyId);
  } catch {
    notFound();
  }

  // Render global/company maintenance without fetching theme
  if (config.maintenance) {
    return (
      <MaintenancePage
        message={typeof config.maintenance === "string" ? config.maintenance : undefined}
      />
    );
  }

  const theme = await fetchTheme(config.themeEndpoint).catch(() => null);

  // SSR the CSS variables to avoid FOUC
  const { themeToCssVariables, getDefaultTheme } = await import("@/lib/theme-loader");
  const resolvedTheme = theme ?? getDefaultTheme();
  const cssVars = themeToCssVariables(resolvedTheme);

  const Layout = config.layout === "topbar" ? TopbarLayout : SidebarLayout;

  return (
    <>
      {/* Inline critical theme CSS — no extra round-trip */}
      <style dangerouslySetInnerHTML={{ __html: `:root { ${cssVars} }` }} />

      <AppProviders companyConfig={config} initialTheme={resolvedTheme}>
        <Layout companyConfig={config}>
          {children}
        </Layout>
      </AppProviders>
    </>
  );
}
