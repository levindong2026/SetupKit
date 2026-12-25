# SetupKit — Complete Remake Blueprint

**Date:** 25 December 2026  
**Status:** Blueprint for Priyanshu's approval. No remake code started.  
**Current site:** https://setupkit-flax.vercel.app/  
**Recommendation:** Keep the name **SetupKit**. Change the positioning, catalog, design and architecture.

> **SetupKit — Every app. Official source. One setup.**  
> Discover any official or open-source app, add it to your kit, and get one transparent command/script for Windows, macOS or Linux. No account needed.

---

## 0. Final verdict

Do **not** clone GetFoss, Ninite, Winstall or SetupForge. Each solves only one part:

- **GetFoss / Komi / AlternativeTo** help discover apps, but do not build a complete cross-platform setup kit.
- **Ninite / SetupForge** install many Windows apps, but are Windows-only and give an installer instead of a transparent, editable command.
- **Winstall** generates a winget script, but only for Windows and only from winget.
- **SPOTech Workstation Builder** is the closest cross-platform script idea, but its catalog is only about 300 programs and it has no GitHub/FOSS discovery layer, rich app pages, alternatives or shareable public kits.
- **UniGetUI / Patch My PC** are strong after installation, but the user must first install a desktop manager; they are not a no-sign-up web discovery + kit product.
- **Flathub / F-Droid / Setapp** have excellent trust and store design, but each is locked to one platform/ecosystem.
- **winget / Homebrew / Scoop / Chocolatey / Flatpak** are the correct installation engines, but normal users should not have to memorise package IDs or write manifests by hand.

### The gap SetupKit should own

**One product that does all five together:**

1. **Discover** official, proprietary, FOSS and GitHub apps in one catalog.
2. **Judge trust** with plain badges: verified install, official direct download, GitHub release, manual, stale, no licence, etc.
3. **Build a kit** for a whole machine, not only download one app.
4. **Generate one transparent command/script** using the user's own package manager, plus a separate manual checklist for apps that cannot be automated safely.
5. **Share/reuse the kit** by link, file or public page — without forcing sign-up.

That is the differentiator. Catalog size alone is not defensible; public data can be copied. The defensible parts are **entity matching across sources, verified install recipes, trust labels, kit UX, presets, SEO app pages and shareable setups**.

---

## 1. Competitor audit — best, limitation, what to take

Checked 25 Dec 2026 from official sites/repos where available and current reviews/comparisons where the product is closed. Counts and prices change; recheck before quoting them publicly.

### A. Direct kit / bulk-install competitors

| Product | Best parts | Limitations | SetupKit decision |
|---|---|---|---|
| **Current SetupKit** | Cross-platform idea is right: pick apps, one command; macOS Homebrew, Windows winget/Scoop/Chocolatey, Linux apt/dnf/pacman/Flatpak; free, no account; curated YAML + CI-verified IDs; manual checklist instead of fake automation. | Only 176 apps at 3 Dec audit (Mac 158, Windows 160, Linux 86); Linux thin; broken “Request an app” link; inconsistent counts; badge/mode/export bugs; thin app pages; no GitHub/FOSS discovery, favourites, named kits, sorting, ratings, category deep-links or share loop. | **Keep the core, remake everything around it.** Fix trust bugs in the new architecture, do not carry them over. |
| **SPOTech Workstation Builder** | Closest cross-platform script model: nearly 300 programs, Windows/macOS/Linux, produces winget PowerShell, Brewfile, apt/Flatpak shell script; identifiers checked against official repos; everything in browser, nothing sent; selection remembered on the page. | Small catalog; no Scoop/Chocolatey/dnf/pacman choice; no GitHub repo discovery; no rich app pages, screenshots, alternatives, comparisons, public kits, developer pages or submit flow; Linux mainly Debian/Ubuntu + Flatpak. | **Take:** browser-only generation, checked IDs, simple tick → script flow. **Beat it** with catalog depth, discovery, app pages, shareable kits and more managers. |
| **Winstall** | Best Windows script UX reference: searches winget repository, tick apps, copy command or download `.bat`/`.ps1`; Discover/Apps/Essentials/Packs; trending/categories; data refreshed frequently; packs can be reused/shared; installers come from winget manifests, not Winstall hosting. | Windows + winget only; app absent from winget is invisible; no Scoop/Chocolatey fallback; does not read current PC, uninstall, or manage updates; no FOSS/GitHub discovery; script still needs user review; login needed for saved packs. | **Take:** search-first picking, Essentials/Packs, copy vs download script, frequent catalog refresh. **Adapt** to all OS + multiple managers. |
| **SetupForge** | Huge Windows catalog claim (67,000+ on site; project page says 71,000+ WinGet + Microsoft Store); one custom EXE installs up to 200 apps unattended; shareable selection URL; only catalog IDs accepted server-side; catalog updates about every 72 hours; live progress/console in installer. | Windows only; generated EXE is **not code-signed yet**, so SmartScreen can warn; EXE is less transparent/editable than a script; no macOS/Linux; no discovery quality layer like alternatives, licence, screenshots, FOSS badges; huge catalog can mean duplicates/low-quality packages. | **Take:** shareable URL state, ID allow-list validation, progress idea, catalog freshness. **Skip for v1:** server-compiled EXE. Transparent script first; signed helper only much later if users demand it. |
| **Ninite** | Gold standard for simplicity/trust: tick popular Windows apps, download one small custom installer, silent install from publisher sources, no toolbars/bundled offers, skips up-to-date apps, rerun to update. Free for home use; Pro adds dashboard, scheduling, reports, remote install/update/uninstall, `/silent` and `/select`. | Windows only; fixed catalog of roughly 170 apps; no custom/arbitrary apps; no install directory/options; free use is home-only; Pro is per-machine subscription; no transparent command/kit file for free users; publishers can decline inclusion. | **Take:** zero-friction tick UX, “no junkware” promise, rerun-to-update idea, official-source rule. **Beat it** with cross-platform, bigger catalog, editable script and GitHub discovery. |

### B. Desktop managers and updaters

