"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CompanyConfig } from "@platform/configs";

const MODULE_LABELS: Record<string, string> = {
  "module-a": "Module A",
  "module-b": "Module B",
  "module-c": "Module C",
};

interface TopbarLayoutProps {
  children: React.ReactNode;
  companyConfig: CompanyConfig;
  logoUrl?: string;
}

export function TopbarLayout({ children, companyConfig, logoUrl }: TopbarLayoutProps) {
  const pathname = usePathname();
  const { companyId, modules } = companyConfig;

  return (
    <div className="flex h-screen flex-col bg-[var(--color-bg)]">
      {/* Topbar */}
      <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-[var(--color-bg)] px-6">
        <Link href={`/${companyId}`} className="flex items-center gap-2">
          {logoUrl ? (
            <img src={logoUrl} alt={companyConfig.displayName} className="h-8 w-auto" />
          ) : (
            <span className="font-bold text-[var(--color-primary)] text-lg">
              {companyConfig.displayName}
            </span>
          )}
        </Link>

        <nav aria-label="Module navigation">
          <ul className="flex items-center gap-1">
            {modules.map((mod) => {
              const href = `/${companyId}/${mod.id}`;
              const isActive = pathname.startsWith(href);
              return (
                <li key={mod.id}>
                  <Link
                    href={href}
                    className={[
                      "rounded-[var(--radius)] px-4 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-[var(--color-primary)] text-white"
                        : "text-gray-600 hover:bg-gray-100",
                    ].join(" ")}
                  >
                    {MODULE_LABELS[mod.id] ?? mod.id}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  );
}
