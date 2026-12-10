# Progress
2026-12-10: Initial extension and ZIP writer committed. Deep scanner now records computed styles, hierarchy, visible text, SVG geometry, accessibility states, open shadow roots and accessible same-origin frames. Browser testing pending. No full automatic exploration yet.

2026-12-10: Added native details exploration, control inventory, per-state JSON, partial export on stop and combined coverage. Browser tests pending.

2026-12-10: Added opt-in viewport screenshots, active-tab checks, 12 MB per-image limit, binary ZIP entries and visual report. Manual recording and browser verification pending.

2026-12-10: v0.5.0 adds dedicated extension window, IndexedDB checkpoint storage, pause/resume during active run, manual captures, re-export, local clear, binary ZIP tests and CI packaging. Browser tests and exact interrupted-job continuation remain pending.

2026-12-10: v0.6.0 CI run #17 passed. v0.7.0 adds scan validation, viewport and breakpoint metadata, summary exports, checkpoint improvements and expanded unit tests. New CI and browser tests pending.

2026-12-10: v0.7.0 CI run #27 passed. v0.8.0 adds bounded document scroll sampling, target guards and missing UI reporting. New CI and real browser checks pending.

2026-12-10: v0.8.0 CI run #36 passed. v0.9.0 adds tooltip metadata, document identity checks and Chromium fixture tests. New CI verification pending; fixture tests do not yet exercise the installed extension lifecycle.
