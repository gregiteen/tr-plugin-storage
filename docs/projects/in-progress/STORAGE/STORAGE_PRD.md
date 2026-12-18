# STORAGE — PRD

## Current release and cross-owner evidence — 2026-12-17 22:34 UTC

Release acceptance distinguishes exact private install, authenticated API, production HTTPS browser, and actual backup recovery. Never equate generated Restic recovery with a production restore. Require authoritative Automations inventory without altering schedule activation or inferring success from unreadable coverage. Preserve cleanup refusal, protected-source policy and independent authorization.

## Cross-owner AI control integration — 2026-12-17 (IC-v2)

**Proposed interfaces:** IC-04/08/10. Shared research design: `tr-plugin-ai-safety:research/ai-control-integration-20261217.md` (SHA-256 `f4eb1188083a6fad1fa4992cba21f0324352a68176a0368a95728a4e4e49bf98`).

Preserve independently pinned checkpoint, nonce/epoch/revocation and identity on restore; stale backup cannot re-enable effects. Separate removal approval and verified restore.


## Backup evidence provenance — 2026-12-17 UTC

Backup outcomes must derive only from the versioned local Automations owner record collection, with node identity binding. Nested actions and diagnostics must never establish backup status.

## Unified source-mount protection — 2026-12-17 UTC

Single-file and directory previews must apply the same mount protection policy. An unknown, transient, alias, backup, music-only or temporary protected source must not produce a placement proposal.

## Cleanup safety refusal — 2026-12-17 UTC

A blocked cleanup preview must state the safety reason and leave estimated reclaimable bytes unknown, with zero actual reclamation and no transfer authorization.

## First-release user journey and success criteria — 2026-12-17 UTC

Prioritize an operator's actual question: "What is consuming space, what is protected, what can I safely consider, and can I recover?" Ship a usable read-only control plane before adding an autonomous storage manager. Home leads with capacity pressure, freshness, protection and recovery health; settings and provider details belong below or in secondary panels. Distinguish capacity matches from authorized destinations; no production mutation controls in the first release.

Acceptance for Tier A: (1) clean packaged runtime on a fresh isolated home, no developer link or private state; (2) real installed browser Home renders all declared read-only operations, with partial/offline owners, zero credentials, invalid inputs, late responses and host/account changes; (3) exact bytes are available alongside human-readable units, protected/unverified states and sample age; (4) no scheduled task, automatic scan/download, copy, deletion or paid provisioning starts by installing or viewing; (5) package lifecycle, security and SSSS gates pass against one immutable candidate; (6) after separately authorized publication, verify version and read-only smoke behavior on reachable nodes, list inaccessible nodes. Do not require a complete backup product or all cloud adapters for this tier.

Tier B is the separately gated operational product: direct-run ownership and transitive scratch paths, bounded metadata inventory, verified source/destination identity and data classification, explicit approval, cross-pool copy/restore with no overwrite and measured recovery. Missing evidence cannot authorize write or removal. Tier C completes provider coverage, host-bound signed receipts, policy-driven backups, recovery objectives and existing-owner automations. No Tier A claim implies Tier B/C completion.

## Delivery tiers and measurable acceptance

The full product scope below remains mandatory; a limited first release is not completion of the full project.

**Tier A — bundled, observation-only first release.** Discover Storage in Plugin Manager available on an isolated fresh Core install. Run status, pressure, cleanup-plan and Home without a developer symlink, provider credentials or daemon. Optional owners can be absent; local status must remain useful and unknown data must stay unknown. Validate 40 GB and 40 GiB targets against the same observed bytes. Show observation time, source, coverage and projected deficit; do not label estimates as recovered bytes. Home must render real host output, preserve account scope on pagination, provide errors and remain read-only. No cleanup, transfer, paid operation or schedule starts on install.

**Tier B — safe operational storage management.** Rank allocated bytes and actual usage evidence; unknown usage must never become inactivity. Protect active projects and their transitive scratch/cache roots even between commands. Revalidate candidate identity, access, pool, activity and policy immediately before an explicitly authorized action. Verify actual copied/restored content and separate approval before removal. No automatic source removal. Measure post-action free space independently.

