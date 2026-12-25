import type { Platform } from "@setupkit/catalog-schema";
import type { GeneratorManager } from "@/lib/generate";

export interface GuideStep {
  title: string;
  body: string;
  /** Optional real kit command preview generated via generateKit(). */
  exampleKit?: {
    appIds: readonly string[];
    platform: Platform;
    manager: GeneratorManager;
    label: string;
  };
  link?: {
    href: string;
    label: string;
  };
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideEntry {
  slug: string;
  title: string;
  summary: string;
  audience: string;
  readMinutes: number;
  steps: readonly GuideStep[];
  faqs: readonly GuideFaq[];
  relatedLinks: readonly { href: string; label: string }[];
}

export const GUIDES: readonly GuideEntry[] = [
  {
    slug: "getting-started",
    title: "Getting started with SetupKit",
    summary:
      "Pick your OS, add verified apps to a kit, and copy one transparent command in under a minute.",
    audience: "First-time visitors",
    readMinutes: 2,
    steps: [
      {
        title: "Choose your operating system",
        body: "SetupKit supports Windows (winget, Scoop, Chocolatey), macOS (Homebrew cask + formula), and Linux (apt, dnf, pacman, Flatpak). Every catalog count updates automatically for your platform.",
        link: { href: "/apps", label: "Browse verified catalog" },
      },
      {
        title: "Add apps or start from a preset",
        body: "Click + Add on any verified app card, or load a curated preset like Minimal or Developer directly into your kit.",
        link: { href: "/kit?preset=minimal", label: "Load Minimal preset" },
      },
      {
        title: "Review and copy one command",
        body: "Open My Kit to switch between one-line command, full script (.ps1/.sh with per-app error tracking), native manifests, or manual checklists. Review every line before running it.",
        exampleKit: {
          appIds: ["vscode", "git", "firefox"],
          platform: "windows",
          manager: "winget",
          label: "Example: VS Code + Git + Firefox (winget)",
        },
      },
    ],
    faqs: [
      {
        question: "Do I need an account to use SetupKit?",
        answer:
          "No. Building a kit, copying commands, downloading scripts, and sharing URLs all work anonymously with no sign-up.",
      },
      {
        question: "Does SetupKit run anything on my computer automatically?",
        answer:
          "No. SetupKit only generates transparent commands and scripts for you to inspect and run yourself.",
      },
    ],
    relatedLinks: [
      { href: "/kit", label: "Open My Kit" },
      { href: "/trust", label: "How trust tiers work" },
    ],
  },
  {
    slug: "new-windows-pc",
    title: "Set up a new Windows PC",
    summary:
      "Install core apps cleanly on a fresh Windows 10/11 machine using winget, Scoop, or Chocolatey.",
    audience: "Windows users",
    readMinutes: 3,
    steps: [
      {
        title: "Confirm winget is available",
        body: "Windows 11 includes App Installer (winget). On older builds, install it from the Microsoft Store first. SetupKit never runs remote curl/irm installers.",
      },
      {
        title: "Pick your verified apps",
        body: "Browse Windows-compatible apps and add editors, browsers, terminals, and utilities to your kit. Or load the Minimal or Developer preset.",
        exampleKit: {
          appIds: ["firefox", "git", "vscode", "7zip"],
          platform: "windows",
          manager: "winget",
          label: "Starter Windows command (winget)",
        },
      },
      {
        title: "Save your shareable kit link or winget JSON",
        body: "Copy the shareable /kit URL for future reinstalls, or download the native winget-import.json manifest directly from the Manifest tab.",
        link: {
          href: "/kit?apps=firefox,git,vscode,7zip&os=windows&manager=winget",
          label: "Open starter Windows kit",
        },
      },
    ],
    faqs: [
      {
        question: "Should I use winget, Scoop, or Chocolatey?",
        answer:
          "winget is built into Windows and works well for standard GUI installers. Scoop excels at portable CLI tools in your user folder without admin prompts. Chocolatey fits teams already using it.",
      },
    ],
    relatedLinks: [
      {
        href: "/guides/windows-package-managers",
        label: "winget vs Scoop vs Chocolatey",
      },
      { href: "/apps?platform=windows", label: "Browse Windows apps" },
    ],
  },
  {
    slug: "new-mac-setup",
    title: "Set up a new Mac",
    summary:
      "Go from fresh macOS to a ready workstation using verified Homebrew casks and formulae.",
    audience: "macOS users",
    readMinutes: 3,
    steps: [
      {
        title: "Install Homebrew from brew.sh",
        body: "Follow the official instructions at brew.sh once on a fresh Mac. SetupKit does not embed remote curl | bash bootstrap commands.",
      },
      {
        title: "Build a combined cask + formula kit",
        body: "Select macOS and Homebrew in My Kit. SetupKit automatically splits CLI formulae and GUI casks cleanly in both the one-liner and the exported Brewfile.",
        exampleKit: {
          appIds: ["git", "firefox", "vscode"],
          platform: "macos",
          manager: "brew",
          label: "Starter macOS command (Homebrew)",
        },
      },
      {
        title: "Download your Brewfile",
        body: "Switch to the Manifest tab in My Kit to download a Brewfile you can store in dotfiles and rerun with brew bundle.",
        link: {
          href: "/kit?apps=git,firefox,vscode&os=macos&manager=brew",
          label: "Open starter macOS kit",
        },
      },
    ],
    faqs: [
      {
        question: "What is the difference between a Homebrew cask and formula?",
        answer:
          "Formulae install command-line tools and libraries (like git). Casks install pre-built macOS desktop apps (like Firefox or Visual Studio Code).",
      },
    ],
    relatedLinks: [
      { href: "/guides/brew-cask-vs-formula", label: "brew cask vs formula" },
      { href: "/apps?platform=macos", label: "Browse macOS apps" },
    ],
  },
  {
    slug: "new-linux-setup",
    title: "Set up a new Linux machine",
    summary:
      "Generate clean install commands for Ubuntu/Debian (apt), Fedora (dnf), Arch (pacman), or Flatpak.",
    audience: "Linux users",
    readMinutes: 3,
    steps: [
      {
        title: "Pick your distro package manager or Flatpak",
        body: "Use apt, dnf, or pacman for native distro packages, or Flatpak (Flathub) for sandboxed cross-distro desktop apps.",
        link: { href: "/apps?platform=linux", label: "Browse Linux apps" },
      },
      {
        title: "Generate a Flatpak or apt starter command",
        body: "When Flatpak is selected, SetupKit includes flathub remote-add only as an explicit step and logs any per-app failure without aborting the whole script.",
        exampleKit: {
          appIds: ["firefox", "vscode", "vlc"],
          platform: "linux",
          manager: "flatpak",
          label: "Starter Linux command (Flatpak)",
        },
      },
      {
        title: "Download the shell script for repeatable setups",
        body: "The generated .sh script tracks succeeded and failed installs and exits non-zero if any package fails.",
        link: {
          href: "/kit?apps=firefox,vscode,vlc&os=linux&manager=flatpak",
          label: "Open starter Linux kit",
        },
      },
    ],
    faqs: [
      {
        question: "Why are AUR helpers not auto-included?",
        answer:
          "SetupKit only emits commands for verified official registries. Unreviewed AUR packages and arbitrary PPAs are intentionally excluded.",
      },
    ],
    relatedLinks: [
      { href: "/guides/verification-tiers", label: "How verification works" },
      { href: "/apps?platform=linux", label: "Browse Linux apps" },
    ],
  },
  {
    slug: "clone-my-pc",
    title: "Clone your current setup",
    summary:
      "Export your installed apps from Brewfile, winget JSON, Scoop, Chocolatey, or Flatpak and import them locally into My Kit.",
    audience: "Upgrading or migrating machines",
    readMinutes: 2,
    steps: [
      {
        title: "Export your package list locally",
        body: "On macOS run `brew bundle dump --file=Brewfile`. On Windows run `winget export -o winget.json`. On Linux run `flatpak list --app --columns=application`.",
      },
      {
        title: "Open Import list in My Kit",
        body: "Paste or upload the file in the Import list dialog. Parsing runs 100% client-side in your browser — nothing is uploaded to any server.",
        link: { href: "/kit", label: "Open My Kit importer" },
      },
      {
        title: "Review matched and unmatched entries",
        body: "SetupKit matches exact catalog package IDs and lists anything unmatched transparently so you never lose track of custom tools.",
      },
    ],
    faqs: [
      {
        question: "Is my uploaded Brewfile or winget JSON sent to a server?",
        answer:
          "No. The importer parses text strictly in your browser memory and merges matched catalog IDs into local state.",
      },
    ],
    relatedLinks: [
      { href: "/kit", label: "Open My Kit" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
  {
    slug: "windows-package-managers",
    title: "winget vs Scoop vs Chocolatey",
    summary:
      "Choose the right Windows package manager for GUI apps, portable dev tools, or team scripts.",
    audience: "Windows developers",
    readMinutes: 3,
    steps: [
      {
        title: "winget (Microsoft official)",
        body: "Best default for desktop GUI apps on Windows 10/11. Ships with App Installer and supports native JSON import/export manifests.",
        exampleKit: {
          appIds: ["vscode", "git"],
          platform: "windows",
          manager: "winget",
          label: "winget example",
        },
      },
      {
        title: "Scoop (user-space portable tools)",
        body: "Installs CLI and portable tools cleanly into your home folder without UAC admin prompts. Ideal for developers keeping a minimal system drive.",
        exampleKit: {
          appIds: ["vscode", "git"],
          platform: "windows",
          manager: "scoop",
          label: "Scoop example",
        },
      },
      {
        title: "Chocolatey (classic Windows automation)",
        body: "Long-running community package repository with strong enterprise adoption. Typically run from an elevated PowerShell prompt.",
        exampleKit: {
          appIds: ["vscode", "git"],
          platform: "windows",
          manager: "choco",
          label: "Chocolatey example",
        },
      },
    ],
    faqs: [
      {
        question: "Can I mix Scoop and winget in one kit?",
        answer:
          "You can generate one command per manager from the exact same saved /kit URL simply by switching the manager dropdown.",
      },
    ],
    relatedLinks: [
      { href: "/guides/new-windows-pc", label: "New Windows PC guide" },
      { href: "/apps?platform=windows", label: "Windows catalog" },
    ],
  },
  {
    slug: "brew-cask-vs-formula",
    title: "Homebrew cask vs formula",
    summary:
      "Understand when Homebrew installs a formula versus a cask — and how SetupKit handles both together.",
    audience: "macOS developers",
    readMinutes: 2,
    steps: [
      {
        title: "Formulae install CLI tools",
        body: "Formulae build or unpack command-line binaries such as git, ripgrep, or node into Homebrew's prefix.",
      },
      {
        title: "Casks install macOS GUI apps",
        body: "Casks download official .dmg/.zip/.pkg installers and place apps directly into /Applications.",
      },
      {
        title: "SetupKit combines both cleanly",
        body: "Select Homebrew in My Kit and SetupKit automatically emits separate formula and --cask commands plus a matching Brewfile.",
        exampleKit: {
          appIds: ["git", "firefox", "vscode"],
          platform: "macos",
          manager: "brew",
          label: "Combined formula + cask command",
        },
      },
    ],
    faqs: [
      {
        question: "What if a Homebrew token is renamed upstream?",
        answer:
          "SetupKit tracks upstream renames during catalog verification and displays an explicit warning in both the app page and kit generator.",
      },
    ],
    relatedLinks: [
      { href: "/guides/new-mac-setup", label: "New Mac setup guide" },
      { href: "/apps?platform=macos", label: "macOS catalog" },
    ],
  },
  {
    slug: "verification-tiers",
    title: "How SetupKit verification works",
    summary:
      "Why Tiers A, B, and C never mix silently — and how verified IDs protect generated scripts.",
    audience: "Security-conscious users",
    readMinutes: 3,
    steps: [
      {
        title: "Tier A — Verified install (allowed in scripts)",
        body: "Every Tier A package ID is checked upstream against official registries (winget-pkgs, Homebrew API, Scoop buckets, Chocolatey, Flathub, Debian/Ubuntu, Fedora, Arch) and stamped with verified_at.",
        link: { href: "/apps?tier=A", label: "Browse Tier A apps" },
      },
      {
        title: "Tier B — Official direct (manual checklist)",
        body: "Apps without a verified package-manager entry appear in a separate manual checklist with the official developer URL and reason. Never faked as a command.",
        link: { href: "/apps?tier=B", label: "Browse Tier B apps" },
      },
      {
        title: "Tier C — GitHub discovery (never in scripts)",
        body: "Open-source apps discovered from GitHub Releases carry direct github.com download links and checksums when published, and are strictly excluded from generated commands until verified.",
        link: { href: "/discover", label: "Browse Tier C discovery" },
      },
    ],
    faqs: [
      {
        question: "Can user input ever enter a generated shell command?",
        answer:
          "No. Only allow-listed catalog package IDs validated against PACKAGE_ID_REGEX can enter generated commands or scripts.",
      },
    ],
    relatedLinks: [
      { href: "/trust", label: "Full trust & safety page" },
      { href: "/submit", label: "Submit checker" },
    ],
  },
];

export function getGuideBySlug(slug: string): GuideEntry | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
