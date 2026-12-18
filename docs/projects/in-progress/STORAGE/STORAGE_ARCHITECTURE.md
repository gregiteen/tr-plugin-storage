# STORAGE — Architecture

## Current release and cross-owner evidence — 2026-12-17 22:34 UTC

Core exact Git installer owns private rollout and source receipts. Cloud server repair used restricted-mode admission and a controlled service restart; existing Auth scopes unchanged, a short-lived read-only config:read/brain:global verification credential was revoked. Automations 1.4.18 owner removes unrelated plugin hashing but retains schedule metadata and historical event replay; Storage consumes the versioned self-node collection. No public sharing, production transfer, local daemon or schedule activation.

## Cross-owner AI control integration — 2026-12-17 (IC-v2)

**Proposed interfaces:** IC-04/08/10. Shared research design: `tr-plugin-ai-safety:research/ai-control-integration-20261217.md` (SHA-256 `f4eb1188083a6fad1fa4992cba21f0324352a68176a0368a95728a4e4e49bf98`).

Storage retention/recovery; Auth keys; SSSS checkpoint semantics; Mesh transport; resource owner restore. Ordinary backup is not monotonic witness.


## Backup evidence provenance — 2026-12-17 UTC

Read schema_version 1 with exactly one self node and its automations array. Reject unknown envelopes; omit malformed or mismatched-node rows and mark incomplete coverage. Preserve duplicate conflict quarantine and never infer recovery.

## Unified source-mount protection — 2026-12-17 UTC

Both source planners use the shared sourceMountAllowed predicate in mounts.mjs. The macOS Data exception applies only to canonical /Users/ paths classified system-protected; it never overrides backup classification. No transfer authorization follows from a match.

## Cleanup safety refusal — 2026-12-17 UTC

The cleanup adapter recognizes only fresh, empty, exact process-ownership refusal receipts from a nonzero owner exit; malformed or other errors remain unread. Pressure and Home project the blocked state without estimating recovery.

## Release boundaries and evidence model — 2026-12-17 UTC

Maintain a single owner for each capability. Storage composes read-only projections; System Monitor/Project Manager own activity and reclamation, Mesh owns transport, Auth owns credentials, Google Accounts owns Drive, Restic supplies encrypted backup/restore, SSSS owns persistent signed records, Plugin Manager/Core own distribution. No extra registry, transport or scheduler. Tier A runtime uses only observed read contracts plus isolated terminal-only drills, with production writes absent. Unknown or stale evidence must remain unknown; an explicit capacity proposal is never an authorization.

Before freezing the candidate, normalize Home response ownership: a request generation and host/account/scope binding must prevent out-of-order responses from populating a changed scope. Show explicit timestamps, evidence level and exact byte values; retain independent per-operation failures. Do not expose arbitrary file paths, raw credentials or internal backup receipts in the browser. Terminal-only operations remain terminal-only and write-capable drills take no user paths. Inspect manifest scaffold and gate task declarations, align them with actual capabilities, verify help/no-op behavior and package allowlist. Verify that private brain, agent state and credentials are absent from both repository staging and package projection. Bundle sync and artifact hash must bind to an exact owner revision; test from installed artifact, not working checkout.

For Tier B/C, approval binds an exact source identity, pool, destination, data classification, reserve, owner activity evidence and expiry; changes invalidate it. Use owner admission and removal intent, then copy, verify recovery, and require separate removal approval. Measure free space independently; APFS clones/hardlinks and snapshots prevent equating allocated bytes to reclaimable bytes. Fixture receipts must be visibly distinguished from live verified recovery. No production signer enrollment or policy activation without authority.

## Canonical runtime and ownership boundaries

Do not confuse the linked development checkout with the installed artifact. Plugin Manager and Core own bundle discovery, dependency resolution and lifecycle; Storage owns its domain implementation. Resolve all existing capabilities through Total Recall CLI/host runner, not repository-local duplicates or bespoke schedulers. A clean-install test must use the actual pinned artifact and isolated state without copying production brains or secrets.