| Product | Best parts | Limitations | SetupKit decision |
|---|---|---|---|
| **UniGetUI** | One GUI over WinGet, Scoop, Chocolatey, pip, npm, .NET Tool, PowerShell Gallery and more; bulk install/update/uninstall; metadata before install (publisher, URL, size); skip/ignore versions; saved per-package options; export/import bundles; local backup or secret GitHub Gist sync; scheduled maintenance; operation logs. | User must install a desktop app first; Windows-first experience; coverage only as good as underlying managers; conventional/self-updating apps may be invisible; no public web discovery, SEO app pages or shareable kit pages; too much manager complexity for a first-time user. | **Take:** bundle export/import, per-app options, skip-version, logs, metadata-before-install. **Adapt** into web kit + generated script; do not build a desktop manager in v1. |
| **Patch My PC Home Updater** | 500+ Windows apps; portable, silent install/update, scheduler, per-app skip/disable auto-update, close apps before update, suppress restarts, baseline for new PCs, bulk uninstall, startup manager; publisher says updates are tested and VirusTotal-checked. | Windows only; supported catalog only; free home/non-commercial use; portable detection mainly for apps it downloaded; no cross-platform command kit or discovery store. | **Take:** baseline/preset, scheduler concept, skip list, pre-update checks. **Skip:** startup manager/bulk uninstaller in v1 — scope creep. |
| **RuckZuck** | Standalone GUI + CLI, 600+ maintained Windows packages, bigger curated list than Ninite; installs together and updates even software it did not originally install. | Windows only; smaller community/profile; public API limits reported; not a web discovery/kit product. | **Take:** curated-but-bigger catalog lesson. Ideas only. |
| **Chris Titus WinUtil** | One PowerShell line launches a GUI combining app installs, tweaks, debloat, fixes and update settings; very popular fresh-Windows workflow. | Broad system-tweaking tool, not a dedicated catalog/kit; tweaks/debloat can break things if copied blindly; Windows only; trust depends on running remote code. | **Take:** fresh-install checklist mindset. **Skip:** debloat/tweaks/registry changes. SetupKit installs apps; it must not mutate the OS beyond package-manager installs. |
| **HubGet / CTRL+Z-type tools** | Multi-source Windows catalogs, installed-app overview, update-all, bundles, fallback source when winget fails, clean-install restore planning. | Desktop install required; Windows only; newer/less proven; some builds unsigned. | **Take:** fallback-source idea and “restore my PC” import flow. Ideas only until licence/quality verified. |

### C. Discovery stores and directories

| Product | Best parts | Limitations | SetupKit decision |
|---|---|---|---|
| **GetFoss** | Play Store-style FOSS catalog for Android/iOS/Windows/macOS/Linux/web; downloads link straight to developer's GitHub release; hosts no files; no account; real icons/screenshots from repo/README; one direct download per platform skipping checksums/source/debug builds; all-releases popup with Markdown notes; copyable README install commands; search Apps/Repositories/Developers beyond catalog with badges; developer pages; strong SEO/JSON-LD/sitemap/`llms.txt`; daily GitHub Action ingest to `catalog.json`; submit checker shows missing licence/release/stars/icon; admin feature/hide/block/submissions/analytics. MIT code. | FOSS + GitHub only — no Chrome/Zoom/paid/official non-GitHub apps; per-app command only, **no multi-app kit, no cross-manager script, no update/uninstall kit**; automatic listing needs licence + release + star bar (300 mobile / 500 desktop / 1,500 self-hosted), so good small apps are hidden from catalog; daily data can lag; README commands are copied text, not verified package IDs; quality/safety of listed apps is still user's problem. | **Take/adapt with MIT attribution:** ingest pattern, icon/screenshot finding, release-asset picker, submit checker, SEO structure. **Beat it** by adding official non-FOSS apps + verified kit commands. Never copy name/branding. |
| **Komi Store (ex-GitHub Store)** | Installs/updates from GitHub/Codeberg/Forgejo/Gitea releases; smart discovery feeds (Trending/Hot/Popular/topics); only repos with installable assets; release picker incl. older versions; variant pinning (arm64/universal) so updates keep same file type; signing-key change blocks update; APK inspect (fingerprint, SDK, permissions); link already-installed apps to source for update notices; import Obtainium list; desktop builds for Windows/macOS/Linux. | Needs installing a client first; FOSS/release-host centred; no official proprietary catalog; no cross-platform command kit; macOS build not notarized yet per README; GitHub rate limits without sign-in; does not test/approve listed apps. | **Take:** variant pinning, signing/hash change warning, “only installable assets” filter, link-existing-app idea, inspect-before-install. Ideas; check Apache-2.0 file before any code reuse. |
| **Obtainium** | Direct-from-developer Android updates from GitHub/GitLab/Codeberg/F-Droid and many sources; per-app filters for channel/architecture/file pattern; community config catalog with official-source rule; export/import + deep links; no account/server; signing-certificate checks. | Android only; not a store/discovery product — user must know/add sources; scraping sources can break; no store review, user inherits trust; GPL-3.0. | **Take:** official-source-only config rule, per-app channel/arch filters, deep-link import. **Skip code** (GPL) unless Priyanshu accepts GPL for that part. |
| **F-Droid** | Strongest trust model: FLOSS-only inclusion policy, builds from public source, reproducible-build verification, anti-features labelled (tracking, ads, non-free dependencies), no proprietary trackers in main repo. | Android only; strict policy means many apps excluded/delayed; slower updates; signing-key differences can block in-place updates from other sources. | **Take:** anti-feature labels in plain language — “contains tracking”, “non-free dependency”, “not reproducible”. Do not copy its strict gate for the whole catalog; label instead of hide. |
| **Flathub / Bazaar** | Best Linux store design: verified developer badge, permission transparency, staff curation/quality guidelines (icon, screenshots, naming), trending/popular/new/updated/verified shelves, developer portal, public download stats, native store integration and automatic updates via Flatpak. | Linux + Flatpak only; sandbox permissions can confuse/break workflows; some Flatpaks are unofficial; no Windows/macOS kit. | **Take:** verified badge meaning, permission/quality checklist, shelves, screenshot standards. Use Flathub as a data source for Linux. |
| **AlternativeTo** | Huge crowdsourced alternatives graph: 166,000+ apps and millions of opinions reported Dec 2026; platform + licence filters; likes/reviews/comments/user lists; discontinued-app replacements; links to official sites, hosts nothing. | No install command/kit; no side-by-side feature comparison tables; new apps gain visibility slowly; moderation queue can take months; ads/priority review; ranking algorithm not transparent. | **Take:** “Alternatives to X” pages, licence/platform filters, discontinued → replacement. **Beat it** by making every alternative one click from “Add to kit”. |
| **Setapp** | Curated premium Mac/iOS catalog (300+ apps), one subscription, automatic updates, no ads/in-app purchases in membership apps, marketplace for individual apps. | Mac/iOS only; subscription lock-in — stop paying, apps stop opening; only curated catalog; price rises reported; no command/kit/export. | **Take:** curation quality and “editor's picks” presentation. **Skip:** subscription lock-in model. |
| **MacUpdate** | Deep Mac archive since 1997, 32,000+ apps/12,000 developers claimed, reviews, version/size/requirements, older versions, update notifier. | Mac only; archive can contain stale apps — user must check last update; download-and-install-yourself; no kit/command. | **Take:** version history + “last updated” prominence, older-version access. Add stale warnings MacUpdate-style archives lack. |

