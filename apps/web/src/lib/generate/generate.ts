import {
  type CatalogApp,
  type InstallOption,
  PACKAGE_ID_REGEX,
  type Platform,
} from "@setupkit/catalog-schema";
import type {
  ExcludedEntry,
  GenerateKitInput,
  GenerateKitResult,
  GeneratorManager,
  GeneratorMode,
  ManualChecklistEntry,
} from "./types";

const MANAGER_PLATFORM: Record<GeneratorManager, Platform> = {
  winget: "windows",
  scoop: "windows",
  choco: "windows",
  brew: "macos",
  apt: "linux",
  dnf: "linux",
  pacman: "linux",
  flatpak: "linux",
};

const BOOTSTRAP_NOTICE: Partial<Record<GeneratorManager, string>> = {
  winget:
    "Requires winget (App Installer from Microsoft Store: https://apps.microsoft.com/detail/9NBLGGH4NNS1). SetupKit never runs remote installers.",
  brew: "Requires Homebrew (see official instructions at https://brew.sh/). SetupKit never runs curl|bash installers.",
  scoop:
    "Requires Scoop (see official instructions at https://scoop.sh/). SetupKit never runs remote installers.",
  choco:
    "Requires Chocolatey in an elevated PowerShell (https://chocolatey.org/install). SetupKit never runs remote installers.",
  flatpak:
    "Requires Flatpak and the Flathub remote (https://flathub.org/setup).",
};

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function assertSafePackageId(value: string, label: string): string {
  if (!PACKAGE_ID_REGEX.test(value)) {
    throw new Error(`Unsafe ${label} rejected by PACKAGE_ID_REGEX: ${value}`);
  }
  return value;
}

interface ResolvedItem {
  appId: string;
  option: InstallOption;
  packageId: string;
  bucket?: string;
}

function selectInstallOption(
  app: CatalogApp,
  platform: Platform,
  manager: GeneratorManager,
): InstallOption | undefined {
  const options = app.install[platform] ?? [];
  if (manager === "brew") {
    return (
      options.find((o) => o.manager === "brew-cask") ??
      options.find((o) => o.manager === "brew-formula")
    );
  }
  return options.find((o) => o.manager === manager);
}

function singleItemCommand(
  manager: GeneratorManager,
  mode: GeneratorMode,
  item: ResolvedItem,
): string {
  const id = item.packageId;
  switch (manager) {
    case "winget":
      if (mode === "install") {
        return `winget install --id ${id} --exact --silent --accept-package-agreements --accept-source-agreements`;
      }
      if (mode === "update") {
        return `winget upgrade --id ${id} --exact --accept-package-agreements --accept-source-agreements`;
      }
      if (mode === "uninstall") {
        return `winget uninstall --id ${id} --exact --silent`;
      }
      return `winget list --id ${id} --exact`;

    case "scoop": {
      const ref = item.bucket ? `${item.bucket}/${id}` : id;
      if (mode === "install") return `scoop install ${ref}`;
      if (mode === "update") return `scoop update ${id}`;
      if (mode === "uninstall") return `scoop uninstall ${id}`;
      return `scoop status ${id}`;
    }

    case "choco":
      if (mode === "install") return `choco install ${id} -y`;
      if (mode === "update") return `choco upgrade ${id} -y`;
      if (mode === "uninstall") return `choco uninstall ${id} -y`;
      return `choco list --exact ${id}`;

    case "brew": {
      const flag = item.option.manager === "brew-cask" ? "--cask " : "";
      if (mode === "install") return `brew install ${flag}${id}`;
      if (mode === "update") return `brew upgrade ${flag}${id}`;
      if (mode === "uninstall") return `brew uninstall ${flag}${id}`;
      return `brew list ${flag}${id}`;
    }

    case "apt":
      if (mode === "install") return `sudo apt-get install -y ${id}`;
      if (mode === "update")
        return `sudo apt-get install --only-upgrade -y ${id}`;
      if (mode === "uninstall") return `sudo apt-get remove -y ${id}`;
      return `dpkg -s ${id} >/dev/null 2>&1`;

    case "dnf":
      if (mode === "install") return `sudo dnf install -y ${id}`;
      if (mode === "update") return `sudo dnf upgrade -y ${id}`;
      if (mode === "uninstall") return `sudo dnf remove -y ${id}`;
      return `rpm -q ${id}`;

    case "pacman":
      if (mode === "install")
        return `sudo pacman -S --needed --noconfirm ${id}`;
      if (mode === "update") return `sudo pacman -S --noconfirm ${id}`;
      if (mode === "uninstall") return `sudo pacman -R --noconfirm ${id}`;
      return `pacman -Qi ${id}`;

    case "flatpak":
      if (mode === "install") return `flatpak install -y flathub ${id}`;
      if (mode === "update") return `flatpak update -y ${id}`;
      if (mode === "uninstall") return `flatpak uninstall -y ${id}`;
      return `flatpak info ${id}`;
  }
}

