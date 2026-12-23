# REVIEW.md

Risk rubric for reviewing **Ayu Radix** PRs. Architectural rules and traps live in `AGENTS.md`.

## Risk Classification

| Risk | Paths | Primary Failure Modes |
| :--- | :--- | :--- |
| **Critical** | `package.json`, `pnpm-lock.yaml`, `nuxt.config.ts`, `scripts/build-design-system-pkg.mjs` | Forbidden dep; broken static build; app code leaking into package; bundle bloat. |
| **High** | `app/assets/css/*`, `app/components/ayu/*` | Contrast failure; layout shift; broken ARIA/keyboard nav; overlay clipping or sticky touch hover. |
| **Medium** | `app/pages/index.vue`, `app/composables/*`, `app/components/playground/*`, `scripts/generate-bundle-report.mjs` | Eager imports defeating lazy tabs; stale/inlined bundle report; broken public asset URLs. |
| **Low** | `docs/*`, `README.md`, `tests/*` | Stale docs, weakened assertions, or skipped tests. |

## Merge-Blocking Checks
- [ ] All `AGENTS.md` invariants and traps hold across **Light**, **Mirage**, and **Dark** (and all 6 accents).
- [ ] No raster assets >150 KB in `app/public/`; report data not inlined into JS chunks.
- [ ] No `v-html` with untrusted strings (only static icon paths in `Icon.vue`).
- [ ] `pnpm test` (no skipped/weakened tests), `pnpm typecheck`, and `pnpm generate` pass.

## Output Format

```markdown
## Review Verdict: APPROVE | REQUEST_CHANGES
**Overall Risk:** Critical | High | Medium | Low
**Blast Radius:** <affected areas / themes / build targets>

### Blocking Issues
- `[file:line]` <issue, impact, minimal fix> (or "None")

### Non-Blocking Suggestions
- `[file:line]` <optional improvement> (or "None")

### Bundle & Test Impact
- Tests / Typecheck / Build: <status + gzip delta if applicable>
- Visual/Theme Risk: <verified or needing check>
```