### D. Package managers, declarative setup and data sources

| Product/source | Best parts | Limitations | SetupKit decision |
|---|---|---|---|
| **winget + `winget configure`** | Built into Windows 10/11; official IDs; export/import JSON batch install; `configure` YAML can declare packages + system settings for reproducible setup; accept-agreements flags; serial install with clear failures. | CLI only, verbose; UAC prompts break unattended flow; upgrade reliability varies; only packages in configured sources; configuration files must be reviewed before running. | **Primary Windows engine.** Generate exact-ID commands + winget JSON + optional `.dsc.winget`. Never generate system-setting DSC in v1. |
| **Homebrew + Brewfile** | macOS standard, also Linux; formulae + casks + taps + Mac App Store (`mas`) + VS Code extensions in one declarative Brewfile; `brew bundle check/dump/cleanup`; idempotent reruns. | Must install Homebrew first; rolling versions, no lockfile/arbitrary old versions; cask availability changes with macOS security rules; cleanup can delete unlisted packages if misused. | **Primary macOS engine.** Generate Brewfile + one command. Warn before any cleanup/uninstall generation. |
| **Scoop** | Portable user-profile installs, no admin/UAC, shims, clean removal, buckets; great for CLI/dev tools. | Smaller GUI catalog; bucket quality varies; user must install Scoop + add buckets; not for every mainstream app. | **Windows option** for dev/portable preference. Show bucket source per app. |
| **Chocolatey** | Largest Windows community catalog (10,000+ claimed), `packages.config` reproducible installs, enterprise features. | Admin shell setup; package names/quality vary; paid tiers for business features; heavier than winget for normal users. | **Windows fallback/option**, not default. Label community package + maintainer. |
| **apt / dnf / pacman / Flatpak** | Native distro trust, signed repos, dependency handling; Flatpak gives cross-distro desktop apps + sandbox + verified Flathub apps. | Package names differ per distro (e.g. `ninja` vs `ninja-build`); versions lag; adding PPAs/third-party repos is a security risk; Snap/Flatpak/AppImage trade-offs confuse users. | **Linux engine with distro selector.** Prefer Flatpak for GUI apps when verified, native repo for system/dev tools. Never auto-add PPAs/repos in v1. |
| **Repology** | Tracks/compares package versions across 120+ repositories (Linux, Homebrew, Chocolatey, Scoop, winget, F-Droid, language ecosystems); detects outdated/broken packages; rules merge/split same-name projects. | Maintainer-focused UI; data latency; volunteer-run uptime; no consumer install/kit flow. | **Take as data source** for cross-distro name mapping + freshness. Respect CC-BY-SA data licence/attribution. |
| **ecosyste.ms** | Open APIs for packages, repos, dependencies, maintainers; GetFoss uses it to avoid burning GitHub quota. | API-only, distributed services, data can lag GitHub; not a consumer product. | **Take as ingest source** for GitHub metadata, with GitHub as source of truth for releases. |
| **chezmoi / mise / devcontainer / Nix** | Declarative dotfiles, runtime version pinning, reproducible dev environments; “setup as code” best practice. | Steep learning curve; overkill/risky for normal app setup; Nix/Home Manager can take over the whole system. | **Later phase:** optional “Developer layer” exports (mise/chezmoi links), never required for basic kit. |

### E. Growth/formula reference

| Reference | Best parts | Limitations | SetupKit decision |
|---|---|---|---|
| **Jellykit formula** | Instant value in seconds, huge breadth, no sign-up, no upload, free, shareable result, category hubs, search-first. | Breadth without trust becomes a junk directory; clone sites already confuse the name. | **Take the formula, not the name/design:** 5-second value, no sign-up, breadth with trust labels, shareable kit. |

---

## 2. Feature comparison — where SetupKit wins

Legend: **● strong · ◐ partial · ○ missing/weak**

| Capability | GetFoss | Ninite | Winstall | SetupForge | SPOTech | UniGetUI | AlternativeTo | Flathub | **SetupKit target** |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Windows + macOS + Linux | ● | ○ | ○ | ○ | ● | ◐ | ● | ○ | **●** |
| Official proprietary apps | ○ | ● | ◐ | ● | ● | ● | ● | ◐ | **●** |
| FOSS/GitHub discovery | ● | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | **●** |
| Multi-app kit | ○ | ● | ● | ● | ● | ● | ○ | ○ | **●** |
| Transparent editable command/script | ◐ per app | ○ | ● | ○ EXE | ● | ◐ | ○ | ◐ | **●** |
| Multiple package managers + fallback | ○ | ○ | ○ | ○ | ◐ | ● | ○ | ○ | **●** |
| Update / uninstall / check modes | ○ | ◐ Pro/rerun | ○ | ○ | ◐ | ● | ○ | ● | **●** |
| Manual checklist for non-automatable apps | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | **●** |
| Alternatives/comparisons | ○ | ○ | ○ | ○ | ○ | ○ | ● | ○ | **●** |
| Trust badges (verified/official/stale/licence) | ◐ | ◐ | ○ | ◐ | ◐ | ◐ | ○ | ● | **●** |
| Shareable kit link/page, no account | ○ | ○ | ◐ packs | ● URL | ○ | ◐ export | ◐ lists | ○ | **●** |
| Rich app pages (icon, screenshots, release notes) | ● | ○ | ◐ | ○ | ○ | ◐ | ◐ | ● | **●** |
| Submit-app checker for developers | ● | ○ | ○ | ○ | ○ | ○ | ◐ slow | ● portal | **●** |
| No install needed to start | ● | ● | ● | ● | ● | ○ | ● | ◐ | **●** |

**Rule:** SetupKit does not need to beat UniGetUI at desktop management or F-Droid at reproducible builds. It must beat everyone at **discover → trust → kit → command → share** in the browser.

---

## 3. Best practices distilled — 20 non-negotiable rules

