import type {
  CatalogApp,
  Category,
  Manager,
  Platform,
  Preset,
  Tier,
} from "@setupkit/catalog-schema";

export interface CatalogCounts {
  total: number;
  byPlatform: Record<Platform, number>;
  byManager: Record<Manager, number>;
  byTier: Record<Tier, number>;
  byCategory: Partial<Record<Category, number>>;
  byPreset: Partial<Record<Preset, number>>;
  manual: number;
  manualOnly: number;
  sunset: number;
  discontinued: number;
  tierAInstallOptions: number;
  verifiedInstallOptions: number;
  unverifiedInstallOptions: number;
}

/**
 * Single source of truth for all catalog counts across SetupKit.
 * Every number displayed on the site must come from this function.
 */
export function deriveCatalogCounts(
  apps: readonly CatalogApp[],
): CatalogCounts {
  const byPlatform: Record<Platform, number> = {
    windows: 0,
    macos: 0,
    linux: 0,
  };
  const byManager: Record<Manager, number> = {
    winget: 0,
    scoop: 0,
    choco: 0,
    "brew-cask": 0,
    "brew-formula": 0,
    apt: 0,
    dnf: 0,
    pacman: 0,
    flatpak: 0,
  };
  const byTier: Record<Tier, number> = { A: 0, B: 0, C: 0, D: 0 };
  const byCategory: Partial<Record<Category, number>> = {};
  const byPreset: Partial<Record<Preset, number>> = {};

  let manual = 0;
  let manualOnly = 0;
  let sunset = 0;
  let discontinued = 0;
  let tierAInstallOptions = 0;
  let verifiedInstallOptions = 0;
  let unverifiedInstallOptions = 0;

  for (const app of apps) {
    byTier[app.tier]++;

    const hasInstall =
      (app.install.windows?.length ?? 0) > 0 ||
      (app.install.macos?.length ?? 0) > 0 ||
      (app.install.linux?.length ?? 0) > 0;

    if (app.platforms.includes("windows")) byPlatform.windows++;
    if (app.platforms.includes("macos")) byPlatform.macos++;
    if (app.platforms.includes("linux")) byPlatform.linux++;

    for (const platform of ["windows", "macos", "linux"] as const) {
      const options = app.install[platform] ?? [];
      for (const opt of options) {
        byManager[opt.manager]++;
        if (opt.tier === "A") {
          tierAInstallOptions++;
          if (opt.verified_at && !opt.unverified) {
            verifiedInstallOptions++;
          } else {
            unverifiedInstallOptions++;
          }
        }
      }
    }

    for (const category of app.categories) {
      byCategory[category] = (byCategory[category] ?? 0) + 1;
    }

    for (const preset of app.presets) {
      byPreset[preset] = (byPreset[preset] ?? 0) + 1;
    }

    if (app.manual) {
      manual++;
      if (!hasInstall) manualOnly++;
    }

    if (app.status === "sunset") sunset++;
    if (app.status === "discontinued") discontinued++;
  }

  return {
    total: apps.length,
    byPlatform,
    byManager,
    byTier,
    byCategory,
    byPreset,
    manual,
    manualOnly,
    sunset,
    discontinued,
    tierAInstallOptions,
    verifiedInstallOptions,
    unverifiedInstallOptions,
  };
}