| Layer | Implemented now | Required next |
|---|---|---|
| Distribution | Private repo, developer symlink, manifest | Core bundle membership; artifact digest, isolated install, upgrade and rollback |
| Telemetry | System Monitor sample/history; Mesh; native mount observations | Local fallback with absent optional owners; explicit history staleness |
| Planning | Fixed owner dry-run and capacity deficit | Active-run lease contract with transitive roots; exact target units; candidate evidence |
| Recovery | Existing owner workflow health and fixture Restic drill | Authorized repository identity, content verification and restore receipt |
| State | SSSS VFS/kernel fixtures and append-only primitives | Host-provided trusted identity; event-to-document hash verification and monotonic checkpoint selection |
| Presentation | Native Home through host.run | Real host acceptance, stale response handling and error isolation |

### Active-work and action contract

Project Manager/test runners own active-run declarations; include stable run ID, host, canonical checkout and external scratch/package-store identities, alias resolution, lifetime and terminal state. System Monitor owns cleanup eligibility and checks the declarations both at preview and execution. Unknown, stale or unreachable activity state protects rather than clears candidate roots. Storage consumes the owner's decision and displays reason, confidence, allocated bytes and recovery path. Do not introduce a second scheduler or protection registry.

Action state machine: observed -> previewed -> approved -> revalidated -> copied -> verified -> removal separately approved -> measured. Any identity drift, conflicting activity, failure or cancellation retains the source. A preview cannot authorize action. No production write command until the owner contracts and trust binding are verified.


## Bundled integration contract

The following contracts describe the target release. The linked implementation already invokes System Monitor for pressure and host cache previews.

| Owner | Responsibility | Failure behavior |
|---|---|---|
| Core and Plugin Manager | Pin public runtime files, verify dependencies and exercise clean installation and upgrade | Block release on missing files, private state or drift |
| System Monitor | Supply fresh disk samples, history, protected paths and dry-run estimates | Mark stale samples unread and exclude unverified estimates |
| Project Manager and test runners | Associate a run with checkout, worktrees, scratch roots and package stores until completion | Protect overlapping or unresolved roots across idle gaps |
| Mesh and SSSS | Identify host, capacity pool and operation receipt | Deduplicate aliases and reject unknown destination identity |
| Auth and provider owners | Resolve scoped access without exposing secrets | Report unavailable coverage per account |
| Automations and Operator Alerts | Run explicitly enabled policies and deduplicate pressure alerts | Default to observation only |

For each candidate resolve its physical path and volume, check ownership and active runs, then bind the preview to source identity and time. Repeat those checks immediately before any authorized action. Record verified copy and restore evidence before considering source removal. A failed or interrupted transfer retains the source.

## Existing component design

Storage owns inventory normalization, policy, transfer planning, backup catalog and recovery orchestration. It does not duplicate authentication, mesh, cleanup execution or schedulers.
- Adapter capability contract: discover, list, stat, capacity, read/stream, write/conditional, verify, restore, evict, delete; unavailable capabilities explicit. Stable provider/account/node/volume/object/version identifiers; cursor pagination; timestamps and completeness.
- Auth resolves scoped credentials; no raw secrets in receipts, logs or configuration. Mesh runs node-local adapters on authorized hosts. System Monitor supplies disk metrics and owns rebuildable cache cleanup. Google Accounts owns OAuth. GCS/S3 use version/generation preconditions. iCloud uses signed-in macOS provider with hydration/eviction distinction; no password scraping or bypass.
- SSSS event chain for policy changes, immutable backup/restore receipts and approvals; content separate from metadata. Encrypted repository with independent restore key via Auth; evaluate established backup engines, not homegrown cryptography.
- Transfer jobs stream or stage only in approved storage, with bounded resource use, resumable checksummed transfers, idempotency, collision/conflict detection and cancellation. No local staging on low-space host.
- Plan/apply split: dry run, immutable plan, revalidation, scoped approval, receipt, verification; never auto-delete original or last known-good backup. Cloud daemon via Automations; Alerts for failure and pressure, Accounting for cost reporting.
- Owner Home UI and CLI expose capabilities and observed coverage; unknown never reported as zero or healthy.

ST-005 implementation: call Mesh roster, System Monitor local sample, and Mesh exec for remote System Monitor sample with fixed arguments; cap parallelism and timeouts, sanitize output to capacity fields, never persist or expose credentials. Google Accounts status supplies connection metadata only; quota stays unknown until owner exposes about.get. Primary-filesystem coverage is partial until mount-level discovery lands.