1. **Official source or label it.** Every download/command shows where it comes from. No re-hosted installers, no download portals, no bundled offers.
2. **Verified IDs only in scripts.** Raw repo names, README text or user search text never enter a shell command. Only allow-listed package IDs from the catalog do.
3. **Never mix trust levels silently.** Verified install, official direct, GitHub release and manual apps look different and are grouped separately in the kit output.
4. **Transparent over magic.** Show the exact command/script before copy/download. No opaque EXE in v1, no `curl | bash` as the default path.
5. **One app, one canonical page.** The same app from winget + Homebrew + Flathub + GitHub is one SetupKit app with multiple install options — not four duplicate cards.
6. **Counts from one function.** Every number on the site is derived from the catalog at build time. If a count cannot be derived, do not show it.
7. **Freshness is visible.** Last release, catalog check date, stale/archived warnings on every app page.
8. **Label, don't hide.** No licence, low stars, tracking, non-free dependency, unofficial package — badge it in plain language instead of pretending the app does not exist.
9. **No account to get value.** Kit building, script generation and share links work anonymously. Account only for sync/public profile later.
10. **Idempotent kits.** Running the same kit again installs missing apps, skips present ones where the manager supports it, and reports failures without stopping everything.
11. **Failure is per-app.** One broken package must not kill the whole setup. Script continues, then prints a summary: installed / skipped / failed / manual.
12. **Manual is honest.** Apps with no safe automation go to a manual checklist with official link + reason. Never fake a command.
13. **Fallback with consent.** If winget fails, offer Scoop/Chocolatey/official download as a labelled alternative — do not silently switch source.
14. **Pin the variant.** Architecture (x64/ARM64), channel (stable/beta) and file type stay consistent between install and update, Komi-style.
15. **Quality gate for SEO.** No thin auto-generated pages. An app/comparison/best-of page is indexed only if it has real icon, description, install options and freshness data.
16. **Sponsors never buy rank.** Sponsored placement, if ever added, is labelled and excluded from “best” ordering.
17. **Privacy by default.** Kit stays in browser/URL until user shares it. Cookieless analytics. No download tracking of individuals.
18. **Accessibility is a feature.** Keyboard-first picking, visible focus, WCAG AA contrast, reduced-motion support, screen-reader labels for every badge.
19. **Deterministic generation.** Same kit + same options = byte-identical script. Golden-file tests lock this.
20. **Smallest differentiator first.** Ship discover + kit + command for desktop before mobile apps, accounts, EXE helper or team features.

---

## 4. Product blueprint

### 4.1 Who it is for, in priority order

1. **New laptop / reinstall user** — “Set up my PC in 10 minutes without junkware.”
2. **Student / fresher developer** — preset kits: Student, Web Dev, Java + Spring, AI/ML, Android, Data Science.
3. **FOSS explorer** — “Find a free/open-source alternative and install it safely.”
4. **Power user / team lead** — share one kit link so everyone gets the same setup.
5. **App developer** — claim/submit app, get a clean install page + badge for README.

### 4.2 Catalog tiers — the heart of the product

| Tier | Meaning | In kit command? | Badge shown |
|---|---|---|---|
| **A. Verified Install** | Package ID checked in CI against winget/Homebrew/Flathub/Scoop/Chocolatey/native repo; official publisher or verified maintainer. | Yes | `Verified install` |
| **B. Official Direct** | No package-manager entry, but official website/GitHub release download exists. | No — manual checklist + direct link | `Official download` |
| **C. GitHub Discovery** | Auto-ingested repo with release/assets; not yet verified as installable. | No, until promoted to A/B | `GitHub release` + risk badges |
| **D. Package-only / Dev** | npm/pip/cargo/go/docker/brew formula tools. | Only in separate “Dev tools” section of kit, clearly separated | `Dev package` |
| **X. Blocked/Hidden** | Malware reports, typosquat, licence/trademark abuse, broken for long, admin-blocked. | Never | Not listed; direct URL shows reason |

Promotion path: **C → checker → human/CI verification → B or A**. Demotion path: broken ID, stale > threshold, compromised maintainer, licence removed → badge first, then hide from kit.

### 4.3 Information architecture / routes

```text
/                              Home: platform-first, search, shelves, presets
/windows  /macos  /linux        Platform hubs (distro selector on Linux)
/android  /ios  /web           Discovery-only hubs in later phase
/app/[slug]                    Canonical app page (all install options)
/app/[slug]/alternatives       Alternatives to this app
/compare/[a]-vs-[b]            Head-to-head comparison (quality-gated)
/best/[category]-[platform]    Best-of lists (editorial + data)
/category/[slug]               Category hub with filters
/kit                           Kit builder (selection in URL + localStorage)
/kit/[share-id]                Public shareable kit page
/presets  /presets/[slug]      Curated kits: Student, Web Dev, AI/ML, Creator…
/developer/[slug]              Developer/publisher page
/submit                        Submit/check your app (repo or official URL)
/guides/[slug]                 New laptop guides, manager setup, safety
/trust                         How verification/badges/sources work
/changelog                     Catalog + product changelog
/about  /privacy  /contact     Real pages, working links — no placeholders
/llms.txt  /sitemap.xml        Machine-readable catalog summary + sitemap index
```

### 4.4 Home page — 5-second value

Order matters. No marketing hero that delays the tool.

1. **Top bar:** SetupKit logo · Windows/macOS/Linux switch · Search (⌘K) · My Kit (count) · Submit app.
2. **Headline:** “Every app. Official source. One setup.” Sub-line: “Pick apps, get one command. Free, no sign-up.”
3. **Platform selector** auto-detected from browser, changeable in one click. Linux asks distro family.
4. **Big search** with typo tolerance and synonyms (“vscode”, “chrome”, “photo editor”, “alternative to Photoshop”).
5. **Preset kits row:** New Laptop Essentials · Student · Web Developer · AI/ML · Creator · Gamer. One click loads kit, user edits.
6. **Shelves:** Editor's Picks · Trending · New Releases · Verified FOSS · Recently Updated. Real icons, trust badge, Add button on every card.
7. **Categories grid** with derived counts.
8. **How it works** in 3 steps: Discover → Kit → Install, with a real sample command shown.
9. **Trust strip:** “IDs verified in CI · Downloads from official sources · No bundled junk · Script you can read before running.”
10. **Footer:** Trust, Submit, Guides, Changelog, GitHub, Privacy, Contact. Every link works.

### 4.5 App page — the SEO and trust unit

- Header: real icon, name, one-line summary, developer, category, licence, price (Free/Freemium/Paid/Open Source), platforms.
- Primary actions: **Add to Kit** · **Copy install command** (per selected OS/manager) · **Official download** if Tier B.
- Install options table: manager, exact package ID, version, size if known, architecture, verified date, source link. Ranked: Verified official → Verified community → Official direct → GitHub release.
- Screenshots (real, from repo/store; never AI/stock), with captions.
- About: short editorial description first, README excerpt second, clearly separated.
- Trust panel: source, publisher verified?, licence, last release, stars/forks if GitHub, anti-features (tracking/ads/non-free deps), stale/archived warning.
- Release notes: latest version + link to all releases.
- Alternatives + “Often installed with” + same-developer apps.
- Report wrong ID / broken link button on every page.

### 4.6 Kit builder — the differentiator screen