**Tier C — complete mesh/cloud recovery plane.** Integrate GCS, S3, Drive and iCloud with scoped owner access, verified recovery, historical signed records, recovery-age alerts, cost accounting and explicitly enabled Automations policies. Complete production restore proof before claiming recovery health. Every tier requires evidence-based gates; Tier A may be shipped only after its own release gates pass, without closing later tiers.


## Default installation and active work

A fresh Total Recall installation must discover Storage through Plugin Manager and run status, pressure and cleanup-plan without a developer link, provider credentials or a running local daemon. Installation must never start a cleanup, transfer, paid operation or scheduled job.

- Show free bytes, requested bytes, timestamp, source and remaining deficit after each preview. Preserve GB and GiB explicitly. Unknown capacity must stay unknown.
- Rank large local candidates by allocated space and evidence of last use. Show owner, reason, confidence and recovery path. Missing history means unknown use. Exclude active projects, shared stores and associated temporary paths even between test commands.
- Keep preview, copy, restore verification and removal separate. Cancel removal if activity, file identity or destination changes. Report observed free space separately from estimated savings.
- Show partial coverage when an optional provider is absent. A provider outage must leave local observations usable.

## Existing product scope

Goal: one Total Recall control plane for all authorized mesh and cloud filestores.
## Requirements
- R1 Discover enrolled hosts, local disks, external volumes, mounted filesystems, object stores, Google Drive/shared drives, GCS, iCloud Drive, S3-compatible stores and future adapters. Report unreachable/unauthorized/unknown explicitly; capacity, usage, trend, quota, cost, owner, location and last observation.
- R2 Browse/search metadata; identify largest files, duplicates by verified hash, stale caches and safe offload candidates. Distinguish logical, allocated, reclaimable and cloud-only bytes.
- R3 Backup policies, versioned encrypted incremental snapshots, exclusions, deduplication, cross-failure-domain placement, restore drills, RPO/RTO, integrity receipts and retention.
- R4 Preview cleanup/move/eviction with impact and cost; protect active repos, media apps, Time Machine and last verified recovery point. No deletion, sync propagation, paid storage creation or source removal without explicit policy/approval; separate remove-download from delete.
- R5 Dashboard for inventory, capacity, forecasts, jobs, backups, restore, policies, alerts and connection health. CLI/API parity.
- R6 Auth references only; Mesh node identity and dispatch; System Monitor capacity and cleanup owner; Google Accounts reuse; Automations cloud daemon scheduling; Alerts escalation; Security audit; Accounting cost; SSSS event chains; Project Manager docs and Code Quality gates.
- R7 Preserve existing backup policies: personal Logic-volume files to Google Drive, exclude Time Machine volume; only rotate Mac Time Machine restore point after successful replacement verification. No backups stored on Logic volume.
Acceptance: live read-only inventory on each available node/provider with coverage receipts; controlled test file backup/restore hash match; failure and interrupted transfer tests; preview only by default; private release and verified installed version on reachable mesh.

ST-005 acceptance: live primary filesystem observations via System Monitor on reachable nodes, offline/unread explicit, duplicate roster excluded from count, cloud provider access distinct from capacity and data completeness; no aggregation across overlapping filesystems.

Mount inventory must display all observed mounts, identify APFS shared capacity pools with stable UUIDs, classify transient/container aliases, and keep protected backup and Logic mounts read-only in Storage.

Drive quota must retain int64 decimal byte strings, label total cross-service usage separately from Drive and trash, and never treat missing limit as zero.

Expose native iCloud root observation separately from remote account quota and hydration; no content reads, evictions, sync deletions or implicit downloads in discovery. Discover installed backup engines and existing owner workflows without creating competing schedules. Report unverified object stores explicitly.

Backup health shows existing schedule, last observed outcome and coverage without claiming restore verification. A separate local fixture drill must create encrypted repository, backup two versions, verify repository data, restore each snapshot to isolated destinations and compare hashes. No production data, passwords or schedules altered.

