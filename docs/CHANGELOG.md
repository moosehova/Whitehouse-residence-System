# Changelog - White House Lodge ERP

All notable changes to the White House Lodge ERP project will be documented in this file.

---

## [0.1.0] - 2026-07-15 (Current Release)

### Added
- Created the `/docs` single source of truth directory to maintain system architecture, API schemas, and roadmap specifications in version control.
- Established system documents logging under `/api/documents` and `/api/quotations`.
- Integrated an event bridge `/api/events` to support downstream automated triggers.

### Fixed
- Fixed WebSocket port conflicts where port `24678` was already in use.
- Fixed severe PORT binding crash in `server.ts` where port `3000` was blocked or occupied; enforced clean start-up scripts.
- Fixed React list rendering warnings in the Payroll module by attaching the unique key `emp.id` instead of the missing `emp.employeeNo` or index.
- Repaired Guest Folio search bar binding where searching failed to filter the active booking items.
- Eliminated all obsolete, dangling, and duplicate shell scripts, patch files, and JS fixups from the root directory to clean up the workspace.

### Changed
- Reorganized components under modular structure in `/src/components/` and `/src/components/Finance/`.
- Shifted all client side imports to fetch through relative paths cleanly without duplication.