- Left/main: search + category filters + app cards with Add/Remove.
- Right/sticky (bottom bar on mobile): **My Kit** — selected apps grouped by Tier A/B/C/D, total count, estimated download size only when known, warnings (duplicate function, beta channel, admin needed, reboot likely).
- Options: OS · package manager preference · Install / Update / Uninstall / Check-only mode · silent vs interactive · include dev packages toggle.
- Output tabs: **One command** · **Script file** (`.ps1`/`.sh`/Brewfile) · **Manifest** (winget JSON / `.dsc.winget` / Brewfile / `packages.txt`) · **Manual checklist**.
- Every output shows: exact text, Copy button, Download button, “What this will do” summary, failure behaviour, how to undo.
- Share: copy link (selection encoded in URL), public kit page with name/description, share-card image, embed badge for GitHub README.
- Import: paste winget export JSON / Brewfile / UniGetUI bundle / SetupKit link → becomes editable kit. This is the “clone my PC” flow.
- Save locally automatically; named kits in localStorage first, account sync later.

### 4.7 Export matrix

| Platform | Default | Also generate | Notes |
|---|---|---|---|
| Windows | winget exact-ID command | `.ps1`, winget import JSON, `.dsc.winget`, Scoop/Chocolatey variants | Accept agreements flags shown explicitly; per-app failure summary in script |
| macOS | Brewfile + `brew bundle` | One-line brew/cask command, `mas` entries where verified | Homebrew install step shown separately, never hidden inside kit script |
| Linux (Debian/Ubuntu) | apt + Flatpak shell script | `packages.txt` | No PPA auto-add; Flatpak remote setup step explicit |
| Linux (Fedora) | dnf + Flatpak | `packages.txt` | — |
| Linux (Arch) | pacman + Flatpak | AUR only as manual/warning section, never auto | AUR is user-built; label risk |
| Android/iOS/Web | Discovery + official store/release link | Obtainium/Komi deep link where applicable | No fake “command” for mobile in v1 |

### 4.8 Presets to launch with

New Laptop Essentials · Student (CSE) · Web Developer · Java Backend · AI/ML Beginner · Android Developer · Creator (video/design) · Gamer · Privacy/FOSS-only · Minimal.  
Each preset: platform variants, reason for every app, total size estimate if known, last-reviewed date, fork-to-my-kit button.

---

## 5. Design blueprint — best design, no AI slop

**Design language:** clean, dense, trustworthy — closer to Linear/Flathub/GetFoss shelves than a glassy AI landing page. No gradients-as-decoration, no glow, no mascot hero, no dashboard cards for their own sake.

- **Layout:** max-width content, platform switch always visible, kit tray always reachable. Density toggle: Comfortable / Compact.
- **Colour:** neutral light/dark surfaces, one accent for primary action, semantic colours only for trust states (verified = green, warning = amber, blocked/stale = red, info = blue). Badge colour never the only signal — text label always present.
- **Typography:** one UI sans, tabular numbers for counts/sizes, mono only for commands/IDs.
- **App cards:** real icon at consistent size with fallback initial-tile (never blank white), name, one-line summary, licence/price, trust badge, Add button. Screenshot only on app page/shelf feature, not every card.
- **Search:** ⌘K command palette + normal search box; results grouped Apps / Alternatives / Presets / Developers; keyboard add-to-kit.
- **Motion:** subtle, fast, reduced-motion respected. No scroll-jacking, no animated hero.
- **Mobile:** bottom kit bar with count + “Get command”, filters as sheet, cards single column, command copy works without horizontal scroll.
- **Empty/error states:** no-results suggests alternatives + submit-app; broken ID shows report button; offline shows saved kit still readable (PWA cache later).
- **Trust copy:** plain language. “Verified install — package ID checked on 25 Dec 2026” beats “100% safe”. Never claim safety SetupKit cannot prove.
- **Accessibility:** WCAG AA, focus rings, aria-labels on badges/buttons, full keyboard flow for pick → kit → copy.
- **Performance budget:** home/app pages static, LCP < 2.5s on mid Android, JS only for search/kit islands, icons lazy + sized, no layout shift from icon loading.

---

## 6. Architecture blueprint

### 6.1 Principle: static-first, catalog-as-code, pure script generator

```text
Sources (winget-pkgs, Homebrew API, Flathub, Scoop buckets, Chocolatey,
         Repology, GitHub/ecosyste.ms, F-Droid, curated YAML)
        │
        ▼  scheduled ingest (GitHub Actions, daily + manual)
Normalise → Entity-match (same app across sources) → Verify (CI checks)
        │
        ▼
catalog.json (versioned, signed-off in repo) ──► Search index (Pagefind/Typesense)
        │
        ▼
Next.js site (SSG/ISR app/category/preset pages, client islands for kit)
        │
        ├─► Script generator (pure TS function, golden-file tested)
        ├─► Share links (URL-encoded kit, no DB needed)
        └─► Optional DB (Supabase Postgres) only for accounts,
            public kits, submissions, admin, analytics aggregates
```

Why this shape:

- **Cheap and fast:** catalog pages are static/CDN; no GitHub token burned at runtime (GetFoss lesson).
- **Auditable:** catalog changes are diffs in git; bad ingest can be reverted.
- **Safe:** script generation is a pure function of verified catalog data; same input, same output, unit-tested.
- **Scales later:** DB only where state truly needs it; search index rebuilds from catalog.

### 6.2 Recommended stack

| Layer | Choice | Reason / alternative |
|---|---|---|
| Web | **Next.js + TypeScript (App Router)** | SSG/ISR for thousands of app pages, Metadata API for SEO, React islands for kit. Current Vite SPA is wrong for SEO catalog. |
| UI | Tailwind + small own component set (shadcn-style, copied in) | Fast, consistent, no heavy UI kit lock-in. |
| Catalog | Curated YAML in repo + generated `catalog.json` | Human review for Tier A, machine ingest for Tier C. |
| Ingest | GitHub Actions scheduled jobs (TypeScript scripts) | Free, visible logs, PR/diff for catalog changes. |
| Search | Pagefind first; Typesense/Meilisearch when catalog/filters outgrow it | Static search = zero server cost at launch; upgrade path clear. |
| DB (later) | Supabase Postgres + Auth | Accounts, public kits, submissions, admin. Not needed for v1 core. |
| Images | Official icon/screenshot URLs + CDN cache/proxy with allow-list | No re-hosting installers; icon fallback tile; SVG sanitised. |
| Hosting | Vercel (or Cloudflare Pages) + CDN | ISR, preview deploys, edge cache. |
| Analytics | Plausible/Umami (cookieless) | Privacy promise stays true. |
| Errors | Sentry + ingest failure alerts | Broken source must be seen same day. |
| Tests | Vitest golden files + Playwright e2e + catalog validator in CI | Script output and counts cannot regress silently. |

### 6.3 Canonical data model (sketch)

