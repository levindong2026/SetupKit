# Catalog Verification Report

**Date:** 2026-12-25  
**Total apps checked:** 176  
**Total Tier A install options checked:** 687  
**Total failures / unverified kept:** 51

## Pass / Fail by Manager

| Manager | Pass | Fail / Unverified | Total |
| :--- | ---: | ---: | ---: |
| `apt` | 14 | 13 | 27 |
| `brew-cask` | 121 | 4 | 125 |
| `brew-formula` | 27 | 2 | 29 |
| `choco` | 117 | 1 | 118 |
| `dnf` | 22 | 2 | 24 |
| `flatpak` | 51 | 2 | 53 |
| `pacman` | 26 | 0 | 26 |
| `scoop` | 109 | 26 | 135 |
| `winget` | 149 | 1 | 150 |

## Manual / Official URLs (HEAD check)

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

## Failures & Unverified Entries (kept honestly, never deleted or guessed)

| App | Manager | Package ID | Reason | Evidence |
| :--- | :--- | :--- | :--- | :--- |
| `firefox` | `apt` | `firefox` | Network/timeout error: This operation was aborted | firefox |
| `gimp` | `apt` | `gimp` | Network/timeout error: This operation was aborted | gimp |
| `git` | `apt` | `git` | Network/timeout error: This operation was aborted | git |
| `go` | `apt` | `golang-go` | Network/timeout error: This operation was aborted | golang-go |
| `helix` | `apt` | `helix` | Not found in Debian sources API (binary name may differ) | https://sources.debian.org/api/src/helix/ |
| `kitty` | `apt` | `kitty` | Network/timeout error: This operation was aborted | kitty |
| `maven` | `apt` | `maven` | Network/timeout error: This operation was aborted | maven |
| `neovim` | `apt` | `neovim` | Network/timeout error: This operation was aborted | neovim |
| `php` | `apt` | `php` | Not found in Debian sources API (binary name may differ) | https://sources.debian.org/api/src/php/ |
| `pnpm` | `apt` | `pnpm` | Network/timeout error: This operation was aborted | pnpm |
| `python` | `apt` | `python3` | Not found in Debian sources API (binary name may differ) | https://sources.debian.org/api/src/python3/ |
| `ripgrep` | `apt` | `ripgrep` | Not found in Debian sources API (binary name may differ) | https://sources.debian.org/api/src/ripgrep/ |
| `yarn` | `apt` | `yarn` | Not found in Debian sources API (binary name may differ) | https://sources.debian.org/api/src/yarn/ |
| `balenaetcher` | `brew-cask` | `balenaetcher` | Not found in Homebrew cask index | https://formulae.brew.sh/api/cask.json |
| `cursor` | `brew-cask` | `cursor` | Not found in Homebrew cask index | https://formulae.brew.sh/api/cask.json |
| `mpv` | `brew-cask` | `mpv` | Not found in Homebrew cask index | https://formulae.brew.sh/api/cask.json |
| `wireshark` | `brew-cask` | `wireshark` | Not found in Homebrew cask index | https://formulae.brew.sh/api/cask.json |
| `azure-cli` | `brew-formula` | `azure-cli` | Not found in Homebrew formula index | https://formulae.brew.sh/api/formula.json |
| `terraform` | `brew-formula` | `terraform` | Not found in Homebrew formula index | https://formulae.brew.sh/api/formula.json |
| `whatsapp` | `choco` | `whatsapp` | Empty OData feed (package not found) | https://community.chocolatey.org/api/v2/FindPackagesById()?id='whatsapp' |
| `ripgrep` | `dnf` | `ripgrep` | HTTP 404 from Fedora Pagure RPMs API | https://src.fedoraproject.org/api/0/rpms/ripgrep |
| `yarn` | `dnf` | `yarn` | HTTP 404 from Fedora Pagure RPMs API | https://src.fedoraproject.org/api/0/rpms/yarn |
| `mega` | `flatpak` | `nz.mega.MEGAsync` | HTTP 404 from Flathub API | https://flathub.org/api/v2/appstream/nz.mega.MEGAsync |
| `mullvad-vpn` | `flatpak` | `net.mullvad.MullvadVPN` | HTTP 404 from Flathub API | https://flathub.org/api/v2/appstream/net.mullvad.MullvadVPN |
| `autohotkey` | `scoop` | `main/autohotkey` | HTTP 404 in ScoopInstaller/Main | https://raw.githubusercontent.com/ScoopInstaller/Main/master/bucket/autohotkey.json |
| `battle-net` | `scoop` | `games/battle.net` | HTTP 404 in ScoopInstaller/Games | https://raw.githubusercontent.com/ScoopInstaller/Games/master/bucket/battle.net.json |
| `canva` | `scoop` | `extras/canva` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/canva.json |
| `dropbox` | `scoop` | `extras/dropbox` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/dropbox.json |
| `godot` | `scoop` | `games/godot` | HTTP 404 in ScoopInstaller/Games | https://raw.githubusercontent.com/ScoopInstaller/Games/master/bucket/godot.json |
| `google-drive` | `scoop` | `extras/google-drive-file-stream` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/google-drive-file-stream.json |
| `gradle` | `scoop` | `java/gradle` | HTTP 404 in ScoopInstaller/Java | https://raw.githubusercontent.com/ScoopInstaller/Java/master/bucket/gradle.json |
| `loom` | `scoop` | `extras/loom` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/loom.json |
| `malwarebytes` | `scoop` | `extras/malwarebytes` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/malwarebytes.json |
| `maven` | `scoop` | `java/maven` | HTTP 404 in ScoopInstaller/Java | https://raw.githubusercontent.com/ScoopInstaller/Java/master/bucket/maven.json |
| `microsoft-edge` | `scoop` | `extras/microsoft-edge` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/microsoft-edge.json |
| `microsoft-onedrive` | `scoop` | `extras/onedrive` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/onedrive.json |
| `microsoft-teams` | `scoop` | `extras/microsoft-teams` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/microsoft-teams.json |
| `mullvad-vpn` | `scoop` | `extras/mullvadvpn` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/mullvadvpn.json |
| `mysql-workbench` | `scoop` | `extras/mysql-workbench` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/mysql-workbench.json |
| `nanazip` | `scoop` | `extras/nanazip` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/nanazip.json |
| `nordvpn` | `scoop` | `extras/nordvpn` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/nordvpn.json |
| `pgadmin` | `scoop` | `extras/pgadmin4` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/pgadmin4.json |
| `process-explorer` | `scoop` | `extras/procexp` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/procexp.json |
| `proton-vpn` | `scoop` | `extras/protonvpn` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/protonvpn.json |
| `putty` | `scoop` | `main/putty` | HTTP 404 in ScoopInstaller/Main | https://raw.githubusercontent.com/ScoopInstaller/Main/master/bucket/putty.json |
| `todoist` | `scoop` | `extras/todoist` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/todoist.json |
| `unity-hub` | `scoop` | `games/unityhub` | HTTP 404 in ScoopInstaller/Games | https://raw.githubusercontent.com/ScoopInstaller/Games/master/bucket/unityhub.json |
| `virtualbox` | `scoop` | `extras/virtualbox` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/virtualbox.json |
| `whatsapp` | `scoop` | `extras/whatsapp` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/whatsapp.json |
| `wireguard` | `scoop` | `extras/wireguard` | HTTP 404 in ScoopInstaller/Extras | https://raw.githubusercontent.com/ScoopInstaller/Extras/master/bucket/wireguard.json |
| `notepadplusplus` | `winget` | `Notepad++.Notepad++` | HTTP 500 from winget.run API | https://api.winget.run/v2/packages/Notepad%2B%2B.Notepad%2B%2B |