function buildOneLineCommand(
  manager: GeneratorManager,
  mode: GeneratorMode,
  items: readonly ResolvedItem[],
): string {
  const ids = items.map((i) => i.packageId);
  switch (manager) {
    case "apt":
      if (mode === "install") {
        return `sudo apt-get update && sudo apt-get install -y ${ids.join(" ")}`;
      }
      if (mode === "update") {
        return `sudo apt-get update && sudo apt-get install --only-upgrade -y ${ids.join(" ")}`;
      }
      if (mode === "uninstall") {
        return `sudo apt-get remove -y ${ids.join(" ")}`;
      }
      return items.map((i) => singleItemCommand(manager, mode, i)).join(" && ");

    case "dnf":
      if (mode === "install") return `sudo dnf install -y ${ids.join(" ")}`;
      if (mode === "update") return `sudo dnf upgrade -y ${ids.join(" ")}`;
      if (mode === "uninstall") return `sudo dnf remove -y ${ids.join(" ")}`;
      return `rpm -q ${ids.join(" ")}`;

    case "pacman":
      if (mode === "install") {
        return `sudo pacman -S --needed --noconfirm ${ids.join(" ")}`;
      }
      if (mode === "update") {
        return `sudo pacman -S --noconfirm ${ids.join(" ")}`;
      }
      if (mode === "uninstall") {
        return `sudo pacman -R --noconfirm ${ids.join(" ")}`;
      }
      return `pacman -Qi ${ids.join(" ")}`;

    case "flatpak":
      if (mode === "install") {
        return `flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo && flatpak install -y flathub ${ids.join(" ")}`;
      }
      if (mode === "update") return `flatpak update -y ${ids.join(" ")}`;
      if (mode === "uninstall") return `flatpak uninstall -y ${ids.join(" ")}`;
      return items.map((i) => singleItemCommand(manager, mode, i)).join(" && ");

    case "choco":
      if (mode === "install") return `choco install ${ids.join(" ")} -y`;
      if (mode === "update") return `choco upgrade ${ids.join(" ")} -y`;
      if (mode === "uninstall") return `choco uninstall ${ids.join(" ")} -y`;
      return items.map((i) => singleItemCommand(manager, mode, i)).join(" ; ");

    case "brew": {
      const casks = items
        .filter((i) => i.option.manager === "brew-cask")
        .map((i) => i.packageId);
      const formulae = items
        .filter((i) => i.option.manager === "brew-formula")
        .map((i) => i.packageId);
      const parts: string[] = [];
      const verb =
        mode === "install"
          ? "install"
          : mode === "update"
            ? "upgrade"
            : mode === "uninstall"
              ? "uninstall"
              : "list";
      if (formulae.length > 0) {
        parts.push(`brew ${verb} ${formulae.join(" ")}`);
      }
      if (casks.length > 0) {
        parts.push(`brew ${verb} --cask ${casks.join(" ")}`);
      }
      return parts.join(" && ");
    }

    case "winget":
      return items.map((i) => singleItemCommand(manager, mode, i)).join(" ; ");

    case "scoop": {
      if (mode === "install") {
        const buckets = [
          ...new Set(
            items
              .map((i) => i.bucket)
              .filter((b): b is string => Boolean(b) && b !== "main"),
          ),
        ].sort();
        const prefix = buckets.map((b) => `scoop bucket add ${b}`);
        const refs = items.map((i) =>
          i.bucket ? `${i.bucket}/${i.packageId}` : i.packageId,
        );
        return [...prefix, `scoop install ${refs.join(" ")}`].join(" ; ");
      }
      if (mode === "update") return `scoop update ${ids.join(" ")}`;
      if (mode === "uninstall") return `scoop uninstall ${ids.join(" ")}`;
      return items.map((i) => singleItemCommand(manager, mode, i)).join(" ; ");
    }
  }
}

