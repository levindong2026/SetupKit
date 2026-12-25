"use client";

import type { Platform } from "@setupkit/catalog-schema";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { GeneratorManager, GeneratorMode } from "@/lib/generate";
import {
  DEFAULT_KIT_STATE,
  dedupeIds,
  type KitState,
  normalizeManager,
} from "@/lib/kit";

const STORAGE_KEY = "setupkit-kit";

interface KitContextValue {
  state: KitState;
  hydrated: boolean;
  addApp: (id: string) => void;
  removeApp: (id: string) => void;
  toggleApp: (id: string) => void;
  hasApp: (id: string) => boolean;
  setPlatform: (platform: Platform) => void;
  setManager: (manager: GeneratorManager) => void;
  setMode: (mode: GeneratorMode) => void;
  replaceKit: (next: Partial<KitState>) => void;
  mergeAppIds: (ids: readonly string[]) => void;
  clearKit: () => void;
}

const KitContext = createContext<KitContextValue | null>(null);

export function KitProvider({
  children,
  validIds,
}: {
  children: ReactNode;
  validIds: readonly string[];
}) {
  const [state, setState] = useState<KitState>(DEFAULT_KIT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<KitState>;
        const validSet = new Set(validIds);
        const platform: Platform =
          parsed.platform === "windows" ||
          parsed.platform === "macos" ||
          parsed.platform === "linux"
            ? parsed.platform
            : DEFAULT_KIT_STATE.platform;
        const manager = normalizeManager(platform, parsed.manager ?? "");
        const mode: GeneratorMode =
          parsed.mode === "install" ||
          parsed.mode === "update" ||
          parsed.mode === "uninstall" ||
          parsed.mode === "check"
            ? parsed.mode
            : DEFAULT_KIT_STATE.mode;
        const appIds = Array.isArray(parsed.appIds)
          ? dedupeIds(parsed.appIds.filter((id) => validSet.has(id)))
          : [];
        setState({ appIds, platform, manager, mode });
      }
    } catch {
      // Ignore corrupt localStorage
    } finally {
      setHydrated(true);
    }
  }, [validIds]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota/storage errors
    }
  }, [state, hydrated]);

  const addApp = useCallback((id: string) => {
    setState((prev) => ({ ...prev, appIds: dedupeIds([...prev.appIds, id]) }));
  }, []);

  const removeApp = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      appIds: prev.appIds.filter((x) => x !== id),
    }));
  }, []);

  const toggleApp = useCallback((id: string) => {
    setState((prev) => {
      if (prev.appIds.includes(id)) {
        return { ...prev, appIds: prev.appIds.filter((x) => x !== id) };
      }
      return { ...prev, appIds: dedupeIds([...prev.appIds, id]) };
    });
  }, []);

  const hasApp = useCallback(
    (id: string) => state.appIds.includes(id),
    [state.appIds],
  );

  const setPlatform = useCallback((platform: Platform) => {
    setState((prev) => ({
      ...prev,
      platform,
      manager: normalizeManager(platform, prev.manager),
    }));
  }, []);

  const setManager = useCallback((manager: GeneratorManager) => {
    setState((prev) => ({
      ...prev,
      manager: normalizeManager(prev.platform, manager),
    }));
  }, []);

  const setMode = useCallback((mode: GeneratorMode) => {
    setState((prev) => ({ ...prev, mode }));
  }, []);

  const replaceKit = useCallback((next: Partial<KitState>) => {
    setState((prev) => {
      const platform = next.platform ?? prev.platform;
      return {
        appIds: next.appIds ? dedupeIds(next.appIds) : prev.appIds,
        platform,
        manager: normalizeManager(platform, next.manager ?? prev.manager),
        mode: next.mode ?? prev.mode,
      };
    });
  }, []);

  const mergeAppIds = useCallback((ids: readonly string[]) => {
    setState((prev) => ({
      ...prev,
      appIds: dedupeIds([...prev.appIds, ...ids]),
    }));
  }, []);

  const clearKit = useCallback(() => {
    setState((prev) => ({ ...prev, appIds: [] }));
  }, []);

  return (
    <KitContext.Provider
      value={{
        state,
        hydrated,
        addApp,
        removeApp,
        toggleApp,
        hasApp,
        setPlatform,
        setManager,
        setMode,
        replaceKit,
        mergeAppIds,
        clearKit,
      }}
    >
      {children}
    </KitContext.Provider>
  );
}

export function useKit(): KitContextValue {
  const ctx = useContext(KitContext);
  if (!ctx) {
    throw new Error("useKit must be used inside KitProvider");
  }
  return ctx;
}
