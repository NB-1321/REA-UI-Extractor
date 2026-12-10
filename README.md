# REA UI Extractor

Plain JavaScript Manifest V3 prototype. Load the repository folder as unpacked extension in chrome://extensions. Click its action on an authorized HTTP(S) page. Start Full Scan captures current rendered UI and up to five native disclosure states; export downloads one ZIP. Optional screenshots are unredacted. Keep the dedicated extension window open during scanning. Pause/resume operates during a run; Stop exports partial data. Capture Current State adds manually opened UI to the latest matching tab/origin scan. Saved results can be downloaded or cleared locally. Closing the window interrupts work; the latest checkpoint may be recovered, not continued from its exact cursor. No external API or server.

Limits: other menus are inventoried, not automatically clicked; inaccessible frames and closed shadow roots excluded; canvas internals unavailable. Best-effort privacy filtering is not anonymization: avoid sensitive pages. Browser integration remains unverified. CI runs syntax/ZIP checks and builds an installable archive.

Version 0.7.0 adds validation, SCAN-SUMMARY.json and RESPONSIVE.json (observed viewport metadata only). Automated viewport resizing and exact interrupted-run continuation are not yet implemented.

Version 0.8.0 samples up to three additional document scroll positions and attempts to restore the initial position. MISSING-UI.json records known limitations and unexplored controls. This does not exhaust nested or infinite scrolling content. Browser testing remains pending.

Version 0.9.0 exports TOOLTIPS.json with native title and visible accessible tooltip metadata. Automatic hover interaction is not implemented. CI also runs Chromium fixture scanner checks; these do not constitute a full installed-extension integration test.

Version 0.13.0: compact visual CSS, compressed ZIP, delayed capture and bounded passive recording of user-opened UI. Repeated structural signatures are skipped during recording. Custom controls are not automatically clicked. Scan only authorized non-sensitive pages; screenshots are unredacted. Document identity is persisted with new jobs. Older checkpoints may lack this identity.

Version 0.14.0 adds bounded sampling of four nested vertical scroll containers and native manual popovers. Restoration is attempted; dynamic applications may react to scrolling and disclosure changes. New scans guard against document replacement. Custom menu clicks and exhaustive responsive scanning remain unsupported.

Version 0.15.0 defaults to manual sequential scanning: base UI, native exploration, scroll sampling, ZIP export. Each completed stage is checkpointed. Next Step resumes at a stage boundary; optional automatic continuation waits 1.5 seconds. An interrupted stage may repeat previously captured states. Custom menus remain user-operated through recording.

Version 0.16.0 restricts new scanning to HTTPS TradingView /chart pages and provides a 15-stage guided chart-specific queue. Each capture is user-operated and marked unverified: opening the requested menu is the user's responsibility. MODULE-REPORT.json and MODULES/*.json index results. Previous generic checkpoints can be downloaded but not advanced as new chart-specific jobs. Automatic custom menu opening remains unsupported.

Version 0.19.0 includes QUALITY-REPORT.json and COMPONENT-MAP.json. Metrics describe captured nodes, not total TradingView UI coverage. Component mappings are semantic observations for independent implementation, not original source code.

Version 0.20.0 exports ENVIRONMENT-REPORT.json with observed theme estimates and viewport metadata per capture. Theme estimates are heuristic; changing theme or viewport is user-operated, not automatic.
