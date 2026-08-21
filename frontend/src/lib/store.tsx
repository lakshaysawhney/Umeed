import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Role } from "../mock/data";
import { CHILDREN } from "../mock/data";

interface Session {
  name: string;
  email: string;
  role: Role;
}

interface AccessibilitySettings {
  fontSize: "default" | "large" | "xl";
  reducedMotion: boolean;
  highContrast: boolean;
  soundEnabled: boolean;
}

interface AppState {
  session: Session | null;
  login: (session: Session) => void;
  logout: () => void;
  activeChildId: string;
  setActiveChildId: (id: string) => void;
  accessibility: AccessibilitySettings;
  updateAccessibility: (patch: Partial<AccessibilitySettings>) => void;
  onboardingComplete: boolean;
  completeOnboarding: () => void;
}

const defaultAccessibility: AccessibilitySettings = {
  fontSize: "default",
  reducedMotion: false,
  highContrast: false,
  soundEnabled: true,
};

const AppContext = createContext<AppState | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => load("umeed.session", null));
  const [activeChildId, setActiveChildId] = useState<string>(() => load("umeed.activeChild", CHILDREN[0].id));
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(() =>
    load("umeed.accessibility", defaultAccessibility)
  );
  const [onboardingComplete, setOnboardingComplete] = useState<boolean>(() => load("umeed.onboarded", false));

  useEffect(() => {
    localStorage.setItem("umeed.session", JSON.stringify(session));
  }, [session]);
  useEffect(() => {
    localStorage.setItem("umeed.activeChild", JSON.stringify(activeChildId));
  }, [activeChildId]);
  useEffect(() => {
    localStorage.setItem("umeed.accessibility", JSON.stringify(accessibility));
    const html = document.documentElement;
    html.classList.toggle("text-large", accessibility.fontSize === "large");
    html.classList.toggle("text-xl", accessibility.fontSize === "xl");
    html.classList.toggle("reduce-motion", accessibility.reducedMotion);
    html.classList.toggle("high-contrast", accessibility.highContrast);
  }, [accessibility]);
  useEffect(() => {
    localStorage.setItem("umeed.onboarded", JSON.stringify(onboardingComplete));
  }, [onboardingComplete]);

  const value: AppState = {
    session,
    login: setSession,
    logout: () => setSession(null),
    activeChildId,
    setActiveChildId,
    accessibility,
    updateAccessibility: (patch) => setAccessibility((prev) => ({ ...prev, ...patch })),
    onboardingComplete,
    completeOnboarding: () => setOnboardingComplete(true),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