Mount adapter uses native read-only df -kP via local execution or Mesh exec with fixed argv. Local Darwin additionally converts diskutil APFS plist through plutil to structured container metadata; no totals across mount rows or aliases. Mount results separate from primary disk observations; explicit partial states on parse/probe failure.

Storage calls google-accounts drive-quota --account <connected account> --json; validate scope, identity and fields; no credential handling or direct Google access in Storage. Per-account failures remain visible.

Native iCloud read-only adapter checks local root metadata and bounded top-level directory entries without following symlinks or opening content. Cloud quota remains unknown. Restic is preferred candidate for encrypted backups; reuse existing registered backup commands before creating policies. No independent rclone credential store or automatic remote provisioning.

Backup health consumes Automations list --local --json, sanitizes backup records and reports unknown/failed state explicitly. Fixture drill uses isolated temporary directory, ephemeral random password scoped to restic child environment only, explicit local repository, no cache and fixed operations; hashes both recovered versions; removes only its own temporary tree in finally.

Relocate existing helper and pending verification state to owner-only local Storage plugin state; preserve originals and verify byte identity before changing composed command through its owner. No credentials copied out of Auth.

Storage owns durable backup runtime under global plugin-state/storage/passport-backup, with original retained. Composed command v3 references migrated runtime and bounds metadata subprocesses; helper uses process-group termination for stalled snapshot queries. iCloud remaining quota adapter uses bounded native brctl quota and exact decimal strings.

Storage cleanup-plan invokes System Monitor with fixed --dry-run --host-caches-only --json arguments; validates dry-run, zero reclaimed, no checkout or temp-directory candidates and allowlisted cache paths. Return sanitized numeric estimates and exclusions. No local file deletion or offload execution.

SSSS 0.17 native primitive generated by CLI, registry lock and private append-only record. Canonical engine handles operation authorization, CAS, event history and portability; no parallel persistence. Use an isolated test workspace with ephemeral ML-DSA-87 key and scoped host principal, verify via official events CLI and exercise actual export profiles. Production needs Auth-owned signing identity and durable trust. Direct provider adapters use stable folder/resource IDs and fail closed on mismatch; no desktop cloud placeholder dependence. Immutable object storage is optional, separately approved; retention must not prevent safe recovery or maintenance. Distinguish signatures from content encryption.

records.mjs uses canonical FileSystemVfs, JsonlEventStore, createKernel and composed registry. Capacity observation envelope has stable idempotency key, create-only expected hash and tenant-private type. Test uses isolated vault and ephemeral ML-DSA-87 key, exercises kernel and official events CLI plus actual export API. Production host must supply trusted principal, signing identity and vault root; fixture is not production integration.

Next binding contract: inject the existing host-owned kernel context (workspace identity, authorized principal, vault/event roots, trusted signing policy) through the canonical SSSS host integration. Normalize only fresh observed capacities into decimal-string envelopes with stable source identity; exclude offline, stale, duplicate, inaccessible and unknown values. Keep inventory read-only; introduce a separately declared write operation for recording observations, with fail-closed signer/context validation, replay verification and explicit receipt coverage. Never create a parallel key store. Backup verification remains an independent receipt stream keyed to exact repository/snapshot identity.

Drive browse delegates fixed read-only Google Accounts drive-list arguments; validate returned account and folder scope, sanitize each item, reject malformed or duplicate IDs, never infer completeness or total storage from a bounded result. No direct OAuth or provider calls in Storage. Object-store enrollment requires explicit project/bucket identities and scoped Auth grants before live probes.

Consume owner pagination fields and exact sizeBytes, reject mismatched drive scope, expose explicit page/coverage state. Shared-drive discovery delegates to the owner member-list operation; no domain-admin mode. Opaque continuation tokens are scoped to the same account, folder and drive by caller contract; never interpret them as identifiers.

drive-scan composes existing driveBrowse using breadth-first folder queue and per-folder continuation tracking, bounded sequential calls and elapsed-time budget. Aggregate BigInt byte counts and bounded largest-file metadata; failed folders, repeated IDs/tokens, legacy owner response and incompleteSearch invalidate full coverage. No state or secrets persisted.

