"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ThemeResponse } from "@platform/configs";
import { themeToCssVariables } from "@/lib/theme-loader";

interface ThemeContextValue {
  theme: ThemeResponse;
  isLoading: boolean;
  refetch: () => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  children: React.ReactNode;
  /** Server-fetched initial theme — avoids FOUC */
  initialTheme: ThemeResponse;
  themeEndpoint: string;
  /** Re-fetch interval in ms. 0 = no polling */
  pollIntervalMs?: number;
}

export function ThemeProvider({
  children,
  initialTheme,
  themeEndpoint,
  pollIntervalMs = 5 * 60 * 1000,
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<ThemeResponse>(initialTheme);
  const [isLoading, setIsLoading] = useState(false);
  const styleRef = useRef<HTMLStyleElement | null>(null);

  function applyTheme(t: ThemeResponse) {
    if (!styleRef.current) {
      const el = document.createElement("style");
      el.id = "platform-theme-vars";
      document.head.appendChild(el);
      styleRef.current = el;
    }
    styleRef.current.textContent = `:root { ${themeToCssVariables(t)} }`;

    if (t.fontUrl) {
      loadFont(t.fontFamily, t.fontUrl);
    }
  }

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const refetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(themeEndpoint);
      if (!res.ok) return;
      const next = (await res.json()) as ThemeResponse;
      setTheme(next);
    } finally {
      setIsLoading(false);
    }
  }, [themeEndpoint]);

  useEffect(() => {
    if (pollIntervalMs <= 0) return;
    const id = setInterval(() => void refetch(), pollIntervalMs);
    return () => clearInterval(id);
  }, [refetch, pollIntervalMs]);

  return (
    <ThemeContext.Provider value={{ theme, isLoading, refetch }}>
      {children}
    </ThemeContext.Provider>
  );
}

function loadFont(family: string, url: string): void {
  const existingId = `font-${family.replace(/\s+/g, "-")}`;
  if (document.getElementById(existingId)) return;

  const link = document.createElement("link");
  link.id = existingId;
  link.rel = "preload";
  link.as = "font";
  link.href = url;
  link.type = "font/woff2";
  link.crossOrigin = "anonymous";
  document.head.appendChild(link);

  const style = document.createElement("style");
  style.textContent = `
    @font-face {
      font-family: '${family}';
      src: url('${url}') format('woff2');
      font-display: swap;
    }
  `;
  document.head.appendChild(style);
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