Backup runtime must not depend on iCloud-evictable executable files. Preserve pending verification state and original schedule; require bounded status operations and classify unreadable backend separately from mounted source.

Report iCloud remaining quota independently of unknown total, used and hydration. Do not regard an empty backend snapshot listing as successful recovery when Drive contains snapshots.

ST-008 first increment: read-only cache reclaim preview through System Monitor; explicitly report estimates versus actual deletion, owner failures and protected scopes. No apply operation.

Research-driven requirements: independent failure domains, offline or immutable copy where supported, monitored RPO/RTO and explicit metadata/data/restore verification levels. Periodic partitioned read-data checks plus targeted restore with content hash, full recovery exercise within measured capacity/cost budget. No retention mutation before recovery evidence. Native SSSS append-only tenant-private capacity records; ML-DSA-87 authenticated event chain with independently trusted key, replay and mutation rejection; distinguish fixture from production. Retain Restic compatibility.

Native SSSS VFS is the authoritative metadata layer; provider payloads stay in their existing stores. Only authorized kernel operations write records. Production must bind a durable trusted signing identity and verify live observations before reporting authenticated history.

Acceptance refinement: inventory must distinguish online-but-unconfigured devices from offline nodes and duplicate roster entries. A signed capacity observation must carry an exact source reference and observation timestamp, be replay-safe, and must not imply a verified backup. No production signing key may be generated ad hoc or stored in plugin source. Offload ranking must account for destination authorization, quota scope, transfer and restore fidelity, data sensitivity, and recovery time; free capacity alone is not authorization.

ST-006 bounded browsing: accept exact connected account, optional stable folder ID, and 1–50 limit. Return metadata only, exact size strings where available, explicit unknown sizes, no provider credentials or downloads. A bounded listing without cursor/completeness signal must always remain partial, including an empty page. Shared drives and full enumeration remain separate acceptance gates.

Storage browse supports explicit continuation and shared-drive scope. Complete means only the requested scope on a first page with no continuation and no incompleteSearch, not the entire account. Last continuation page never claims whole-scope completeness. Legacy owner response remains partial.

Recursive Drive scan must accept an explicit account and optional folder/shared drive scope; follow all pages and child folders within configurable page budget, deduplicate by stable ID, detect repeated tokens, never follow shortcuts, return exact aggregate known bytes, unknown-size count and explicit partial reasons. No downloads or mutations; completion applies only to traversal, not snapshot consistency or account quota.

Resumable Drive traversal preserves queue, seen identities, exact totals and coverage errors across budget slices; bind checkpoint to exact account/folder/drive and reject incompatible schema. Checkpoint is a private non-snapshot observation; no secrets or cursor disclosure in public CLI output.

Capacity history admits only fresh, exact and consistent observations, deduplicates identical source samples and rejects conflicting duplicate identities; account-pooled quota is never aggregated with filesystem totals. iCloud remaining-only scope requires explicit host identity; do not infer a global account identity.

Storage Home exposes pressure, mesh/provider inventory, mount protection, backup outcomes, safe cache previews and scoped Drive metadata browse/next page/scan/shared drives. Production writes and restore remain gated. Pressure report targets 40 decimal GB, with critical threshold 10 GB, distinguishes historic samples and nonadditive pools; external candidates require separate authorization and verified recovery.

Tier A bundle source now includes Storage by default; acceptance still requires isolated install without developer links, no provider credentials or daemon, read-only status/pressure/cleanup-plan and upgrade/rollback preservation.

Pressure target accepts positive integer GB or GiB, defaults to 40GB and uses exact safe integer bytes. History older than one hour is explicitly stale; historical samples never represent current free space. Home displays history coverage and last sample and exposes the same target input. No target setting persists implicitly.

In a clean install without System Monitor, show fresh native root filesystem capacity with explicit source and observation time. Never infer owner history or cleanup estimates; unavailable fields remain unavailable.

Storage consumes the existing cleanup owner; active managed scratch and package-cache paths stay protected even between subprocesses. Unknown ownership cannot authorize a reclamation. Preserve no-source-removal invariant.

