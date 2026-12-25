import { parse as parseYaml } from "yaml";
import { z } from "zod";

/**
 * Strict allow-list regex for package IDs (winget, Homebrew, Scoop,
 * Chocolatey, Flatpak reverse-DNS, apt/dnf/pacman).
 * Rejects whitespace, quotes, shell metacharacters, and injection attempts.
 */
export const PACKAGE_ID_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9._/@+-]*$/;

/** Strict canonical slug regex: lowercase alphanumeric + single hyphens. */
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Strict ISO date (YYYY-MM-DD). */
export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const SafePackageIdSchema = z
  .string()
  .min(1, "Package ID cannot be empty")
  .max(128, "Package ID too long")
  .regex(PACKAGE_ID_REGEX, "Package ID contains disallowed characters");

export const SlugSchema = z
  .string()
  .min(1, "Slug cannot be empty")
  .max(80, "Slug too long")
  .regex(SLUG_REGEX, "Slug must be lowercase kebab-case");

export const IsoDateSchema = z
  .string()
  .regex(ISO_DATE_REGEX, "Date must use YYYY-MM-DD format");

export const PlatformSchema = z.enum(["windows", "macos", "linux"]);
export type Platform = z.infer<typeof PlatformSchema>;

export const ManagerSchema = z.enum([
  "winget",
  "scoop",
  "choco",
  "brew-cask",
  "brew-formula",
  "apt",
  "dnf",
  "pacman",
  "flatpak",
]);
export type Manager = z.infer<typeof ManagerSchema>;

export const PLATFORM_MANAGERS: Record<Platform, readonly Manager[]> = {
  windows: ["winget", "scoop", "choco"],
  macos: ["brew-cask", "brew-formula"],
  linux: ["apt", "dnf", "pacman", "flatpak"],
} as const;

export const TierSchema = z.enum(["A", "B", "C", "D"]);
export type Tier = z.infer<typeof TierSchema>;

export const CategorySchema = z.enum([
  "browsers",
  "launchers",
  "terminals",
  "editors",
  "ai",
  "design",
  "window-tools",
  "notes",
  "utilities",
  "media",
  "dev-tools",
  "communication",
  "security",
]);
export type Category = z.infer<typeof CategorySchema>;