```yaml
id: visual-studio-code            # canonical slug, stable forever
name: Visual Studio Code
summary: Code editor by Microsoft
developer: microsoft
categories: [developer-tools, editors]
licence: { type: proprietary, name: "Microsoft Software License" }
price: free
homepage: https://code.visualstudio.com/
repo: https://github.com/microsoft/vscode   # if FOSS/source-available
icon: { url: ..., source: official }
screenshots: [{ url: ..., caption: ..., source: official }]
anti_features: [telemetry]         # plain-language labels, sourced
alternatives: [vscodium, cursor, zed]
install:
  windows:
    - { manager: winget, package_id: Microsoft.VisualStudioCode,
        tier: A, verified_at: 2026-12-25, arch: [x64, arm64] }
    - { manager: scoop, package_id: extras/vscode, tier: A, verified_at: ... }
  macos:
    - { manager: brew-cask, package_id: visual-studio-code, tier: A, verified_at: ... }
  linux:
    - { manager: flatpak, package_id: com.visualstudio.code, tier: A, verified_at: ... }
    - { manager: apt, package_id: code, tier: B, note: "Microsoft repo required — manual" }
github: { stars: ..., last_release: ..., licence_spdx: ..., archived: false }
quality: { icon_ok: true, screenshots_ok: true, description_ok: true, score: 92 }
status: active                     # active | stale | archived | blocked
```

Rules: canonical `id` never changes; package IDs are data, never typed by users; every Tier A entry has `verified_at`; unknown size/version stays empty, never invented.

### 6.4 Entity matching — the hardest, most valuable part

Same app appears as `Microsoft.VisualStudioCode` (winget), `visual-studio-code` (cask), `com.visualstudio.code` (Flathub) and `microsoft/vscode` (GitHub). Matching pipeline:

1. Exact keys first: homepage domain, repo URL, reverse-DNS app ID, known alias table.
2. Fuzzy name + developer + category scoring for candidates.
3. Confidence threshold: auto-merge only above high threshold; below it, human review queue.
4. Split protection: same name, different app (Repology lesson) must stay separate.
5. Every merge is reversible in git history.

### 6.5 Verification CI (daily + on catalog PR)

- Package ID exists in manager index (winget/Homebrew/Flathub/Scoop/Chocolatey).
- Homepage/download URL alive, HTTPS, domain matches known official domain.
- GitHub repo: licence detected, last release date, archived flag, release has installable asset for claimed platform.
- Icon loads, is square/min-size; screenshot loads.
- Counts, category totals and preset references derived and snapshot-tested.
- Broken/stale entries auto-badged; Tier A demoted if ID disappears.
- Ingest diff summary posted for human spot-check; no silent mass changes.

### 6.6 API (public, read-only first)

```text
GET /api/apps?platform=windows&category=editors&q=code
GET /api/apps/[slug]
GET /api/presets/[slug]
POST /api/kit/generate        { os, manager, mode, appIds[] } → script + manual list
GET /api/catalog/version      → catalog date, counts, changelog link
```

Rate-limit, cache at edge, version the API. Developer badge endpoint later: `/badge/[slug].svg`.

### 6.7 Security and trust architecture

Threats: typosquatted package, compromised maintainer/repo, fake “official” site, malicious README/icon, script injection through app names, SSRF in ingest, admin takeover, sponsored ranking abuse.

Controls:

- Allow-list validation of every package ID format per manager; generator escapes by construction — IDs are data from catalog, never interpolated user text.
- Official-domain allow-list per app; domain change triggers re-review.
- README rendered sanitised (no raw HTML/scripts); SVG icons sanitised or served as image only.
- Ingest fetches only allow-listed hosts, with timeouts/size caps; no user-supplied URL fetching without SSRF guard.
- Hash/signature shown when source provides it (GitHub asset digest, winget manifest hash, Flathub verified); signing-key/publisher change = warning badge.
- Admin: strong auth + 2FA, audit log, feature/hide/block with reason, no silent edits.
- Script download includes header comment: generated date, catalog version, app list, “review before running”, and script hash shown on page.
- No remote-code execution pattern: SetupKit never asks users to pipe a URL into a shell as the default.
- Report button + takedown process + `security.txt`.

### 6.8 Privacy

Anonymous by default; kit in URL/localStorage; cookieless analytics; no sale of data; outbound clicks not individually tracked; account deletion/export if accounts launch; privacy page in plain language.

### 6.9 SEO and discovery engineering

- SSG/ISR app, category, preset, developer, best-of and comparison pages with canonical URLs, OG cards, JSON-LD `SoftwareApplication` + `ItemList`.
- Sitemap index split by type; `robots.txt`; `llms.txt` with catalog summary for AI search.
- Quality gate: index only pages passing icon/description/install/freshness checks; thin pages `noindex`.
- Internal linking: app ↔ alternatives ↔ category ↔ presets ↔ developer.
- Programmatic pages must add real data (install options, trust, freshness) — not spun text.

---

## 7. Growth, community and money (later, in this order)

1. **Shareable kits** — public kit pages, share-card image, README badge. The viral loop.
2. **Presets for communities** — Student/CSE, Web Dev, AI/ML kits people actually forward.
3. **Developer submit/claim** — checker shows exactly what is missing (licence/release/icon/package ID), GetFoss-style; fast review, no months-long queue.
4. **Alternatives/best-of SEO** — “Alternative to Photoshop for Linux”, with Add-to-Kit on every result.
5. **Guides** — “New Windows laptop setup”, “Mac dev setup with Brewfile”, safety guides.
6. **Money, only after trust:** labelled sponsors, team kits/workspace for colleges/companies, affiliate only to official vendor pages with disclosure. Never paid ranking, never bundled installers, never selling user data.

---

## 8. Build phases — smallest differentiator first

### Phase 0 — Trust foundation (before any new UI)
Catalog schema, entity matching for existing 176 apps, verification CI, derived counts, fix request-app flow, golden-file script tests.  
**Accept:** every Tier A ID verified with date; counts match everywhere; script outputs snapshot-locked.

### Phase 1 — Remake MVP (the differentiator)
Next.js site: home/platform hubs, search, app pages, kit builder, command/script/manifest/manual outputs, presets, share link, trust page. Catalog: existing curated apps expanded to ~300–500 verified across OS, Linux gap closed first.  
**Accept:** user can discover → kit → copy command in under 60 seconds, no account, on mobile and desktop; Playwright flows pass.

### Phase 2 — Discovery layer
GitHub/FOSS ingest (Tier C), badges, submit checker, developer pages, alternatives/comparisons, best-of pages, SEO quality gate, changelog.  
**Accept:** searching a GitHub app not in curated catalog finds it with honest badges; it cannot enter a script until promoted.

### Phase 3 — Kit depth
Named saved kits, public kit pages + share cards, import winget/Brewfile/UniGetUI bundle, update/uninstall/check modes, conflict/duplicate warnings, fallback-source suggestions.  
**Accept:** clone-my-PC import → editable kit → script works; shared kit page renders correctly for a logged-out visitor.

