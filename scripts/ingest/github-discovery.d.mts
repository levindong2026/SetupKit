export function isAllowedGitHubUrl(url: string): boolean;
export function isChecksumAssetName(name: string): boolean;
export function classifyReleaseAsset(name: string): {
  platform: "windows" | "macos" | "linux";
  arch?: "x64" | "arm64" | "universal";
  format:
    | "exe"
    | "msi"
    | "dmg"
    | "pkg"
    | "AppImage"
    | "deb"
    | "rpm"
    | "tar.gz"
    | "zip";
} | null;
export function repoToId(repo: string): string;
export function runIngest(): Promise<void>;