function buildPowerShellScript(
  manager: GeneratorManager,
  mode: GeneratorMode,
  items: readonly ResolvedItem[],
  generatedDate: string,
  bootstrap?: string,
): string {
  const lines: string[] = [
    `# SetupKit generated script (${manager} / ${mode})`,
    `# Generated: ${generatedDate}`,
    `# Apps (${items.length}): ${items.map((i) => i.appId).join(", ")}`,
    "# Review every line before running on your machine.",
  ];
  if (mode === "uninstall") {
    lines.push("# WARNING: Destructive mode - removes selected packages.");
  }
  if (bootstrap) {
    lines.push(`# Prerequisite: ${bootstrap}`);
  }
  lines.push("$ErrorActionPreference = 'Continue'");
  lines.push("$Succeeded = 0");
  lines.push("$Failed = @()");

  if (manager === "scoop" && mode === "install") {
    const buckets = [
      ...new Set(
        items
          .map((i) => i.bucket)
          .filter((b): b is string => Boolean(b) && b !== "main"),
      ),
    ].sort();
    for (const bucket of buckets) {
      lines.push(`scoop bucket add ${bucket}`);
    }
  }

  for (const item of items) {
    const cmd = singleItemCommand(manager, mode, item);
    lines.push("");
    lines.push(`# app: ${item.appId}`);
    lines.push(cmd);
    lines.push(
      "if ($LASTEXITCODE -eq 0) { $Succeeded++ } else { $Failed += '" +
        item.appId +
        "' }",
    );
  }

  lines.push("");
  lines.push(
    'Write-Host "Summary: succeeded=$Succeeded failed=$($Failed.Count)"',
  );
  lines.push(
    "if ($Failed.Count -gt 0) { Write-Host \"Failed: $($Failed -join ', ')\"; exit 1 }",
  );
  return `${lines.join("\n")}\n`;
}

function buildShellScript(
  manager: GeneratorManager,
  mode: GeneratorMode,
  items: readonly ResolvedItem[],
  generatedDate: string,
  bootstrap?: string,
): string {
  const lines: string[] = [
    "#!/usr/bin/env sh",
    `# SetupKit generated script (${manager} / ${mode})`,
    `# Generated: ${generatedDate}`,
    `# Apps (${items.length}): ${items.map((i) => i.appId).join(", ")}`,
    "# Review every line before running on your machine.",
  ];
  if (mode === "uninstall") {
    lines.push("# WARNING: Destructive mode - removes selected packages.");
  }
  if (bootstrap) {
    lines.push(`# Prerequisite: ${bootstrap}`);
  }
  lines.push("set -u");
  lines.push("SUCCEEDED=0");
  lines.push('FAILED=""');

  if (manager === "apt" && (mode === "install" || mode === "update")) {
    lines.push(
      'if ! sudo apt-get update; then FAILED="$FAILED apt-update"; fi',
    );
  }
  if (manager === "flatpak" && mode === "install") {
    lines.push(
      'if ! flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo; then FAILED="$FAILED flathub-remote"; fi',
    );
  }

  for (const item of items) {
    const cmd = singleItemCommand(manager, mode, item);
    lines.push("");
    lines.push(`# app: ${item.appId}`);
    lines.push(
      `if ${cmd}; then SUCCEEDED=$((SUCCEEDED + 1)); else FAILED="$FAILED ${item.appId}"; fi`,
    );
  }

  lines.push("");
  lines.push('echo "Summary: succeeded=$SUCCEEDED"');
  lines.push('if [ -n "$FAILED" ]; then echo "Failed:$FAILED"; exit 1; fi');
  return `${lines.join("\n")}\n`;
}

function buildManifest(
  manager: GeneratorManager,
  mode: GeneratorMode,
  items: readonly ResolvedItem[],
  generatedAt: string,
): { filename: string; content: string } | null {
  if (manager === "winget" && mode === "install") {
    const manifest = {
      $schema: "https://aka.ms/winget-packages.schema.2.0.json",
      CreationDate: generatedAt,
      Sources: [
        {
          Packages: items.map((i) => ({ PackageIdentifier: i.packageId })),
          SourceDetails: {
            Argument: "https://cdn.winget.microsoft.com/cache",
            Identifier: "Microsoft.Winget.Source_8wekyb3d8bbwe",
            Name: "winget",
            Type: "Microsoft.PreIndexed.Package",
          },
        },
      ],
    };
    return {
      filename: "winget-import.json",
      content: `${JSON.stringify(manifest, null, 2)}\n`,
    };
  }
  if (manager === "brew" && (mode === "install" || mode === "update")) {
    const lines = [
      `# SetupKit Brewfile (generated ${generatedAt})`,
      "# Review before running: brew bundle --file=Brewfile",
      ...items.map((i) =>
        i.option.manager === "brew-cask"
          ? `cask "${i.packageId}"`
          : `brew "${i.packageId}"`,
      ),
    ];
    return {
      filename: "Brewfile",
      content: `${lines.join("\n")}\n`,
    };
  }
  return null;
}

/**
 * Pure, deterministic kit script generator.
 * Imports zero React/Next/fs/network code.
 */
