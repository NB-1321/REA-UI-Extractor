# REA UI Extractor

Local Chrome Manifest V3 prototype. Load the repository as an unpacked extension from chrome://extensions. The current scanner captures rendered elements, selected computed styles, geometry, direct text, open shadow roots, and canvas dimensions. It exports a local uncompressed ZIP with master JSON, colors, fonts, and coverage. Keep the popup open during capture. Stop discards the current capture after it returns. No external server or paid API.

Limitations: only current page state; automatic interaction, screenshots, responsive exploration, persistent jobs, robust privacy filtering, and browser integration testing are not implemented yet. Do not scan pages containing sensitive information. Use only on authorized pages. The export may contain visible page text. No scan data is sent to GitHub.

Version 0.3.0 adds up to five extra native disclosure states and inventories other menu controls. It does not automatically click arbitrary controls. Keep the popup open; stop exports partial results. Browser integration remains untested.

Version 0.4.0 supports optional viewport PNG screenshots in the combined ZIP. Screenshots are unredacted; use only on non-sensitive authorized pages. Manual recording is not implemented. Browser testing remains pending.