export const PresetSchema = z.enum([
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
export type Preset = z.infer<typeof PresetSchema>;

export const ArchSchema = z.enum(["x64", "arm64", "universal"]);
export type Arch = z.infer<typeof ArchSchema>;

export const LicenceSchema = z.object({
  type: z.enum(["foss", "source-available", "proprietary", "unknown"]),
  name: z.string().min(1).max(120).optional(),
  spdx: z.string().min(1).max(64).optional(),
});
export type Licence = z.infer<typeof LicenceSchema>;

export const PriceSchema = z.enum(["free", "freemium", "paid", "open-source"]);
export type Price = z.infer<typeof PriceSchema>;

export const AppStatusSchema = z.enum(["active", "sunset", "discontinued"]);
export type AppStatus = z.infer<typeof AppStatusSchema>;

export const ManualTypeSchema = z.enum(["direct", "app-store", "web-app"]);
export type ManualType = z.infer<typeof ManualTypeSchema>;

export const InstallOptionSchema = z
  .object({
    manager: ManagerSchema,
    package_id: SafePackageIdSchema,
    bucket: SafePackageIdSchema.optional(),
    tier: TierSchema,
    verified_at: IsoDateSchema.optional(),
    unverified: z.boolean().optional(),
    arch: z.array(ArchSchema).optional(),
    source: z.string().min(1).max(120).optional(),
    note: z.string().min(1).max(280).optional(),
  })
  .strict();
export type InstallOption = z.infer<typeof InstallOptionSchema>;

export const ManualEntrySchema = z
  .object({
    type: ManualTypeSchema,
    url: z.url(),
    reason: z.string().min(1).max(280),
  })
  .strict();
export type ManualEntry = z.infer<typeof ManualEntrySchema>;

export const RepoMetadataSchema = z
  .object({
    url: z.url(),
    stars: z.number().int().nonnegative().optional(),
    last_release: IsoDateSchema.optional(),
    licence_spdx: z.string().min(1).max(64).optional(),
    archived: z.boolean().optional(),
  })
  .strict();
export type RepoMetadata = z.infer<typeof RepoMetadataSchema>;

export const IconMetadataSchema = z
  .object({
    url: z.url().optional(),
    source: z.enum(["official", "simple-icons", "local"]).optional(),
  })
  .strict();
export type IconMetadata = z.infer<typeof IconMetadataSchema>;

export const ScreenshotSchema = z
  .object({
    url: z.url(),
    caption: z.string().min(1).max(200).optional(),
    source: z.string().min(1).max(80).optional(),
  })
  .strict();
export type Screenshot = z.infer<typeof ScreenshotSchema>;

export const QualityFlagsSchema = z
  .object({
    icon_ok: z.boolean().optional(),
    screenshots_ok: z.boolean().optional(),
    description_ok: z.boolean().optional(),
    score: z.number().int().min(0).max(100).optional(),
  })
  .strict();
export type QualityFlags = z.infer<typeof QualityFlagsSchema>;

export const PlatformInstallMapSchema = z
  .object({
    windows: z.array(InstallOptionSchema).optional(),
    macos: z.array(InstallOptionSchema).optional(),
    linux: z.array(InstallOptionSchema).optional(),
  })
  .strict();
export type PlatformInstallMap = z.infer<typeof PlatformInstallMapSchema>;

export const CatalogAppSchema = z
  .object({
    id: SafePackageIdSchema,
    name: z.string().min(1).max(80),
    summary: z.string().min(10).max(280),
    developer: z.string().min(1).max(100).optional(),
    homepage: z.url(),
    categories: z.array(CategorySchema).min(1),
    tags: z.array(z.string().min(1).max(32)).default([]),
    licence: LicenceSchema.optional(),
    price: PriceSchema.optional(),
    tier: TierSchema,
    platforms: z.array(PlatformSchema).default([]),
    install: PlatformInstallMapSchema.default({}),
    manual: ManualEntrySchema.optional(),
    repo: RepoMetadataSchema.optional(),
    anti_features: z.array(z.string().min(1).max(64)).default([]),
    icon: IconMetadataSchema.optional(),
    screenshots: z.array(ScreenshotSchema).optional(),
    status: AppStatusSchema.default("active"),
    statusNote: z.string().min(1).max(280).optional(),
    statusUntil: IsoDateSchema.optional(),
    successors: z.array(SafePackageIdSchema).default([]),
    compareWith: z.array(SafePackageIdSchema).default([]),
    presets: z.array(PresetSchema).default([]),
    quality: QualityFlagsSchema.optional(),
  })
  .strict()
  .superRefine((app, ctx) => {
    const hasInstall =
      (app.install.windows?.length ?? 0) > 0 ||
      (app.install.macos?.length ?? 0) > 0 ||
      (app.install.linux?.length ?? 0) > 0;

    if (!hasInstall && !app.manual) {
      ctx.addIssue({
        code: "custom",
        message:
          "App must define at least one install option or a manual entry",
        path: ["install"],
      });
    }

    if (app.tier === "A" && !hasInstall) {
      ctx.addIssue({
        code: "custom",
        message: "Tier A app must define at least one package install option",
        path: ["tier"],
      });
    }

    if (app.tier === "B" && !app.manual) {
      ctx.addIssue({
        code: "custom",
        message: "Tier B app must define a manual download entry",
        path: ["manual"],
      });
    }

    for (const platform of ["windows", "macos", "linux"] as const) {
      const options = app.install[platform] ?? [];
      const allowed = PLATFORM_MANAGERS[platform];
      for (const opt of options) {
        if (!allowed.includes(opt.manager)) {
          ctx.addIssue({
            code: "custom",
            message: `Manager "${opt.manager}" is not valid for platform "${platform}"`,
            path: ["install", platform],
          });
        }
        if (opt.tier === "A" && !opt.verified_at && !opt.unverified) {
          ctx.addIssue({
            code: "custom",
            message:
              "Tier A install option must have verified_at or explicit unverified: true",
            path: ["install", platform],
          });
        }
      }
    }
  });

export type CatalogApp = z.infer<typeof CatalogAppSchema>;

export function parseCatalogApp(input: unknown): CatalogApp {
  return CatalogAppSchema.parse(input);
}

export function parseCatalogYaml(source: string): CatalogApp {
  const parsed: unknown = parseYaml(source);
  return CatalogAppSchema.parse(parsed);
}

// ---------------------------------------------------------------------------
// Tier C GitHub Discovery schema (kept separate from Tier A CatalogApp)
// ---------------------------------------------------------------------------

export const GitHubRepoSlugSchema = z
  .string()
  .regex(
    /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/,
    "Repo must be in owner/name format",
  );

export const DiscoveryAssetFormatSchema = z.enum([
  "exe",
  "msi",
  "dmg",
  "pkg",
  "AppImage",
  "deb",
  "rpm",
  "tar.gz",
  "zip",
]);
export type DiscoveryAssetFormat = z.infer<typeof DiscoveryAssetFormatSchema>;

/**
 * Only HTTPS download URLs hosted strictly on github.com are allowed for Tier C assets.
 */
export const GitHubDownloadUrlSchema = z.url().refine((value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && parsed.hostname === "github.com";
  } catch {
    return false;
  }
}, "Download URL must use https://github.com");

export const DiscoverySeedEntrySchema = z
  .object({
    repo: GitHubRepoSlugSchema,
    display_name: z.string().min(1).max(100).optional(),
    category: CategorySchema,
    note: z.string().min(4).max(200),
  })
  .strict();
export type DiscoverySeedEntry = z.infer<typeof DiscoverySeedEntrySchema>;

export const DiscoverySeedFileSchema = z
  .object({
    entries: z.array(DiscoverySeedEntrySchema).min(1),
  })
  .strict();
export type DiscoverySeedFile = z.infer<typeof DiscoverySeedFileSchema>;

export const DiscoveryAssetSchema = z
  .object({
    name: z.string().min(1).max(240),
    platform: PlatformSchema,
    arch: ArchSchema.optional(),
    format: DiscoveryAssetFormatSchema,
    size_bytes: z.number().int().nonnegative(),
    download_url: GitHubDownloadUrlSchema,
  })
  .strict();
export type DiscoveryAsset = z.infer<typeof DiscoveryAssetSchema>;

export const DiscoveryChecksumAssetSchema = z
  .object({
    name: z.string().min(1).max(240),
    size_bytes: z.number().int().nonnegative(),
    download_url: GitHubDownloadUrlSchema,
  })
  .strict();
export type DiscoveryChecksumAsset = z.infer<
  typeof DiscoveryChecksumAssetSchema
>;

export const DiscoveryAppSchema = z
  .object({
    id: SafePackageIdSchema,
    tier: z.literal("C"),
    repo: GitHubRepoSlugSchema,
    name: z.string().min(1).max(100),
    summary: z.string().min(4).max(320),
    homepage: z.url().optional(),
    repo_url: GitHubDownloadUrlSchema,
    category: CategorySchema,
    note: z.string().min(4).max(200),
    stars: z.number().int().nonnegative(),
    licence_spdx: z.string().min(1).max(64).optional(),
    archived: z.boolean(),
    release_tag: z.string().min(1).max(120),
    release_url: GitHubDownloadUrlSchema,
    last_release: IsoDateSchema,
    platforms: z.array(PlatformSchema).min(1),
    assets: z.array(DiscoveryAssetSchema).min(1),
    checksum_assets: z.array(DiscoveryChecksumAssetSchema).default([]),
    fetched_at: IsoDateSchema,
  })
  .strict();
export type DiscoveryApp = z.infer<typeof DiscoveryAppSchema>;

export const DiscoveryGeneratedFileSchema = z
  .object({
    generated_at: IsoDateSchema,
    source: z.literal("github-rest-api"),
    apps: z.array(DiscoveryAppSchema),
  })
  .strict();
export type DiscoveryGeneratedFile = z.infer<
  typeof DiscoveryGeneratedFileSchema
>;

export function parseDiscoverySeedYaml(source: string): DiscoverySeedFile {
  const parsed: unknown = parseYaml(source);
  return DiscoverySeedFileSchema.parse(parsed);
}

export function parseDiscoveryGeneratedJson(
  source: string,
): DiscoveryGeneratedFile {
  const parsed: unknown = JSON.parse(source);
  return DiscoveryGeneratedFileSchema.parse(parsed);
}