### Phase 4 — Accounts and admin
Optional sign-in, kit sync, favourites, submission review queue, admin feature/hide/block, analytics dashboard, report handling.  
**Accept:** anonymous flow unchanged; admin actions audited; account deletion works.

### Phase 5 — Expansion (only if Phase 1–3 prove demand)
Android/iOS discovery hubs, PWA/offline kit, dev-layer exports (mise/chezmoi), team kits, signed helper app evaluation.  
**Accept:** each expansion has its own demand evidence; no platform added just for catalog-size claims.

**Timing note:** start Phase 0/1 after the 28 Dec TOC exam. Exams first; blueprint approval is the only decision needed now.

---

## 9. Conflicts decided in this blueprint

| Conflict | Decision |
|---|---|
| Huge catalog vs trust | Two layers: verified kit catalog + labelled discovery catalog. Size never overrides badge honesty. |
| One-click EXE vs transparent script | Script first. EXE only later, signed, optional, with script always visible. |
| FOSS-only vs every official app | Every official app, with licence/anti-feature labels. FOSS filter/preset for purists. |
| Auto-ingest vs curation | Auto-ingest for discovery, human/CI promotion for install. |
| Accounts vs no sign-up | Anonymous core forever; account only for sync/public identity. |
| Mobile breadth vs desktop depth | Desktop kit first; mobile discovery later. |
| SEO scale vs thin pages | Quality gate + noindex; fewer, real pages. |
| Monetisation vs trust | Labelled sponsors/team features later; never paid rank or bundled junk. |

## 10. Licence and reuse rules

- **GetFoss (MIT):** ingest/icon/release-picker code may be reused **with attribution** to Nitheesh Rajendran / Setups Works; name/branding stays theirs. Read actual LICENSE file again at copy time.
- **Komi Store (Apache-2.0 reported):** verify LICENSE before reuse; keep notices.
- **Obtainium (GPL-3.0), UniGetUI (verify), Winstall (verify):** ideas only unless Priyanshu explicitly accepts the licence terms for SetupKit.
- **Ninite, SetupForge, Setapp, AlternativeTo, MacUpdate:** closed/proprietary — ideas and UX patterns only, no code/assets/text copying.
- **Repology data (CC-BY-SA):** attribution + share-alike obligations if data is redistributed.
- App icons/screenshots/names belong to their owners; use nominatively with source credit and takedown path.
- SetupKit's own licence must be confirmed from the actual repo before public remake release.

## 11. Success metrics

- Time from landing to copied command (target < 60 seconds for preset users).
- Kit completion rate, share-link creation, preset forks.
- Script success reports / broken-ID reports per 1,000 kits.
- Catalog: Tier A count per OS, Linux parity, median verified age, stale %.
- SEO: indexed quality pages, app-page → Add-to-Kit rate.
- Trust: report resolution time, demotions, zero silent trust-mixing incidents.

## 12. Open decisions for Priyanshu

1. **Name:** keep SetupKit (recommended) or check Kitlore domain/handles first?
2. **V1 scope:** desktop-only kit + discovery (recommended) or include Android/iOS discovery in v1?
3. **Start:** Phase 0 after 28 Dec TOC exam (recommended) or different date?
4. **Next deliverable:** coding-agent build prompt for Phase 0+1, or design mockup first?

---

## Sources checked 25 Dec 2026

- GetFoss repo/README: https://github.com/Setups-Works/getfoss
- SetupForge: https://setup-forge.com/ and project write-up https://ahmed.kaflabs.com/en/posts/SetupForge/
- Winstall coverage: https://www.ghacks.net/2020/05/23/winstall-is-a-web-gui-for-windows-package-manager-winget/
- Ninite coverage/pricing: https://www.ghacks.net/2015/03/30/ninite-is-a-safe-place-to-get-windows-software/
- SPOTech Workstation Builder: https://www.spotech.net/en/logiciels/composeur-de-poste.html
- UniGetUI limits/features: https://windowsforum.com/news/unigetui-for-windows-bulk-app-updates-safe-installation-and-key-limits.454895/
- Ninite alternatives (Patch My PC, RuckZuck, WinUtil): https://www.technize.com/software/best-ninite-alternatives/
- Komi Store: https://komi-store.orionstore.io/
- Obtainium: https://privacygear.nl/en/reviews/obtainium-review/
- F-Droid inclusion policy: https://f-droid.org/docs/Inclusion_Policy/
- Flathub safety/quality: https://docs.flathub.org/blog/app-safety-layered-approach-source-to-user and https://docs.flathub.org/docs/for-app-authors/metainfo-guidelines/quality-guidelines
- AlternativeTo: https://www.gappsy.com/tools/alternativeto/
- Setapp/MacUpdate: https://setapp.com/tech-talks/setapp-alternatives and https://macapp.space/guides/mac-app-store-alternatives
- winget import/configure: https://learn.microsoft.com/en-us/windows/package-manager/winget/configure
- Homebrew Bundle: https://docs.brew.sh/Brew-Bundle-and-Brewfile
- Repology: https://repology.org/docs/about

*Counts, prices and catalog sizes above are as reported on the check date and must be re-verified before public use. Anything not verified is labelled as reported/claimed in the text.*


---

# Part II — Implementation blueprint (for the coding agent)

Everything above is the product spec. Everything below is how to
build it without breaking it. `AGENTS.md` law applies to every task;
`docs/TASKS.md` orders the work; `docs/DESIGN.md` governs every pixel.

## 13. Repository structure (locked)

```text
setupkit/
  AGENTS.md  GEMINI.md  README.md
  docs/
    BLUEPRINT.md  DESIGN.md  ANTIGRAVITY.md  PROMPTS.md  TASKS.md
  .agents/
    rules/    catalog-safety.md  design-law.md  security.md
    skills/   setupkit-task/  catalog-verify/  design-review/  release-check/
  apps/
    web/                  # Next.js app (only app in v1)
      src/
        app/              # routes: (home), [platform], app/[slug],
                          #   category, presets, kit, submit, trust...
        components/
          ui/             # shadcn copy-in primitives (owned code)
          catalog/        # AppCard, TierBadge, Shelf, Filters
          kit/            # KitTray, KitOutput, PresetRow
          layout/         # TopBar, PlatformSwitch, Footer
        lib/
          catalog/        # load, query, counts (one source of truth)
          kit/            # selection state, URL codec, conflicts
          generate/       # pure script generator + golden tests
          search/         # Pagefind wrapper, synonyms
          seo/            # metadata, JSON-LD, sitemap helpers
        styles/           # tokens.css, globals.css
      tests/              # e2e Playwright specs
  packages/
    catalog-schema/       # Zod schemas + types shared web/ingest
  data/
    curated/              # human-reviewed YAML, one file per app
    generated/            # catalog.json (CI-generated, never hand-edit)
  scripts/
    ingest/               # source fetchers + entity matching
    verify/               # catalog validator, link/ID checks
  .github/workflows/      # ci.yml, catalog-ingest.yml, lighthouse.yml
```

