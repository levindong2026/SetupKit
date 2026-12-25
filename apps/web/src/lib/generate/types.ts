import type {
  CatalogApp,
  ManualType,
  Platform,
} from "@setupkit/catalog-schema";

export type GeneratorManager =
  "winget" | "scoop" | "choco" | "brew" | "apt" | "dnf" | "pacman" | "flatpak";

export type GeneratorMode = "install" | "update" | "uninstall" | "check";

export type ExcludedReason =
  | "not-found"
  | "tier-not-a"
  | "unverified"
  | "wrong-platform"
  | "no-manager-option"
  | "sunset-past-cutoff";

export interface ManualChecklistEntry {
  id: string;
  url: string;
  reason: string;
  type: ManualType;
}

export interface ExcludedEntry {
  id: string;
  reason: ExcludedReason;
  detail: string;
}

export interface GeneratedArtifact {
  filename: string;
  content: string;
}

export interface GenerateKitInput {
  appIds: readonly string[];
  catalog: readonly CatalogApp[];
  platform: Platform;
  manager: GeneratorManager;
  mode: GeneratorMode;
  /** ISO date YYYY-MM-DD used for script header and sunset cutoff checks. */
  generatedAt?: string;
}

export interface GenerateKitSummary {
  requested: number;
  unique: number;
  included: number;
  excluded: number;
  manual: number;
}

export interface GenerateKitResult {
  platform: Platform;
  manager: GeneratorManager;
  mode: GeneratorMode;
  isEmpty: boolean;
  emptyReason?: "no-selection" | "all-excluded";
  command: string;
  script: GeneratedArtifact | null;
  manifest: GeneratedArtifact | null;
  manual: ManualChecklistEntry[];
  excluded: ExcludedEntry[];
  warnings: string[];
  summary: GenerateKitSummary;
}