Introduce versioned JSON checkpoint state and an SSSS-native append-only private checkpoint primitive authored with installed primitive CLI. A supplied trusted kernel context is mandatory for persistence; no production signer enrollment. Scan checkpoints are not bearer authorization and must be resumed only in trusted owner context.

Normalize inventory to native capacity operation envelopes with stable hashed tuple source identities, explicit coverage, exact decimal arithmetic, fresh timestamp gate and duplicate conflict quarantine. No write side effects; host authorization and signed chain remain required for persistence.

pressure.mjs composes System Monitor current sample/history, existing cleanup preview and native mount discovery, never applies cleanup. ui/home.js is a native custom element using host.run with declared read commands, renders owner results via textContent, holds Drive cursor only in memory and scope-binds it. DESIGN.md supplies owner tokens. No independent scheduler or data backend.

Owner package.json defines explicit release runtime allowlist; Core canonical scaffold sync consumes npm pack inventory and package lock, strips development dependencies and pins SHA-256 of projected files. No private project documents or state enter the release. Storage remains owner of all domain logic.

Nested owner command dispatch must use the host-provided TOTAL_RECALL_BIN when present and reject a relative host path, preserving runtime identity across staged installation and CLI delegation. Direct standalone invocation falls back to PATH. Pressure uses exact byte targets, filters history to matching observed disk totals, reports history age, and remains preview-only.

Native mount observations now include the df observation timestamp. Pressure prefers fresh System Monitor measurements, falls back only to a valid fresh root filesystem row, and isolates historical comparisons to the owner measurement path.

System Monitor reads the existing workspace-ownership contract before cache maintenance and uses its removal intent for per-path revalidation. Storage must not create its own activity registry or scheduler. Broad tool maintenance still requires full admission coordination; direct-run claims must be verified.

placement.mjs uses the existing native mount inventory, validates fresh exact safe integer capacities, deduplicates pool identities and ranks by post-reserve headroom. It is deliberately a read-only planner with transferAuthorized=false and eligible=false for every proposal. CLI and Home use the same operation; no separate state or scheduler.

source-file.mjs uses lstat bigint evidence, canonical path comparison and before/after identity/size/time checks; joins path-specific df with the existing mount inventory, planning for max(logical, allocated) bytes. Unknown use and exclusivity remain explicit. copy-drill.mjs creates a private disposable fixture, performs exclusive local copies, reads back SHA-256, verifies independent restoration and overwrite refusal, and removes only its own fixture. Remote transfer remains owned by Mesh file put; no new network transport or scheduler. Fixture timings are not production cost estimates.

Home now tracks each operation's request identity, scope and host; obsolete completions cannot clear newer request state or update displayed data. Browser-side read allowlist is defense in depth alongside Core's terminal_only filtering and command validator. test/browser-home.mjs reuses actual Core frame source and existing Playwright dependency, routes no external browser network traffic, drives live linked CLI for pressure/placement only and supplies scoped synthetic provider/failure cases. The parent bridge is a test fixture, not production Auth/API verification.

Git source hygiene uses explicit owner file paths and excludes generated shared skill state, harness hooks and regenerable registry inspection reports. The runtime package allowlist remains independent. Core packaged verifier accepts an explicit browser-test path, binds installed manifest/Home and staged CLI, records archive SHA-256; fixture parent bridge is not production authentication.

backupHealth composes Automations read-only local metadata; normalizes scalar fields, deduplicates matching IDs and quarantines conflicting projected records without choosing a favorable outcome. Traversal is bounded, sourceComplete is false for conflicting/truncated evidence, production restoreVerified remains false. No new backup store or scheduling service.

Home backupView projects normalized job outcome records into presentation labels and derives visible counts only from observed metadata. No additional credential, scheduler or recovery authority is introduced. Legacy job records lacking outcome metadata remain conservative.

