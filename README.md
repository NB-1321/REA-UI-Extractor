# REA UI Extractor

Local Chrome Manifest V3 prototype. Load the repository as an unpacked extension from chrome://extensions. The current scanner captures rendered elements, selected computed styles, geometry, direct text, open shadow roots, and canvas dimensions. It exports a local uncompressed ZIP with master JSON, colors, fonts, and coverage. Keep the popup open during capture. Stop discards the current capture after it returns. No external server or paid API.

Limitations: only current page state; automatic interaction, screenshots, responsive exploration, persistent jobs, robust privacy filtering, and browser integration testing are not implemented yet. Do not scan pages containing sensitive information. Use only on authorized pages. The export may contain visible page text. No scan data is sent to GitHub.
