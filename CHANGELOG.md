# Changelog

All notable changes to **Feishu Connector** will be documented in this file.

## [0.8.8] - 2026-12-19

### Added
- Expanded the plugin SDK to 18 hooks covering plugin lifecycle, access checks, agent routing, stream updates, card building and events. Updated the plugin API reference and in-panel guide.
- Custom Feishu card callbacks can pass selected options and form values to plugins. Plugin storage now supports serialized read-modify-write updates.

### Fixed
- When a plugin suppresses the default reply, the bridge withdraws the streaming placeholder or replaces it with a status-only card if withdrawal fails.
- Malformed built-in follow-up callbacks are rejected instead of being forwarded to custom plugins.

## [0.8.7] - 2026-12-19

### Fixed
- Only report green "任务已完成" alerts on confirmed `success` outcomes; report failure in red and cancellation/interruption/superseded/unconfirmed in grey, keeping outcome text visible even when card headers are hidden (#24).
- Deduplicate proactive completion alerts per `(botId, sessionKey, orcaSessionId)` with pre-send reservation, re-arm on `working`, coalesce identical outcomes within 30s, and reuse UUIDs on retry (#24).
- Request `card_msg_content_type=user_card_content` in `messages.list` history fetches so Feishu returns original Card 1.0/2.0 JSON instead of fallback placeholder text, and filter `[Interactive Card]` placeholder fallbacks.

## [0.8.6] - 2026-12-19

### Changed
- Standardized remaining Feishu document, merged-forward, and attachment prompt wrappers in `docReader.ts` and `multimodal.ts` to `[FEISHU_DOC]`, `[FEISHU_DOC_IMAGES]`, `[FEISHU_DOC_NOTE]`, `[FEISHU_MERGED_FORWARD]`, `[FEISHU_ATTACHED_IMAGES]`, and `[FEISHU_ATTACHED_FILES]`.

## [0.8.5] - 2026-12-19

### Changed
- Wrapped delegated reply rules in `[FEISHU_DELEGATED_REPLY] ... [/FEISHU_DELEGATED_REPLY]` host boundary tags.
- Standardized quoted message and user query wrappers to `[FEISHU_QUOTED_MESSAGE]` and `[FEISHU_USER_QUERY]`.
- Filtered Feishu Card 2.0 placeholder lines (`请升级至最新版本客户端，以查看内容`) and standalone `/status` / `/help` commands from injected conversation history.

### Added
- Added `AGENTS.md` documenting prompt boundary tags, security/media boundaries, card/UI conventions, and verification/release workflow.

## [0.8.4] - 2026-12-19

### Added
- Built-in update checker (`bridge.checkUpdate`) comparing the installed version against GitHub release tags from the panel.
- Sanitized configuration backup export/import modal (`BackupModal`) with strict secret-field rejection, Dry-Run preview, and `domain:appId` merge preserving local keychain secrets.
- Zero-token built-in `/status` and `/help` commands responding immediately with connection state, workspace/agent/model, session binding, and concurrency info.
- Automatic OS System CA trust store merging at worker startup for corporate TLS inspection environments (`installSystemCaTrust`).
- Offset-preserving Markdown code-span masking (`maskCodeSpans`), sensitive credential path denylist, and single-descriptor TOCTOU-safe reading (`O_NOFOLLOW | O_NONBLOCK` + `dev`/`ino` check) for outbound media uploads.
- UTF-8 byte-budgeted card JSON fitting (`28 KiB`), code-fence auto-balancing, and smart folding into collapsible panels for long non-streaming replies.

## [0.8.3] - 2026-12-18

### Added
- Dedicated group allowlist/denylist management modal (`ChatAccessModal`) with circular group avatars, group names, joined-group discovery, search/refresh, and manual `oc_` ID entry inside the collapsible Lists & Admins section.
- Toggle in interactive card settings to hide the colored card header banner (`hideCardHeader`, enabled by default).
- Toggle in Advanced / Developer Features to show or omit the Agent/model and elapsed duration footer (`showModelAndDuration`, enabled by default).
- Session cards now display group names for both groups and group topics, UID for direct messages, expandable message previews, and inline message sending for groups, topics, and direct messages.
- Added Lucide icons across list sections, modals, and session actions for clearer visual hierarchy.

### Changed
- Automatically launch a fresh Orca session with full first-turn context when a bound Orca Chat tab has been closed or is no longer available, instead of blocking and asking for `/new` or manual tab reopening.

## [0.8.2] - 2026-12-17

- With proactive alerts enabled, delegated Orca tasks can send follow-up questions and final text replies back to the original Feishu direct message or group topic. Shared group sessions are excluded (#22, #23).
- The bridge forwards reply text only when the recent Orca history contains the originating Feishu turn or its last delivered reply. Older bindings and truncated histories without that marker receive a completion notice without the Orca task title or reply text.

## [0.8.1] - 2026-12-16

### Fixed
- Use only the public Orca CLI and Plugin Host API for Orca integration (#21).
- Feishu cancellation stops the bridge task and directs users to Orca to stop a running Chat turn. Follow-ups to a closed Chat tab preserve the binding and ask users to reopen the tab before retrying.

## [0.8.0] - 2026-12-15

### Added
- File and image attachments produced by the Agent via `<files>` blocks, constrained to the per-session output directory.
- Linked Feishu docx/wiki reading as the bot app, including embedded images and user-readable failure notes.
- Richer group/topic history: sender names, mention identities, follow-up windows, noise filtering, bounded attachment downloads and per-message char limits.
- Native Feishu progress for Markdown/text replies (opt-in `cotProgressEnabled`).
- Model discovery in the panel through Orca's `agent models` command, with default-following, dropdown selection, manual override and a manual fallback when the catalog is unavailable.
- Switching harness/workspace clears the draft model selection in the panel; switching back without saving restores the saved model.
- First-turn and follow-up history can now be enabled and counted separately; the context/rules directory resolves `~` and workspace-relative paths and injects the actual Markdown rule-file list.
- Message recall handling, offline-message filtering, targeted Orca turn cancellation and restart recovery for open runs.

### Changed
- `/stop` cancels the current task without pausing the conversation; `/start` was removed.
- Prompt boundary tags are escaped in untrusted message, history, quote, forward and document text.
- Outbound media is no longer discovered from Markdown image syntax or bare paths; use `<files>`.
- Topic-scoped history files/videos/voice and directly quoted same-topic files: per-turn 100 MiB / 60 s budget, request coalescing, 24-hour cache, extension-preserving filenames and a remote-environment notice.
- Card quick-reply follow-ups refresh recent context in the originating chat/topic; Orca chat follow-ups use `agent send`/`agent wait`, reopen closed chat tabs, replace deleted chats and simplify approval cards.

## [0.7.1] - 2026-12-14

- Direct replies include the selected Feishu text, rich post or images, including older messages outside recent history (#14, #16, #12, #17).
- Recent history includes the latest eight images in message order. Older and unreadable slots keep their numbers; explicit quotes are independent of this limit. Repeated turns reuse downloaded images.
- Remote Orca Agents can read images on their own host through a per-Bot OpenSSH alias. Configure the alias for the selected environment before using remote images.
- New group and topic sessions start their titles with the group name. Bots can opt into one shared session per group in Advanced settings; topic isolation remains the default (#13, #15).
- Group session cards show the group name and ID and can send a plain-text message with retry deduplication (#18).

## [0.7.0] - 2026-12-11

### Added
- Added the default-off `trusted-source-notification` official plugin with independent sender/group configuration and a per-Bot joined-group picker.
- Added the `beforeMessageParse` raw-event hook, `chat-picker` config field, and conditional `visibleWhen` fields to the Plugin SDK.

### Changed
- Moved trusted source notification authentication, dedupe, verified-sender state, and group selection out of Agent configuration and into the plugin layer.
- Legacy `trustedNotifications` settings migrate fail-closed into `bot.plugins['trusted-source-notification']`; existing Agent allow/deny lists are not broadened.
- Updated the Plugin SDK docs to cover the new hook, configuration fields, and official plugin.

### Fixed
- The joined-group picker no longer reloads and hides its results when unrelated panel updates arrive.
- Panel dialogs use a shared modal with scrollable content so the group picker remains usable in short windows.

## [0.6.0] - 2026-12-10

### Added
- Plugin area: a collapsed built-in section (default off, not removable), an external plugin list with a confirmed uninstall action, per-plugin Markdown docs, and a `radio` config component.
- Plugin SDK: `beforeConfirm` and `resolveReplyTarget` presentation/routing hooks, the `presentation` category, and `meta.docs` / `meta.docsEn`.
- Built-in `approval-card-privacy` plugin: optionally hide the working directory and model from pending/approved/rejected approval cards (#10).
- Built-in `group-reply-position` plugin: choose thread or direct-group delivery for top-level group mentions (#11).

### Changed
- All built-in plugins now default to disabled.
- Expanded the repository and in-panel Plugin SDK documentation with official-plugin introductions, exact hook ordering, runtime limitations, security notes, and an AI-generated-plugin review checklist.

### Removed
- Removed the built-in `slash-git`, `slash-usage`, and `reply-redactor` plugins. The official built-in set now contains only custom slash commands, approval-card privacy, and group reply positioning.

## [0.5.0] - 2026-12-10

### Added
- Merged #8: top-level group @mentions now reply in a Feishu thread, with one independent session per top-level mention and automatic root-session reuse for later thread events.
- Merged #9: read the visible text and links of Feishu interactive cards in direct messages, merged forwards, and recent/quoted history.
- Merged #9: default-off trusted source-bot notifications with exact `open_id`, structured mention, tenant, unique-PR and dedupe checks; accepted events are diagnostics-only and never dispatch an Agent or write to GitHub.
- Merged #9: one merged allowed-sender list, one group list, a group picker backed by `im.v1.chat.list`, and verified-sender suggestions.

### Changed
- Kept the per-turn `[FEISHU_BRIDGE]` rule block compact; quoted-card and chat-history safety guidance stays inside their own reference blocks.
- Quoted-card context now skips cards sent by this bot itself, so a thread reply to the bot's previous card does not re-inject that card every turn.

### Fixed
- Windows local-agent detection: resolve the sibling `resources\bin\orca` CLI instead of the desktop `Orca.exe` found in the plugin host's cwd, and strip inherited `ELECTRON_RUN_AS_NODE` from spawned CLI processes (#7).

## [0.4.1] - 2026-12-09

### Changed
- Redesigned plugin cover (`assets/cover.webp`) and added 6 showcase screenshots (`assets/screenshots/`) in `orca-plugin.json`.
- Refined plugin description in `orca-plugin.json` to highlight key capabilities upfront.

## [0.4.0] - 2026-12-09

### Added
- **Plugin System & Plugins Tab**: added a pluggable extension architecture with per-bot enablement and schema-driven UI components (`boolean`, `string`, `password`, `number`, `select`, `textarea`, `tags`, `kv`, `notice`, `divider`) plus multi-language `meta.i18n` support.
- **Full Inbound / Outbound / Interactive Hooks**: exposed `onMessage`, `onCommand`, `beforePrompt`, `afterReply`, `afterSend`, `onCardAction`, `onError`, and `onEvent` along with `ctx.reply`, `ctx.sendMarkdownCard`, `ctx.sendCard`, `ctx.sendMessage`, `ctx.storage`, `ctx.exec`, and `ctx.locale`.
- **External Plugin Import & Built-in Docs**: install/reload/uninstall `.mjs` plugins under `~/.feishu-agent-bridge/plugins/` directly from the panel, and view/copy the bilingual Plugin SDK Markdown docs (`docs/PLUGIN_API.md`).
- **4 Built-in Plugins**: `slash-git` (`/git`), `slash-usage` (`/usage`, `/stats`), `slash-custom` (custom `=>` intercept / `->` passthrough rules), and `reply-redactor` (`afterReply` secret redaction).

### Fixed
- Merged #5: Linux local agent detection (clean child process IPC env vars and avoid matching Electron main binary).
- Merged #6: Preserve thread context when @mentioning the bot with no extra text inside a Feishu topic.
- Clipboard copy fallback (`document.execCommand('copy')`) for sandboxed webview panels.

## [0.3.5] - 2026-12-05

### Added
- Set how many recent Feishu messages to fetch per bot in Developer Features (1–50, default 50).

### Fixed
- Use a single `[Recent Chat Context]` section for recent group and topic messages instead of fetching and injecting topic history twice.
- Linux: detect the `orca-ide` launcher from `PATH`, the Arch package's bundled CLI, or Orca's per-user shim, without invoking the GNOME screen reader (#4).

## [0.3.4] - 2026-12-05

### Changed
- Refreshed the plugin cover to show the flow from a Feishu message through an Orca workspace to a streaming reply card.
- Simplified the bot settings panel with rounded controls, subtle scroll fades, native workspace selection, a compact floating save bar, and a minimal loading screen.

### Fixed
- Bot status only shows connected after the Feishu SDK reports that the connection is ready. Saving invalid credentials no longer leaves the previous connected status visible.

## [0.3.3] - 2026-12-05

### Fixed
- Windows: the Orca CLI was never found (`orca.exe`/`orca.cmd` without a bare `orca` file), so the agent list was always empty (#3). Command lookup now uses `which` (honours `PATHEXT`), accepts an absolute `ORCA_CLI_COMMAND`, and also searches `%LOCALAPPDATA%\\Programs\\orca\\resources\\bin`.
- Windows: child processes are spawned through `cross-spawn`, so `.cmd`/`.bat` launchers and argument quoting work.
- Windows: workspace path matching is separator- and case-insensitive; `file://` and `C:\\...` image paths in agent replies are now uploaded to Feishu.

### Added
- Windows: follow-up relay to an existing Orca Chat now works via a PowerShell sender (previously POSIX only).

 - 2026-12-04

### Added
- Proactive Orca status alerts: subscribes to `agent.status.changed` (`agent:read` capability) and pushes interactive alert cards to Feishu when a bound Orca agent becomes `blocked`, `waiting`, or `done`.
- Inline `🛑 停止` button on streaming reply cards to cancel running tasks directly from Feishu, plus a Card 2.0 workspace switcher dropdown on `/start` cards.
- Group and topic context auto-fetch: automatically fetches recent chat messages via `im.v1.message.list` when @mentioned in group/topic chats (with graceful fallback when permission is unavailable).
- Long-reply Orca Artifact publishing: automatically publishes long replies (>3500 chars) via `orca artifacts share` and attaches the Artifact link alongside a concise summary.
- Collapsed-by-default **Advanced / Developer Features** section in the plugin panel to toggle `proactiveAlerts`, `autoFetchThreadContext`, and `autoArtifactOnLongReply` per bot (all enabled by default).

## [0.3.1] - 2026-12-03

### Added
- Remote & SSH Orca environment support: choose `local` or any connected Orca SSH/remote environment per bot, automatically listing its remote workspaces and Bot Homes (e.g. `Bots / iServer`) and routing all launch/follow-up/session commands through `--environment <env>`.

### Fixed
- Terminal-mode agents without transcripts (e.g. Antigravity CLI in terminal surface) no longer hang on "Connecting to Orca session…": completion now falls back to `lastAssistantMessage` from `orca agent show`.
- Follow-up messages to terminal-mode agents now address the terminal handle (`term_...`) instead of `orca_session_id:...`, and remote follow-ups relay via local CLI `--environment <env>` without requiring `orca` CLI on the remote host.
- Fixed `Ctrl+S` / `Cmd+S` in the plugin panel saving a stale draft closure and discarding newly typed input.

## [0.3.0] - 2026-12-02

### Added
- Refined execution-confirmation card: agent/workspace fields, a quoted task preview, a one-line scope note, and clear `✅ 确认执行` / `取消` actions.
- Earlier assistant messages in a turn now render inside the existing collapsible process panel; the card body uses only the turn's final assistant message.
- Per-bot "working reaction" toggle: adds `OnIt` to the user's message when a task starts and removes it when the task ends.
- Bot configuration mirror at `~/.feishu-agent-bridge/bots.json` (mode 0600), restored automatically when the Orca plugin storage namespace is empty after an update or dev/installed switch.
- Explicit Orca workspace binding by exact workspace id (`<repo-id>::<path>` or `folder:<id>`), so several workspaces sharing one directory no longer collapse into the active one.
- Workspace defaults: a bound bot inherits the workspace's creation-time agent (`createdWithAgent`) and the agent's default model unless an explicit override is set in the panel.
- Reply format setting per bot: interactive card, Markdown rich-text bubble (`post` + `md`), or plain text.
- AI-generated, topic-specific quick replies via `<followups>…</followups>` (2–3 concise items), with no static fallback and no tag leakage into the sent message.

### Changed
- Task timeout now defaults to 600s (10 minutes) and can be set up to 3600s; existing bots still on the old 120s default are migrated to 600s on load.
- Context is now injected once per Orca session binding (system prompt + optional business-context directory pointer); only the compact Feishu protocol line is re-injected each turn. Large business context should live in files under the new `contextDir` setting.
- The panel's workspace field now stores a workspace id instead of only a directory path; execution passes the id through the whole adapter chain.
- The per-turn Feishu rule block is now one compact line (answer here, image syntax, optional `<followups>` tag) instead of two long paragraphs.
- `/start` and internal replies honor the selected reply format; confirmation cards remain interactive.
- `npm test` now bundles the test entry with esbuild before running `node --test`, matching the extensionless source imports used by the worker bundle.

### Fixed
- Selected workspace was dropped before `agent launch`, so tasks always ran in the active workspace.
- Orca follow-up sessions in folder workspaces no longer fail the `worktreeId` equality check.
- QR authorization action buttons no longer overflow on narrow panels; long labels wrap inside the button and keep the card padding.

## [0.2.0] - 2026-12-01

### Added
- Independent Feishu conversation isolation across **Direct Chat (`p2p`)**, **Group Chat (`group`)**, and **Group Topic (`topic` / `thread_id`)** with automatic `reply_in_thread` replies, category filter tabs, and labeled Orca session tabs.

### Changed
- Replaced developer-specific role preset buttons with a versatile general-purpose default System Prompt.
- Injected bot System Prompt only on initial Orca session creation instead of repeating it on follow-up turns.
- Added explicit one-way Feishu relay framing on follow-up turns so Orca Chat agents reply directly in chat without calling `orca orchestration reply` on closed relay terminals.
- Refined UI spacing for the existing-session picker (`SessionTarget`), stacked workspace controls, and session cards.

## [0.1.0] - 2026-12-01

### Added
- Multi-bot Feishu & Lark (`open.feishu.cn` / `open.larksuite.com`) integration via `@larksuiteoapi/node-sdk` `WSClient` long connections.
- Encrypted credential storage via Orca `secrets:own`, masked UI display, secret redaction in logs, and `GET /open-apis/bot/v3/info` connection test with worker-cached avatar data URIs.
- Unified `AgentAdapter` architecture supporting dynamic detection and headless execution of `Claude Code`, `Codex CLI`, `Pi`, and `Gemini CLI` with streaming Feishu card updates, timeouts, and cancellation.
- Per-bot Markdown System Prompt editor with 3 built-in templates (Code Assistant, Daily Standup, On-Call Triage), allowlist/denylist, group `@mention` rules, persistent per-chat sessions, and slash commands (`/help`, `/reset`, `/status`, `/agent`).
- Three-tier safety model (`read-only`, `confirm` via Feishu interactive `card.action.trigger` cards, and `full`) with explicit per-adapter capability/limitation disclosure.
- Bilingual (`zh-CN` / `en`) native Orca panel UI built strictly with `--orca-*` theme tokens, status bar keep-alive indicator, desktop notifications, and unit tests.