Placement preview accepts copy size, reserve and source mount; shows ranked capacity matches, exclusions and headroom. A match must never be called an authorized destination. Source activity, data class, write authority, recovery verification and independent removal approval remain mandatory before execution.

Single-file placement preview must distinguish logical and allocated bytes, disclose hardlinks and unknown usage, reject aliases/non-regular or changing sources, and never estimate exclusive reclaimable space from allocation alone. Both the explicit-file preview and isolated copy drill are terminal-only. The drill cannot accept user source/destination paths, overwrite an existing file, remove a source, or establish production transfer authority.

Home must invalidate host- and input-bound asynchronous results on scope change or disconnect, refuse stale data/cursors and terminal-only operations, retain independent failures, expose exact bytes alongside compact capacity units, and show backup schedule outcomes separately from restore verification. Real-browser acceptance includes the native opaque-origin frame; authenticated host acceptance remains a distinct gate.

Release routing must accurately advertise Storage's four observation and fixture tasks, not generic scaffold guidance or nonexistent run commands. Authenticated dashboard verification remains separate from the installed native-frame test. Generated machine-local state is not part of a source commit or public runtime.

Backup evidence must distinguish scheduler-reported success, failure, missing run, unverified outcome and conflicting records. A reported success requires exit 0 and valid nonfuture run timestamp; none of these states implies a verified restore. Expose run age and completeness without claiming RPO/RTO.

Home displays backup risk categories and run age, with unknown counts when evidence is unavailable. Reported job success cannot be promoted to verified production recovery, including malformed or conflicting owner responses.

Directory analysis must be explicit terminal-only metadata inspection, with bounded traversal, unique-inode and per-path byte totals distinguished, unknown exclusive reclamation and no placement estimate for partial scans. Never follow symlink entries or enter protected or nested mount roots intentionally; report exclusions and changed evidence. No transfer authorization.

Source previews must expose positive process/registered-checkout protection signals through System Monitor. Partial or unavailable evidence cannot establish inactivity. Temporary mounted filesystems are excluded from placement, even with independent capacity.

Expose recent preflight workspace protection as partial evidence only. Preserve compatibility with older System Monitor receipts, but reject unsupported direct coverage and positive claims without matching partial evidence.

Allow explicit generated-data cross-pool recovery drills in existing designated writable fixture parents only. Require distinct device and verified pool identities, current sufficient capacity, safe destination policy, exclusive writes, source preservation, matching recovery hashes and scoped cleanup. No production transfer authorization.

Fixture recovery must verify recorded file identity and bounded exact content before unlinking; reject replaced, linked, modified or unexpected files rather than deleting them.

Reject contradictory activity receipts (positive claim without matching partial coverage, unavailable claim with observed coverage, or positive claim on an unread path); preserve unknown activity and no mutation authorization.

Report regular-file copy estimate as the sum of per-path maximum logical and allocated bytes; disclose overhead exclusion. Revalidate each observed file name and directory after activity lookup. Partial evidence cannot produce a full-copy placement or assert absent external links.


## 2026-12-17 — Disk-pressure recovery and external dependency consolidation
Maintain 40 GiB target with protected owner cleanup, verified external shared dependency storage, and explicit restricted cloud maintenance. Preserve active workspace and protected data, report capacity deficit honestly; do not dispatch general automations or MetaHarness.

## Configuration-driven volume protection (2026-12-18)
No operator-specific volume name may be a literal in runtime code. Volume protection classes and the pressure target volume come from the operator's Storage settings (`settings.json`), not source. The operator's existing volumes keep their protection classes and target through that configuration.

## One cloud daemon and a working Logic backup schedule (2026-12-18)
One daemon policy: the cloud daemon runs every scheduled automation; local daemons stay disabled. Scheduled tasks include the daily My Passport Logic backup: the schedule lives on the cloud daemon and delegates to the Mini (which holds `/Volumes/Logic` and the Google Drive desktop repository) over the mesh. Backup status must be verifiable (`my-passport-logic-backup --status` and `storage backup-health`), and a failed run must be reported, never silently skipped.
