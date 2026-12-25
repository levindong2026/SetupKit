import type { Platform, Preset } from "@setupkit/catalog-schema";
import type { GeneratorManager, GeneratorMode } from "@/lib/generate";

export interface KitState {
  appIds: string[];
  platform: Platform;
  manager: GeneratorManager;
  mode: GeneratorMode;
}

export const PLATFORM_TO_MANAGERS: Record<
  Platform,
  readonly GeneratorManager[]
> = {
  windows: ["winget", "scoop", "choco"],
  macos: ["brew"],
  linux: ["apt", "dnf", "pacman", "flatpak"],
} as const;

export const DEFAULT_MANAGER_FOR_PLATFORM: Record<Platform, GeneratorManager> =
  {
    windows: "winget",
    macos: "brew",
    linux: "apt",
  };

export const DEFAULT_KIT_STATE: KitState = {
  appIds: [],
  platform: "windows",
  manager: "winget",
  mode: "install",
};

const VALID_PLATFORMS = new Set<string>(["windows", "macos", "linux"]);
const VALID_MODES = new Set<string>([
  "install",
  "update",
  "uninstall",
  "check",
]);
const VALID_PRESETS = new Set<string>([
  "minimal",
  "developer",
  "developer-no-ai",
  "web",
  "java",
  "devops",
  "designer",
  "student",
  "gamer",
]);

export function isValidManagerForPlatform(
  platform: Platform,
  manager: string,
): manager is GeneratorManager {
  return (PLATFORM_TO_MANAGERS[platform] as readonly string[]).includes(
    manager,
  );
}

export function normalizeManager(
  platform: Platform,
  manager: string,
): GeneratorManager {
  return isValidManagerForPlatform(platform, manager)
    ? manager
    : DEFAULT_MANAGER_FOR_PLATFORM[platform];
}

export function dedupeIds(ids: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of ids) {
    const id = raw.trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

export function encodeKitToUrl(state: KitState): string {
  const sp = new URLSearchParams();
  const unique = dedupeIds(state.appIds);
  if (unique.length > 0) sp.set("apps", unique.join(","));
  sp.set("os", state.platform);
  sp.set("manager", normalizeManager(state.platform, state.manager));
  sp.set("mode", state.mode);
  return `/kit?${sp.toString()}`;
}

export interface DecodeKitResult {
  state: KitState;
  droppedIds: string[];
  hasUrlParams: boolean;
  preset?: Preset;
}

export function decodeKitFromSearchParams(
  raw: Record<string, string | string[] | undefined>,
  validIds: ReadonlySet<string>,
): DecodeKitResult {
  const first = (v: string | string[] | undefined): string => {
    if (Array.isArray(v)) return v[0] ?? "";
    return v ?? "";
  };

  const appsRaw = first(raw.apps);
  const osRaw = first(raw.os).toLowerCase();
  const managerRaw = first(raw.manager).toLowerCase();
  const modeRaw = first(raw.mode).toLowerCase();
  const presetRaw = first(raw.preset).toLowerCase();

  const hasUrlParams = Boolean(
    appsRaw || osRaw || managerRaw || modeRaw || presetRaw,
  );

  const platform: Platform = VALID_PLATFORMS.has(osRaw)
    ? (osRaw as Platform)
    : DEFAULT_KIT_STATE.platform;
  const manager = normalizeManager(platform, managerRaw);
  const mode: GeneratorMode = VALID_MODES.has(modeRaw)
    ? (modeRaw as GeneratorMode)
    : DEFAULT_KIT_STATE.mode;

  const droppedIds: string[] = [];
  const validAppIds: string[] = [];
  if (appsRaw.trim().length > 0) {
    for (const part of appsRaw.split(",")) {
      const id = part.trim();
      if (!id) continue;
      if (validIds.has(id)) {
        validAppIds.push(id);
      } else {
        droppedIds.push(id);
      }
    }
  }

  return {
    state: {
      appIds: dedupeIds(validAppIds),
      platform,
      manager,
      mode,
    },
    droppedIds: dedupeIds(droppedIds),
    hasUrlParams,
    preset: VALID_PRESETS.has(presetRaw) ? (presetRaw as Preset) : undefined,
  };
}