directory-plan.mjs uses native lstat bigint metadata, opendir, canonical path and owner mount observations; does not open file contents or create a second activity registry. Revalidate observed directory and unique file identities; report observation as non-atomic. Exact decimal string totals preserve large byte counts; independent-copy upper estimate uses maximum observed per-path logical/allocated bytes, not unique inode size; filesystem metadata and copy overhead still unknown. Placement delegates to placementPlan only with complete observed traversal and safe numeric arithmetic. No mutation authority.

activity.mjs validates version, explicit path, freshness, scope, conservative state and non-authorizing flags from the System Monitor CLI; emits only sanctioned reason codes. source-file-plan and directory-plan propagate the read-only evidence without an activity registry or mutation authority. Mount classification and placement both reject conventional temporary roots.

Storage activity adapter consumes the System Monitor directCoverage and allowlisted recent-preflight-workspace/direct-evidence-unavailable reasons. Owner final removal check uses existing acknowledgment receipts and bidirectional managed overlap; no new registry or schedule. Direct protection does not prove atomic admission or inactivity.

cross-pool-drill.mjs composes native mount/APFS observations with canonical parent and generated directory identities; requires distinct devices/pools, uses COPYFILE_EXCL, SHA-256, and nonrecursive cleanup of only generated names. Revalidates pool and parent identities between phases. Does not depend on MetaHarness, schedule, production source or a new registry. Not an atomic directory lease; partial or ambiguous writes may leave own fixture evidence for inspection.

Cross-pool verifier uses O_NOFOLLOW/O_NONBLOCK descriptor reads and exact 64 KiB bounds, compares identity and timestamps before/after reads and rechecks each owned name before unlink. No recursive removal; no guarantee against all concurrent path substitutions.

Activity receipt validation must bind each positive reason to its matching partial coverage, reject contradictory unavailable reasons, and accept path-unread states only without positive protection claims. Legacy direct coverage remains optional. No new ownership registry or authorization.

Directory planner tracks per-name metadata alongside inode deduplication. Independent 5-second final revalidation budget follows owner activity lookup. regularFileCopyEstimateBytes is a decimal string, copyEstimateScope identifies its per-name estimate and overhead exclusion; externalLinkPossible may be null when coverage is partial.


## 2026-12-17 — Disk-pressure recovery and external dependency consolidation
Storage consumes System Monitor guarded fleet-maintenance and Plugin Manager exact-lock shared store migration. Dependency placement uses Core's verified external storage contract. Keep local and cloud daemon restrictions; narrow opt-in integration and production cross-volume migration still require qualification.

## Configuration-driven volume protection (2026-12-18)
`settings.mjs` reads operator configuration from `settings.json` in the plugin state directory (`TR_PLUGIN_STATE_DIR`, or `TR_STORAGE_SETTINGS` for an explicit path): `volumeProtection` maps mount path to protection class, and `pressureTargetVolume` names the external candidate volume. `parseMounts(raw, {volumeProtection})` applies the map; `pressureReport({..., pressureTargetVolume})` filters candidates by the configured target. No operator volume name is a literal in `mounts.mjs` or `pressure.mjs`.

## Cloud daemon owns the scheduled Logic backup (2026-12-18)
The operator policy is one daemon: the cloud node runs every scheduled task; the Mini and MacBook local daemons stay disabled (`~/.agent/config/local-daemon-disabled`). The cloud `total-recall-server.service` sets `TR_DAEMON_MODE=full` in `99-automation-hold.conf` and `config/daemon-mode` is `full`; `daemon status` reports `mode: full`, `mode_source: runtime-receipt`.

The Logic backup needs the Mini's `/Volumes/Logic` and Google Drive desktop mount, so the cloud cannot run the script directly. The cloud home carries a composed command `my-passport-logic-backup` that runs `total-recall mesh exec macmini.mesh.ultrachat.app ... total-recall my-passport-logic-backup` and returns the remote JSON, plus a cloud binding (`binding-df549364f359d6f63635`, cron `0 2 * * *` UTC (19:00 Denver)) created with `total-recall automations schedule`. The cloud daemon fires the schedule; the Mini performs the local backup. The original Mini binding (`binding-24715954b7e764847398`) stays in the Mini home and no longer runs because the Mini daemon is disabled. `storage backup-health` reports scheduled outcomes; `total-recall my-passport-logic-backup --status` verifies the latest snapshot exists in Drive.