Rules: no new top-level folders without a contract. `data/generated`
is never hand-edited. UI components never import ingest code.
Generator (`lib/generate`) imports nothing from React/Next.

## 14. Stack and tool choices (locked, with reasons)

| Layer | Choice | Why / rejected alternative |
|---|---|---|
| Framework | Next.js App Router + React Server Components | SSG/ISR catalog SEO + client islands. Rejected: Vite SPA (no SEO), SSR-everything (cost/LCP). |
| Language | TypeScript strict, `noUncheckedIndexedAccess` | Catches agent-generated null/prop bugs. No `any`. |
| Package manager | pnpm, lockfile committed | Fast, strict deps. One manager only. |
| Styling | Tailwind CSS + CSS-variable tokens (OKLCH) | Token theming, dark mode = variable swap. No runtime CSS-in-JS. |
| Components | shadcn/ui copy-in on Radix primitives, cva variants, `cn()` | Accessible behaviour owned in-repo. Rejected: hand-rolled dialog/menu, heavy UI kits, MagicUI/Aceternity effect packs (slop risk). |
| Icons | Lucide (UI icons only) + real app icons | One icon family, consistent stroke. No emoji icons. |
| Validation | Zod at every external boundary | Catalog, ingest, API, URL state. |
| Search | Pagefind (static) -> Typesense/Meilisearch later | Zero server cost at launch; upgrade only on evidence. |
| State | URL + localStorage for kit; React state/context. No Redux/Zustand until proven need | Kit must be shareable + anonymous. |
| Lint/format | Biome | One fast tool. Format on save; CI check. |
| Unit tests | Vitest + Testing Library | Pure generator/catalog logic, golden files. |
| E2E/a11y/perf | Playwright + @axe-core/playwright + Lighthouse CI | Critical flows, WCAG 2.2 AA, budgets as gates. |
| Visual regression | Playwright screenshots (Chromatic optional later) | Design cannot drift silently. |
| Analytics/errors | Plausible or Umami (cookieless) + Sentry | Privacy promise + real error visibility. |
| CI | GitHub Actions, actions pinned to SHA, least permissions | Typecheck/lint/test/build/catalog/Lighthouse gates. |
| Security scanning | Dependabot + CodeQL + secret scanning (gitleaks in CI) | Supply-chain + secret hygiene. |
| Hosting | Vercel or Cloudflare Pages + CDN | ISR, preview deploys. Decide at T2, record in README. |
| DB/auth (Phase 4) | Supabase Postgres + Auth | Only when accounts/public kits/admin ship. |

Version policy: use current stable at scaffold time, record exact
versions in README, never upgrade framework/major deps inside a
feature task. Upgrades are their own task with full validators.

## 15. Rendering and data rules

- Catalog pages (app/category/preset/developer/best/compare):
  SSG + ISR revalidation on catalog change. Metadata via Next
  Metadata API; canonical + OG + JSON-LD on every indexable page.
- Home/platform hubs: static shell + client islands for search/kit.
- Kit state: URL hash/query codec (versioned, Zod-validated,
  unknown IDs dropped with notice) + localStorage mirror.
- Catalog load: build-time import of `catalog.json`; counts derived
  by `lib/catalog/counts.ts` only. No runtime GitHub API calls.
- Images: `next/image` where possible, fixed dimensions, lazy below
  fold, icon fallback tile component. Remote hosts allow-listed.
- Performance budgets (CI gates): LCP < 2.5s, INP < 200ms,
  CLS < 0.1, Lighthouse perf >= 90 / a11y = 100 / SEO = 100 on
  home + app + kit templates, JS budget per route recorded at T3.

## 16. Generator contract (the heart — test first)

`generateKit({ os, distro?, manager, mode, apps })` is pure and
deterministic. Inputs are catalog records, never raw user text.

Outputs: `command`, `script {filename, content}`, `manifest`,
`manual[] {app, officialUrl, reason}`, `warnings[]`, `summary`.

Invariants (golden-file + property tests):
- Tier B/C apps never appear in command/script/manifest.
- Tier D only in labelled dev section, only when toggle on.
- Every package ID matches its manager's allow-list regex and exists
  in catalog with `verified_at`.
- Same input -> byte-identical output (sorted, stable formatting).
- Script header: generated date, catalog version, app list,
  "review before running". Per-app failure continues; final summary
  prints installed/skipped/failed/manual.
- Modes Install/Update/Uninstall/Check each have golden files per OS.
- Uninstall/cleanup output carries explicit destructive warning.

## 17. Catalog pipeline contract

Sources in priority order: curated YAML (Tier A/B truth) -> winget-
pkgs, Homebrew API, Flathub, Scoop buckets, Chocolatey -> Repology
(name mapping/freshness) -> GitHub/ecosyste.ms (Tier C discovery).
Ingest runs in GitHub Actions, writes a diff/PR, never pushes
silently to main. Entity matching: exact keys (domain, repo,
reverse-DNS ID, alias table) -> fuzzy score -> human queue below
threshold. Verification CI per §6.5 of Part I. Demotion beats
deletion: badge stale/broken first, hide from kit, keep page with
reason. Licence/attribution per Part I §10; read actual LICENSE
files at copy time (GetFoss MIT with attribution; GPL = ideas only).

## 18. Security contract (OWASP-mapped)

- Injection/XSS: React escaping by default; README/markdown rendered
  sanitised, no raw HTML; SVG icons sanitised or `<img>` only;
  CSP with nonces, no wildcard `unsafe-inline` in production.
- SSRF: ingest/submit-checker fetch allow-listed hosts only, block
  private/link-local ranges, timeouts + size caps, no user-URL
  fetching without guard.
- Access control: admin/submission endpoints server-side authz on
  every request, deny by default (Phase 4). Rate-limit submit/API.
- Supply chain: lockfile, Dependabot, CodeQL, secret scanning,
  Actions pinned to SHA, least-privilege `permissions:`, SBOM on
  release if/when releases exist.
- Secrets: env only, never in repo/logs/client bundle. `.env.example`
  with names, no values.
- Errors fail closed; no stack traces to users; Sentry scrubbing on.

## 19. Definition of done (every task)

Contract satisfied + fresh validators PASS + screenshots for UI +
counts/catalog snapshot for data + report in AGENTS.md format +
no out-of-scope files changed (`git diff --stat` shown). Anything
else is "in progress", however good it looks.
