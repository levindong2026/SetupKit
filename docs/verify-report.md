# Catalog Verification Report (T4 + T4.1)

**Date:** 2026-12-25  
**Result:** **PASS — 662 / 662 Tier A options verified, 0 unverified (`pnpm check:catalog` exits `0`)**  
**Total apps:** 176 (Tier A: 172, Tier B manual-only: 4, demoted: 0)

## Updated Counts vs T0 Baseline

| Metric | T0 Baseline | T4.1 Verified | Delta | Reason |
| :--- | ---: | ---: | ---: | :--- |
| Total apps | 176 | **176** | 0 | No app deleted or demoted |
| Tier A options | 687 | **662** | -25 | 25 confirmed-gone/deprecated options removed |
| macOS apps | 154 | **153** | -1 | `terraform` removed from Homebrew core |
| Windows apps | 153 | **153** | 0 | All retained via `winget` / `choco` / `scoop` |
| Linux apps | 75 | **72** | -3 | `helix`/`pnpm` (`apt`), `mega`/`mullvad-vpn` (`flatpak`) removed |
| `winget` | 150 | **150** | 0 | 100% verified |
| `choco` | 118 | **117** | -1 | `whatsapp` deprecated |
| `scoop` | 135 | **116** | -19 | 19 absent from 6 official ScoopInstaller buckets; 7 bucket moves fixed |
| `brew-cask` | 125 | **125** | 0 | `mpv` -> formula (-1), `azure-cli` -> cask (+1) |
| `brew-formula` | 29 | **28** | -1 | `terraform` removed (-1), `azure-cli` -> cask (-1), `mpv` -> formula (+1) |
| `apt` | 27 | **25** | -2 | `helix`, `pnpm` absent from Debian bookworm & Ubuntu noble |
| `dnf` | 24 | **24** | 0 | `yarn` renamed to `yarnpkg`; `ripgrep` verified via SRPM `rust-ripgrep` |
| `pacman` | 26 | **26** | 0 | 100% verified |
| `flatpak` | 53 | **51** | -2 | `nz.mega.MEGAsync`, `net.mullvad.MullvadVPN` HTTP 404 |
| Manual URLs | 12 | **12** | 0 | All 12 returned HTTP `200` on HEAD check |

## 1. Fixed by Checker (13 options — no catalog ID change)

| App | Manager | Package ID | Checker Fix | Evidence URL |
| :--- | :--- | :--- | :--- | :--- |
| `notepadplusplus` | `winget` | `Notepad++.Notepad++` | `microsoft/winget-pkgs` manifest fallback (instead of `winget.run` 500) | https://api.github.com/repos/microsoft/winget-pkgs/contents/manifests/n/Notepad++/Notepad++ |
| `firefox` | `apt` | `firefox` | Binary check on Debian bookworm + Ubuntu noble (20s timeout, 2 retries) | https://packages.debian.org/bookworm/firefox |
| `gimp` | `apt` | `gimp` | Binary check (debian-bookworm, ubuntu-noble) | https://packages.debian.org/bookworm/gimp |
| `git` | `apt` | `git` | Binary check (debian-bookworm, ubuntu-noble) | https://packages.debian.org/bookworm/git |
| `go` | `apt` | `golang-go` | Binary check (debian-bookworm, ubuntu-noble) | https://packages.debian.org/bookworm/golang-go |
| `kitty` | `apt` | `kitty` | Binary check (debian-bookworm, ubuntu-noble) | https://packages.debian.org/bookworm/kitty |
| `maven` | `apt` | `maven` | Binary check (debian-bookworm, ubuntu-noble) | https://packages.debian.org/bookworm/maven |
| `neovim` | `apt` | `neovim` | Binary check (debian-bookworm, ubuntu-noble) | https://packages.debian.org/bookworm/neovim |
| `php` | `apt` | `php` | Binary check (debian-bookworm, ubuntu-noble) | https://packages.debian.org/bookworm/php |
| `python` | `apt` | `python3` | Binary check (debian-bookworm, ubuntu-noble) | https://packages.debian.org/bookworm/python3 |
| `ripgrep` | `apt` | `ripgrep` | Binary check (debian-bookworm, ubuntu-noble) | https://packages.debian.org/bookworm/ripgrep |
| `yarn` | `apt` | `yarn` | Binary check (debian-bookworm, ubuntu-noble) | https://packages.debian.org/bookworm/yarn |
| `ripgrep` | `dnf` | `ripgrep` | Fedora SRPM mapping `ripgrep` -> `rust-ripgrep` | https://src.fedoraproject.org/api/0/rpms/rust-ripgrep |

## 2. Renamed / Swapped / Bucket-Corrected (13 options)

