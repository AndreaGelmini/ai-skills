# Operations

| Technical field | Purpose / sufficient when |
|---|---|
| `memory_enabled` | Explicit yes/no to retaining editorial learnings. Findings are advisory and cannot modify approved identity/strategy autonomously. |
| `startup_status` | Explicit yes/no to reporting outstanding work when the guide starts; no background monitor. |
| `tools` | Available media/rendering or publication tools (e.g. n8n), intended use, whether merely available or configured. Never store credentials or webhook secrets. Availability is not permission to run, publish or incur costs. |
| `memory_support_threshold`, `memory_contrary_threshold` | Only if memory is enabled. Offer CLI defaults 5/10; overrides count distinct eligible posts, not repeated captures or proof of causality. |

## Optional evolution and delegation

Ask when the user wants meaningful profile changes proposed, and separately whether they want a periodic editorial review reminder. Store `profile_evolution` only after a choice: `{"mode":"mixed","review_interval_days":7}`. Modes: immediate (raise meaningful changes when detected), mixed (urgent now, others at end of activity), review (dedicated reflection), manual (only on request). Default when unset: mixed, no periodic reminder. Interval is an integer 1–3650 or null; reminder is independent of mode. Actual stand-up belongs to the future content-flow guide. The CLI uses elapsed UTC days of 24 hours since explicit review completion; first approval initializes the timestamp. Existing approved workspaces without a timestamp are due once a reminder is enabled. Ordinary profile updates never reset it.

Ask if the user wants generic delegation and optional execution profiles. Example (identifiers illustrative):

```json
{"enabled":true,"profiles":{"light":{"model":"provider/model-a","reasoning_effort":"low"},"balanced":{"model":"provider/model-b"},"deep":{"model":"provider/model-c","reasoning_effort":"high"}},"fallback":"ask"}
```

Store under `technical.delegation`. Model and reasoning effort are separate; an omitted profile inherits the session model/settings. Unset delegation defaults to enabled with empty profiles and fallback ask. Disabled delegation means no spawning. Only use supported host parameters and verified model IDs; do not fake a reasoning setting through prompt wording. For unsupported or unavailable settings, ask whether to use the parent model, another explicitly chosen configuration, direct review or skip. Never silently escalate resources.

The skill chooses the effort class, settings select resources, and the host executes a generic subagent with the contents of the skill-local prompt and minimal permitted input. Request read-only permissions where supported. The parent verifies results, obtains feedback and approval, and persists; the child has no authority to mutate knowledge. Reuse its session for corrections where possible, otherwise pass necessary feedback again. Direct review is an explicit fallback, not an additional automatic call.

Local tracking and manual publishing are standard. This increment stores preferences and review timing; it does not provision integrations, publish, run background jobs, implement learning promotion or install a model/provider.