export function generateKit(input: GenerateKitInput): GenerateKitResult {
  const { platform, manager, mode, catalog } = input;
  const generatedAt = input.generatedAt ?? todayIsoDate();

  const expectedPlatform = MANAGER_PLATFORM[manager];
  if (expectedPlatform !== platform) {
    throw new Error(
      `Manager "${manager}" does not match platform "${platform}" (expected "${expectedPlatform}")`,
    );
  }

  const warnings: string[] = [];
  const excluded: ExcludedEntry[] = [];
  const manual: ManualChecklistEntry[] = [];
  const included: ResolvedItem[] = [];

  if (input.appIds.length === 0) {
    return {
      platform,
      manager,
      mode,
      isEmpty: true,
      emptyReason: "no-selection",
      command: "",
      script: null,
      manifest: null,
      manual: [],
      excluded: [],
      warnings: [],
      summary: {
        requested: 0,
        unique: 0,
        included: 0,
        excluded: 0,
        manual: 0,
      },
    };
  }

  const seen = new Set<string>();
  const duplicates: string[] = [];
  for (const id of input.appIds) {
    if (seen.has(id)) {
      duplicates.push(id);
    } else {
      seen.add(id);
    }
  }
  if (duplicates.length > 0) {
    const sortedDupes = [...new Set(duplicates)].sort();
    warnings.push(`Duplicate app IDs removed: ${sortedDupes.join(", ")}`);
  }

  const byId = new Map<string, CatalogApp>(catalog.map((a) => [a.id, a]));
  const uniqueIds = [...seen].sort();

  for (const id of uniqueIds) {
    const app = byId.get(id);
    if (!app) {
      excluded.push({
        id,
        reason: "not-found",
        detail: "App ID not found in catalog",
      });
      continue;
    }

    if (app.manual) {
      manual.push({
        id: app.id,
        url: app.manual.url,
        reason: app.manual.reason,
        type: app.manual.type,
      });
    }

    if (
      app.status === "sunset" &&
      app.statusUntil &&
      app.statusUntil < generatedAt
    ) {
      excluded.push({
        id: app.id,
        reason: "sunset-past-cutoff",
        detail: `Sunset cutoff passed (${app.statusUntil})`,
      });
      continue;
    }

    if (app.tier !== "A") {
      excluded.push({
        id: app.id,
        reason: "tier-not-a",
        detail: `Tier ${app.tier} app cannot enter generated scripts`,
      });
      continue;
    }

    if (!app.platforms.includes(platform)) {
      excluded.push({
        id: app.id,
        reason: "wrong-platform",
        detail: `Not available on ${platform}`,
      });
      continue;
    }

    const opt = selectInstallOption(app, platform, manager);
    if (!opt) {
      excluded.push({
        id: app.id,
        reason: "no-manager-option",
        detail: `No ${manager} package entry`,
      });
      continue;
    }

    if (!opt.verified_at || opt.unverified === true) {
      excluded.push({
        id: app.id,
        reason: "unverified",
        detail: `Package ${opt.package_id} is unverified`,
      });
      continue;
    }

    const safePkgId = assertSafePackageId(opt.package_id, "package_id");
    const safeBucket = opt.bucket
      ? assertSafePackageId(opt.bucket, "bucket")
      : undefined;

    included.push({
      appId: app.id,
      option: opt,
      packageId: safePkgId,
      bucket: safeBucket,
    });
  }

  if (included.length === 0) {
    return {
      platform,
      manager,
      mode,
      isEmpty: true,
      emptyReason: "all-excluded",
      command: "",
      script: null,
      manifest: null,
      manual,
      excluded,
      warnings,
      summary: {
        requested: input.appIds.length,
        unique: uniqueIds.length,
        included: 0,
        excluded: excluded.length,
        manual: manual.length,
      },
    };
  }

  const bootstrap = BOOTSTRAP_NOTICE[manager];
  if (bootstrap) {
    warnings.push(bootstrap);
  }
  if (mode === "uninstall") {
    warnings.push(
      "Destructive mode: uninstall removes the selected packages from your machine.",
    );
  }
  if (
    manager === "brew" &&
    included.some(
      (i) => i.appId === "cursor" && i.packageId === "grok-build-app",
    )
  ) {
    warnings.push(
      "cursor uses Homebrew cask token grok-build-app (upstream old_tokens rename from cursor).",
    );
  }

  const command = buildOneLineCommand(manager, mode, included);
  const isWindows = platform === "windows";
  const script = {
    filename: `setupkit-${manager}-${mode}.${isWindows ? "ps1" : "sh"}`,
    content: isWindows
      ? buildPowerShellScript(manager, mode, included, generatedAt, bootstrap)
      : buildShellScript(manager, mode, included, generatedAt, bootstrap),
  };
  const manifest = buildManifest(manager, mode, included, generatedAt);

  return {
    platform,
    manager,
    mode,
    isEmpty: false,
    command,
    script,
    manifest,
    manual,
    excluded,
    warnings,
    summary: {
      requested: input.appIds.length,
      unique: uniqueIds.length,
      included: included.length,
      excluded: excluded.length,
      manual: manual.length,
    },
  };
}