| App | Before | After | Evidence URL |
| :--- | :--- | :--- | :--- |
| `azure-cli` | `brew-formula:azure-cli` | `brew-cask:azure-cli` | https://formulae.brew.sh/api/cask/azure-cli.json |
| `mpv` | `brew-cask:mpv` | `brew-formula:mpv` | https://formulae.brew.sh/api/formula/mpv.json |
| `balenaetcher` | `brew-cask:balenaetcher` | `brew-cask:etcher` | https://formulae.brew.sh/api/cask/etcher.json |
| `cursor` | `brew-cask:cursor` | `brew-cask:grok-build-app` | https://formulae.brew.sh/api/cask/grok-build-app.json |
| `wireshark` | `brew-cask:wireshark` | `brew-cask:wireshark-app` | https://formulae.brew.sh/api/cask/wireshark-app.json |
| `yarn` | `dnf:yarn` | `dnf:yarnpkg` | https://packages.fedoraproject.org/pkgs/yarnpkg/ |
| `autohotkey` | `scoop:main/autohotkey` | `scoop:extras/autohotkey` | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/autohotkey.json |
| `godot` | `scoop:games/godot` | `scoop:extras/godot` | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/godot.json |
| `gradle` | `scoop:java/gradle` | `scoop:main/gradle` | https://raw.githubusercontent.com/ScoopInstaller/Main/master/bucket/gradle.json |
| `maven` | `scoop:java/maven` | `scoop:main/maven` | https://raw.githubusercontent.com/ScoopInstaller/Main/master/bucket/maven.json |
| `mysql-workbench` | `scoop:extras/mysql-workbench` | `scoop:main/mysql-workbench` | https://raw.githubusercontent.com/ScoopInstaller/Main/master/bucket/mysql-workbench.json |
| `nanazip` | `scoop:extras/nanazip` | `scoop:main/nanazip` | https://raw.githubusercontent.com/ScoopInstaller/Main/master/bucket/nanazip.json |
| `putty` | `scoop:main/putty` | `scoop:extras/putty` | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/putty.json |

## 3. Removed Install Options (25 options — apps remain via other managers)

| App | Removed Option | Reason / Evidence |
| :--- | :--- | :--- |
| `helix` | `apt:helix` | Not in Debian bookworm or Ubuntu noble binary indexes |
| `pnpm` | `apt:pnpm` | Not in Debian bookworm or Ubuntu noble binary indexes |
| `terraform` | `brew-formula:terraform` | Removed from Homebrew core cask + formula indexes |
| `whatsapp` | `choco:whatsapp` | Deprecated on Chocolatey (`[Deprecated] WhatsApp Messenger 2.2326.8`), empty OData feed |
| `mega` | `flatpak:nz.mega.MEGAsync` | HTTP 404 from Flathub API & search |
| `mullvad-vpn` | `flatpak:net.mullvad.MullvadVPN` | HTTP 404 from Flathub API & search |
| `battle-net` | `scoop:games/battle.net` | Not found in 6 official ScoopInstaller buckets |
| `canva` | `scoop:extras/canva` | Not found in 6 official ScoopInstaller buckets |
| `dropbox` | `scoop:extras/dropbox` | Not found in 6 official ScoopInstaller buckets |
| `google-drive` | `scoop:extras/google-drive-file-stream` | Not found in 6 official ScoopInstaller buckets |
| `loom` | `scoop:extras/loom` | Not found in 6 official ScoopInstaller buckets |
| `malwarebytes` | `scoop:extras/malwarebytes` | Not found in 6 official ScoopInstaller buckets |
| `microsoft-edge` | `scoop:extras/microsoft-edge` | Not found in 6 official ScoopInstaller buckets |
| `microsoft-onedrive` | `scoop:extras/onedrive` | Not found in 6 official ScoopInstaller buckets |
| `microsoft-teams` | `scoop:extras/microsoft-teams` | Not found in 6 official ScoopInstaller buckets |
| `mullvad-vpn` | `scoop:extras/mullvadvpn` | Not found in 6 official ScoopInstaller buckets |
| `nordvpn` | `scoop:extras/nordvpn` | Not found in 6 official ScoopInstaller buckets |
| `pgadmin` | `scoop:extras/pgadmin4` | Not found in 6 official ScoopInstaller buckets |
| `process-explorer` | `scoop:extras/procexp` | Not found in 6 official ScoopInstaller buckets |
| `proton-vpn` | `scoop:extras/protonvpn` | Not found in 6 official ScoopInstaller buckets |
| `todoist` | `scoop:extras/todoist` | Not found in 6 official ScoopInstaller buckets |
| `unity-hub` | `scoop:games/unityhub` | Not found in 6 official ScoopInstaller buckets |
| `virtualbox` | `scoop:extras/virtualbox` | Not found in 6 official ScoopInstaller buckets |
| `whatsapp` | `scoop:extras/whatsapp` | Not found in 6 official ScoopInstaller buckets |
| `wireguard` | `scoop:extras/wireguard` | Not found in 6 official ScoopInstaller buckets |

## 4. Demoted to Tier B Manual

None (0). Every app retained at least one verified install option.

## 5. Manual / Official URLs (HEAD check, T4)

| App | Status | Final Host | URL |
| :--- | ---: | :--- | :--- |
| `aerospace` | 200 | `github.com` | https://github.com/nikitabobko/AeroSpace/releases |
| `affine` | 200 | `affine.pro` | https://affine.pro/download |
| `appflowy` | 200 | `appflowy.com` | https://appflowy.io/download |
| `cap` | 200 | `cap.so` | https://cap.so/download |
| `dia` | 200 | `www.diabrowser.com` | https://www.diabrowser.com/download |
| `excalidraw` | 200 | `excalidraw.com` | https://excalidraw.com/ |
| `hoppscotch` | 200 | `hoppscotch.io` | https://hoppscotch.io/ |
| `linear` | 200 | `linear.app` | https://linear.app/download |
| `motrix` | 200 | `motrix.app` | https://motrix.app/ |
| `plexo` | 200 | `getplexo.app` | https://getplexo.app/ |
| `upscayl` | 200 | `upscayl.org` | https://upscayl.org/ |
| `xcode` | 200 | `apps.apple.com` | https://apps.apple.com/app/xcode/id497799835 |
