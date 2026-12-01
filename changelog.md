# Changelog

All notable changes to this project will be documented in this file.

## [v1.4.4] - 2026-12-01

- Add a `prek` GitHub Actions job that runs every hook in `.pre-commit-config.yaml` on all files for each pull request
  and push to `main`. It skips only `no-commit-to-branch`, which would fail on any push to `main`. The action and the
  checkout step are pinned to commit SHAs, and prek itself to 0.6.0.

## [v1.4.3] - 2026-12-01

- Add a `.pre-commit-config.yaml` for [prek](https://prek.j178.dev): whitespace and file-ending fixes, JSON and YAML checks,
  yamlfmt, gitleaks, a Conventional Commits check on the commit message, a guard against committing on `main`, and `yarn test` on push.
- Apply the hooks' fixes to the existing files: trailing whitespace, final newlines, and yamlfmt layout of the workflow and
  config files (the parsed YAML is unchanged). `.editorconfig` now sets `insert_final_newline = true` to match the hook.

## [v1.4.2] - 2026-12-01

- Pin Yarn 4.19.0 in `mise.toml`, the current release, and regenerate `yarn.lock` with it. Dependabot writes the
  lockfile in the newer format, so every Dependabot pull request failed `yarn install --immutable` against Yarn 4.12.0.

## [v1.4.1] - 2026-12-01

- Fix glob patterns matching URLs they should not. The URL is now cut into scheme, host and the rest before wildcards
  apply, so a wildcard in the host no longer runs into the path, query, fragment or userinfo. `!*://github.com/*` no
  longer matches `https://evil.com/?r=https://github.com/x`, and `!github.*` no longer matches
  `https://github.com@evil.com/`.
- Lower-case the scheme and host of a glob to match Firefox's request URLs, accept a trailing dot after the host, and
  let a URL glob without a path match the bare origin. Reject an empty glob and collapse repeated `*`.
- Fix the release workflow for the new name. It now collects `imissarcbrowser-<version>.xpi` and reads release notes
  from a dated changelog heading. Remove `scripts/prepare-release.sh`, which pushed to `main` and needed an
  `Unreleased` section; the readme describes the pull request and tag steps instead.

## [v1.4.0] - 2026-12-01

Private fork of [Container Router](https://github.com/RashKash103/container-router) v1.3.0 (MPL-2.0), renamed
iMissArcBrowser, with its own add-on ID.

- Add glob patterns. A pattern starting with `!` is a glob, as in Containerise. `!*.amazon.co.uk` matches any
  subdomain of that host, with any path. A glob that contains `://` is matched against the whole URL, where `*` matches
  any run of characters. Patterns without `!` are regular expressions, as before.

## [v1.3.0]

- Offer **No container** in the container chooser, which opens the page outside every container. The tab keeps that
  choice while it stays open, so redirects and later navigation are not interrupted.
- Add a **Containers in the chooser** preference that leaves selected containers out of the chooser. It follows the
  containers defined in Multi-Account Containers, updates while the settings page is open, and lists new ones
  automatically.

- Build and publish releases from GitHub Actions when a version tag is pushed, attaching the extension package, the
  source archive for addons.mozilla.org review, and their SHA-256 checksums.
- Run the tests and the add-on linter in continuous integration, after the build so the linter has something to read.
- Replace the PowerShell release script with `scripts/prepare-release.sh`, which only promotes the changelog, sets the
  version, and pushes the tag that the release workflow reacts to.

## [v1.2.0]

- Add an **Always Ask For Container** list of URL patterns that always present the container chooser. These patterns
  take priority over the pattern container mappings and apply even when **Open unmatched URLs in a container** is off,
  while exceptions continue to take priority over both.
- Offer the new rule type when drafting a rule from a captured redirect URL.
- Correct the documentation for the exceptions list, which is checked before the container mappings in both modes and
  so was never limited to the default one.

## [v1.1.0]

- Rename the extension to Container Router and publish it as a separate add-on with its own extension ID, forked from
  Container Sentry under the MPL-2.0 license.
- Add an **Open unmatched URLs in a container** preference so the container chooser can be turned off, containing only
  the configured URL pattern mappings.
- Document how to reproduce the webpack build for addons.mozilla.org source code review.
- Raise the minimum supported Firefox to 142, the first release where both desktop and Android support the
  `data_collection_permissions` manifest key the add-on already declares.
- Stop webpack from emitting its `new Function('return this')` global helper, which add-on review flags as an eval.

## [v1.0.10]

- Replace the extension icon with a high-contrast shield and secured-container design, including high-DPI manifest support.

## [v1.0.9]

- Add a PowerShell 7 script for validating, tagging, packaging, and publishing GitHub Releases.
- Fix the settings page colors and form controls for readable light and dark themes.

## [v1.0.8]

- Add an opt-in, memory-only redirect URL discovery workflow that can draft reviewed container mappings or exceptions.
- Ignore malformed URL patterns without preventing later exception or container-mapping rules from matching.
- Keep the container chooser open until its replacement tab has been created successfully.
- Make full-URL and pattern debug logging opt-in through the extension preferences and store the setting locally.
- Upgrade project dependencies, including Vue, Sass, Webpack, css-loader, and UUID.
- Upgrade GitHub Actions to Node 24-based releases and pin Yarn for reproducible immutable installs.

## [v1.0.7]

- Added ordering support for URL mappings:
  - Users can now reorder URL pattern mappings in the settings UI.
  - Updated `src/settings/Settings.vue` with reordering functionality.
  - Enhanced `src/background/background.js` to respect the order of URL mappings when determining which container to use.
- Updated `src/extension/manifest.json`:
  - Version bump to 1.0.7.
- Updated `.vscode/launch.json`:
  - Updated debugger extension ID for improved debugging experience.

## [v1.0.6]

- Updated `package.json` and `src/extension/manifest.json`:
  - Version bump to 1.0.6.
- Updated `src/background/background.js`:
  - Changed early cancellation logic to log and return void instead of `{cancel: true}` for better debugging and extension behavior.
- Updated `.vscode/launch.json`:
  - Updated extension UUID in pathMappings for debugging.

## [v1.0.5]

- Added `gulpfile.js` and `mise.toml` for new build and environment management workflows.
- Updated `package.json`:
  - Version bump to 1.0.5.
  - Upgraded dependencies: `concurrently`, `sass`, `sass-loader`, `vue`.
  - Added dev dependencies: `@types/firefox-webext-browser`, `gulp`, `gulp-clean`.
  - Removed custom clean script and Volta config.
- Updated `src/background/background.js`:
  - Made tab creation and removal fully async for reliability.
  - Improved comments and container chooser logic.
- Updated `src/extension/manifest.json`:
  - Version bump to 1.0.5.
- Updated `.vscode/launch.json`:
  - Changed debug profile to `developer` and improved path mappings.
- Removed `tools/clean.js` (now handled by gulp tasks).
- Various updates to config files and documentation for new build process and dependency management.

## [v1.0.4]

- Updated `src/background/background.js`:
  - Improved error handling and debug logging for MAC assignment and URL exceptions.
  - Refined logic for container switching, including better handling of already-contained tabs and incognito tabs.
  - Enhanced response structure for container switching and error cases.
- Updated `src/extension/manifest.json`:
  - Version bump to 1.0.4.
- Updated `.vscode/launch.json`:
  - Added `pathMappings` for improved debugging experience.

## [v1.0.3]

- Updated `package.json` and `src/extension/manifest.json`: - Version bump to 1.0.3.
- Updated `webpack.config.js`: - Changed build mode from `none` to `production` for optimized builds. - Minor formatting fix in CopyPlugin config.

## [v1.0.2]

- Added `.editorconfig` and `yarn.lock` for improved code consistency and dependency management.
- Updated `src/background/background.js`: - Improved logic for handling Multi-Account Containers (MAC) and URL exceptions. - Added checks for MAC extension state and URL assignments. - Enhanced debug logging and container switching logic.
- Updated `src/extension/manifest.json`:
  - Version bump to 1.0.2.
  - Minor formatting and metadata updates.
- Updated `src/settings/Settings.vue`:
  - Refactored UI markup and logic for URL pattern mappings and exceptions.
  - Improved methods for adding/removing mappings and exceptions.
  - Enhanced storage sync and contextual identities handling.
- Various updates to config and localization files for improved build, launch, and internationalization support.

## [v1.0.1]

- Initial public release.
- Core features:
  - Open URLs in Firefox Multi-Account Containers by default.
  - Assign containers to URLs using regex patterns.
  - Exception system for specific sites.
  - Settings UI for managing URL mappings and exceptions.
  - Support for multiple locales (English, Polish, Chinese).
- Includes build scripts, webpack config, and extension manifest.
- Added documentation and initial CI workflow.
