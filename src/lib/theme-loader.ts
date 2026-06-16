import type { ThemeResponse } from "@platform/configs";

const THEME_CACHE = new Map<string, ThemeResponse>();

/**
 * Fetches the theme from the company's theme endpoint.
 * Called server-side (RSC) so the initial render has theme CSS variables
 * baked in — no flash of unstyled content.
 *
 * Client-side updates (live theming) are handled by ThemeProvider polling.
 */
export async function fetchTheme(themeEndpoint: string): Promise<ThemeResponse> {
  const cached = THEME_CACHE.get(themeEndpoint);
  if (cached) return cached;

  const res = await fetch(themeEndpoint, {
    next: { revalidate: 300 }, // Next.js ISR — revalidate every 5 min
  });

  if (!res.ok) {
    return getDefaultTheme();
  }

  const theme = (await res.json()) as ThemeResponse;
  THEME_CACHE.set(themeEndpoint, theme);
  return theme;
}

export function themeToCssVariables(theme: ThemeResponse): string {
  const vars: Record<string, string> = {
    "--color-primary": theme.primaryColor,
    "--color-secondary": theme.secondaryColor,
    "--color-accent": theme.accentColor,
    "--color-bg": theme.backgroundColor,
    "--color-text": theme.textColor,
    "--font-family": theme.fontFamily,
    "--radius": theme.borderRadius ?? "0.5rem",
  };

  if (theme.custom) {
    for (const [key, value] of Object.entries(theme.custom)) {
      vars[key] = value;
    }
  }

  return Object.entries(vars)
    .map(([k, v]) => `${k}: ${v};`)
    .join(" ");
}

export function getDefaultTheme(): ThemeResponse {
  return {
    primaryColor: "#2563eb",
    secondaryColor: "#22c55e",
    accentColor: "#f59e0b",
    backgroundColor: "#ffffff",
    textColor: "#111827",
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
    borderRadius: "0.5rem",
  };
}
