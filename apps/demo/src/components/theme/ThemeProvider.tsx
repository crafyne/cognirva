"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
  mode: ThemeMode;
  resolved: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  reducedTransparency: boolean;
  setReducedTransparency: (value: boolean) => void;
  reducedMotion: boolean;
  setReducedMotion: (value: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_KEY = "cognirva.theme";
const TRANSPARENCY_KEY = "cognirva.transparency";
const MOTION_KEY = "cognirva.motion";

function systemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("dark");
  const [system, setSystem] = useState<ResolvedTheme>("light");
  const [reducedTransparency, setTransparencyState] = useState(false);
  const [reducedMotion, setMotionState] = useState(false);

  useEffect(() => {
    try {
      const storedMode = window.localStorage.getItem(THEME_KEY);
      if (storedMode === "light" || storedMode === "dark" || storedMode === "system") {
        setModeState(storedMode);
      }
      setTransparencyState(window.localStorage.getItem(TRANSPARENCY_KEY) === "true");
      setMotionState(window.localStorage.getItem(MOTION_KEY) === "true");
    } catch {
      // Storage can be unavailable in private modes. Defaults still work.
    }
    setSystem(systemTheme());

    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setSystem(query.matches ? "dark" : "light");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const resolved = mode === "system" ? system : mode;

  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;
  }, [resolved]);

  useEffect(() => {
    document.documentElement.dataset.reducedTransparency = String(reducedTransparency);
  }, [reducedTransparency]);

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = String(reducedMotion);
  }, [reducedMotion]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage failures.
    }
  }, []);

  const setReducedTransparency = useCallback((next: boolean) => {
    setTransparencyState(next);
    try {
      window.localStorage.setItem(TRANSPARENCY_KEY, String(next));
    } catch {
      // Ignore storage failures.
    }
  }, []);

  const setReducedMotion = useCallback((next: boolean) => {
    setMotionState(next);
    try {
      window.localStorage.setItem(MOTION_KEY, String(next));
    } catch {
      // Ignore storage failures.
    }
  }, []);

  const value = useMemo(
    () => ({
      mode,
      resolved,
      setMode,
      reducedTransparency,
      setReducedTransparency,
      reducedMotion,
      setReducedMotion,
    }),
    [mode, resolved, setMode, reducedTransparency, setReducedTransparency, reducedMotion, setReducedMotion],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
