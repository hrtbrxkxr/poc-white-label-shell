"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CompanyConfig } from "@platform/configs";

interface SidebarLayoutProps {
  children: React.ReactNode;
  companyConfig: CompanyConfig;
  logoUrl?: string;
}

const MODULE_LABELS: Record<string, string> = {
  "module-a": "Module A",
  "module-b": "Module B",
  "module-c": "Module C",
};

export function SidebarLayout({ children, companyConfig, logoUrl }: SidebarLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { companyId, modules } = companyConfig;

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--color-bg)]">
      {/* Sidebar */}
      <aside
        className={[
          "flex flex-shrink-0 flex-col border-r border-gray-200 bg-[var(--color-bg)] transition-all duration-200",
          collapsed ? "w-16" : "w-60",
        ].join(" ")}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-gray-200">
          {!collapsed && (
            <Link href={`/${companyId}`} className="flex items-center gap-2">
              {logoUrl ? (
                <img src={logoUrl} alt={companyConfig.displayName} className="h-8 w-auto" />
              ) : (
                <span className="font-bold text-[var(--color-primary)] text-lg">
                  {companyConfig.displayName}
                </span>
              )}
            </Link>
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              {collapsed ? (
                <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              ) : (
                <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              )}
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4" aria-label="Module navigation">
          <ul className="flex flex-col gap-1 px-2">
            {modules.map((mod) => {
              const href = `/${companyId}/${mod.id}`;
              const isActive = pathname.startsWith(href);
              const label = MODULE_LABELS[mod.id] ?? mod.id;

              return (
                <li key={mod.id}>
                  <Link
                    href={href}
                    className={[
                      "flex items-center gap-3 rounded-[var(--radius)] px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-[var(--color-primary)] text-white"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                    ].join(" ")}
                    title={collapsed ? label : undefined}
                  >
                    <NavIcon moduleId={mod.id} />
                    {!collapsed && <span>{label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex flex-1 flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </main>
    </div>
  );
}

function NavIcon({ moduleId }: { moduleId: string }) {
  return (
    <svg className="h-5 w-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  );
}
