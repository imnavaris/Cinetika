# Audit: app.js — state management, persistence, undo/redo, serialization, internal logic

Scope: full read of `app.js` (5891 lines) + `src/grafos.js`, `index.html` for context. Read-only; no project files modified.

Test baseline: `node --test test/` → 49 tests, 49 pass, 0 fail (tests cover `src/` modules only; nothing exercises `app.js` itself).

Note: working tree has uncommitted changes to `app.js` (last commit `5ff19a8`); all line numbers below refer to the current working tree, re-read and confirmed.

---

## Confirmed bugs (ranked by severity)

### B1. HIGH — `store()` rejects on IndexedDB error; `catch` is dead code; unhandled promise rejections break autosave
- **File:line:** `app.js:3643` (`r.onerror = fail;`), `app.js:3645-3648` (dead `catch`)
- **Symptom:** Any IDB `onerror` (quota exceeded, transaction abort, private-browsing restrictions) rejects the promise. The surrounding synchronous `try/catch` never sees an async rejection, so `if (method === 'put') return false` is unreachable and the rejection propagates to callers. Autosave (`auto = setTimeout(() => save(), 1500)` in `changed()`, `app.js:1936`) and `act('save')` run `save()` without `await`/`.catch`, producing unhandled rejections; `$('#save').title` is never updated, and the "Saved in memory" fallback path never executes.
- **Root cause:** `r.onerror = fail` rejects; the `catch` only catches synchronous throws (e.g. `db.transaction` itself throwing).
- **Fix:** `r.onerror = () => fail(new Error('IDB error'))` plus `.catch(...)` handling inside `store()` that falls back to the in-memory map (the mem fallback at `app.js:3650` already exists), or wrap all `save()`/`store()` call sites in `.catch`.
- **Risk if left:** Silent save failures, console noise, user believes work is saved when it is not; combined with B2, total loss of the persistence-failure UX.

### B2. HIGH — Transparent PNG/JPEG/WebP export is opaque white
- **File:line:** `app.js:3101-3103` (`render()`: `if (v instanceof GlyphSet) { q.fillStyle = '#ffffff'; q.fillRect(0, 0, W, H); }`) vs `app.js:4357` (`transparent = !!$('#trans')?.checked` in `doExport`)
- **Symptom:** User checks "Transparente" in the export dialog; PNG comes out with a white background.
- **Root cause:** `transparent` only suppresses the paper background (`paper()` at `app.js:1130`), but `render()` unconditionally fills the sheet white before drawing a `GlyphSet` result. The white fill is also baked into every thumbnail.
- **Fix:** `if (v instanceof GlyphSet && !transparent)` (or clear instead of fill), matching how `paper()` respects the flag.
- **Risk if left:** Core export feature silently produces wrong output; users report "transparency broken".

### B3. MEDIUM-HIGH — Stale glyph selection crashes `inspect()` (and the Datos table)
- **File:line:** `app.js:2327` (`char: g?.char(j) || ''`), `src` via `GlyphSet.char` (`app.js:213`: `String.fromCodePoint(this.charCodes[i])`)
- **Symptom:** Select glyphs with tool V, then edit a text parameter (`texto`, `copias`, …) or delete a node; the glyph count shrinks but `selection` is not cleared. Next `inspect()` reads `finalG.charCodes[j]` out of bounds → `undefined` → `String.fromCodePoint(undefined)` throws `RangeError`. The click handler dies; inspector stops updating. Same reachable via `case 'glyph'` (`app.js:5483`) with a stale index from the data table.
- **Root cause:** No bounds check between `selection` indices and `g.count`; `char()` assumes valid index. `override()` (`app.js:663`) guards with `if (i >= g.count) continue` but `char()` does not.
- **Fix:** Clamp in `inspect()` (`j < g.count ? g.char(j) : ''`) or make `GlyphSet.char(i)` return `''` for out-of-range; also clear `selection` when the glyph source is regenerated smaller.
- **Risk if left:** Editor UI breaks mid-session; state (`selection`) is inconsistent with the document.

### B4. MEDIUM — Tutorial steps "tinta" and "fijar" can never be completed
- **File:line:** `app.js:4994` (`o = project.charOverrides[selection[0]] || {}`), `app.js:5049` (`() => (o.color = '#fc3545')`), `app.js:5051` (`() => (o.pinned = true)`)
- **Symptom:** In the character-editing tutorial, pressing "Ejecutar paso" for color/pin does nothing: the action mutates a detached `{}` when no override exists yet, and the completion check `!!o.color` / `o.pinned` is re-evaluated against a fresh `{}` on the next `stepInfo()` call. Step counter never advances; user is stuck.
- **Root cause:** `o` is `project.charOverrides[selection[0]] || {}` — a throwaway when the key is absent. Compare `desplazar` (`app.js:5045`) which correctly writes `project.charOverrides[j] = { dx: 60 }`.
- **Fix:** Actions should write into `project.charOverrides[selection[0]] ??= {}` before mutating.
- **Risk if left:** Two of the interactive tutorials are unusable; trust erosion in guided onboarding.

### B5. MEDIUM — `mirror()` (localStorage) skipped when IDB put fails → last edit lost on reload
- **File:line:** `app.js:3658` (`if (ok) mirror(snap);`)
- **Symptom:** When IndexedDB is unavailable/errors (see B1), `store()` never returns `false` (dead path), so the localStorage mirror is not refreshed even though the UI says "Guardado en memoria". On next load, `restoreMirror()` (`app.js:3684`) returns the stale snapshot.
- **Root cause:** `mirror(snap)` is gated on `ok`; the mem-only fallback should still mirror.
- **Fix:** Always `mirror(snap)` (or mirror before the IDB attempt), since the mem map does not survive reload anyway.
- **Risk if left:** Data loss precisely in the degraded-storage scenario the fallback was designed for.

### B6. MEDIUM — Library "open" loads unvalidated projects; a corrupt record bricks the session
- **File:line:** `app.js:3725-3729` (`recordAct` → `delete p.thumbnailDataUrl; load(p);`)
- **Symptom:** `load()` (`app.js:1973`) replaces `project` immediately and then dereferences `project.graph.connections` etc. If a stored record is corrupt (old schema, hand-edited JSON in IDB), `load` throws mid-way: `project` is already the bad object, `cache`/UI are stale, and the exception escapes the click handler. `validProject()` exists (`app.js:3497`) and is used for slots and import, but not here or for `restoreMirror()` (that one is at least wrapped in try/catch at `app.js:5868`).
- **Fix:** `if (!validProject(p)) return msg('Composición inválida');` before `load(p)` in `recordAct`; also validate in the `Alt+1..9` slot path consistently (it already does).
- **Risk if left:** One bad record makes the app unloadable until the mirror/IDB is cleared manually.

### B7. LOW-MEDIUM — `example()` leaves `project` pointing at a scratch project if it throws
- **File:line:** `app.js:1621-1624` (`let previous = project; project = blank(titles[j]); ... finish(a, q); project = previous;`)
- **Symptom:** No `try/finally`. A mid-build exception (e.g. `defaults()` on an unexpected param, font metrics failure) leaves the module-level `project` bound to the half-built blank project; subsequent UI actions operate on garbage. `gallery()` is protected by `isolated()` (`app.js:3345`), but `act('example')` / `act('new')` (`app.js:5214`, `5310`) are not.
- **Fix:** Wrap the body in `try { ... } finally { project = previous; }`.
- **Risk if left:** Rare but catastrophic state corruption on error paths.

### B8. LOW — MIDI CC value shared across channels
- **File:line:** `app.js:4192` (`cc[id] = value / 127;`)
- **Symptom:** `cc` is keyed by controller number only. Two devices/channels sending CC#7 with different values overwrite each other; a binding on channel 1 reads whatever channel last sent CC#7. Bindings themselves match on `channel` + `cc` (`app.js:4215`), so the *value* delivered can belong to the wrong channel.
- **Fix:** Key by `channel + ':' + id`, or store per-binding value at message time.
- **Risk if left:** Wrong modulation values with multi-device setups.

### B9. LOW — `initAudio()` aborts entirely if persisting the sample to localStorage fails
- **File:line:** `app.js:4110-4121` (`btoa(String.fromCharCode(...new Uint8Array(...)))`, `pref('sample', raw)` inside the single `try`)
- **Symptom:** One `try` wraps fetch, `String.fromCharCode` spread, `pref('sample', raw)` (localStorage write, can throw QuotaExceededError — the localStorage already holds the project mirror + `etn_volume`/`etn_mute`) and `decodeAudioData`. Any failure disables all UI sound for the session.
- **Fix:** Try/catch around the `pref` write separately; decode before persisting.
- **Risk if left:** UI audio silently dies under storage pressure.

### B10. LOW — `volume` parsed from localStorage without NaN guard
- **File:line:** `app.js:4086` (`volume = +(pref('volume') ?? 0.25);`)
- **Symptom:** Corrupt `etn_volume` → `NaN` → `master.gain.value = NaN` throws `TypeError` in `audioUpdate()` (`app.js:4159`), breaking the mute toggle.
- **Fix:** `Number.isFinite` fallback to 0.25.
- **Risk if left:** Audio panel breaks after storage corruption.

### B11. LOW — `removeSelected()` wipes all per-character overrides when deleting any node
- **File:line:** `app.js:5187` (`project.charOverrides = {};` inside `removeSelected`)
- **Symptom:** Deleting one node discards every glyph-level edit in the project, undoable only as one big step. Overrides are index-based and would shift anyway, but silently destroying unrelated edits is harsh; `setParam` does the same for text edits (`app.js:2495`) which is defensible, deletion is not.
- **Fix:** Either remap/drop only out-of-range indices, or warn before wiping.
- **Risk if left:** Accidental data loss; users lose manual glyph positioning.

### B12. LOW — Playback frame counter grows unbounded when `loop` is off
- **File:line:** `app.js:5818` (`if (frame >= end && loop) frame %= end;`)
- **Symptom:** With loop disabled, `frame` keeps incrementing; `time()` grows past `loopDuration`, the clock display overflows its format (`pad(t/60)`), and `run()` keeps evaluating with `t % loopDuration` while `updateTime()` shows a growing time — inconsistent.
- **Fix:** Clamp at `end` when not looping, or stop playback at `end`.
- **Risk if left:** Cosmetic; clock/format weirdness after long playback.

### B13. LOW — `rmFont` calls `document.fonts.delete(undefined)` for fonts whose FontFace failed to register
- **File:line:** `app.js:5654` (`document.fonts.delete(custom.get(id));`)
- **Symptom:** If a stored font failed to load (`register()` catch path is absent — a rejected `FontFace.load()` in `register` propagates), `custom.get(id)` is `undefined`; `FontFaceSet.delete(undefined)` throws inside `act()` (async, unawaited by the click dispatcher) → unhandled rejection, `inspect()/catalog()` at the end of the case never run.
- **Fix:** `const f = custom.get(id); if (f) document.fonts.delete(f);` and wrap `register` failures.
- **Risk if left:** Panel desync after deleting a bad font.

### B14. LOW — Undo/redo does not reset push-coalescing state
- **File:line:** `app.js:1963-1972` (`history()`), `app.js:1921-1929` (`push(key)`)
- **Symptom:** `lastKey`/`lastEdit` survive undo/redo and `load()`. An edit made within 500 ms of an undone action, with the same key (`nodeId + param`), is coalesced into the previous undo entry — the edit is not individually undoable. Rare but violates the "every edit is undoable" contract.
- **Fix:** `lastKey = null; lastEdit = 0;` at the end of `history()` and in `load()`.
- **Risk if left:** Occasional lost undo granularity.

### B15. LOW — `flushSave()` on `pagehide` can throw before saving
- **File:line:** `app.js:1955-1961` (`if (dirty) render(true);` unguarded, then `save()`)
- **Symptom:** If the graph has an evaluation error path that throws inside `render`, the `pagehide` handler aborts and neither mirror nor IDB write happens.
- **Fix:** Wrap in `try/finally`; always attempt `mirror(copy(project))`.
- **Risk if left:** Last-minute edits lost on close exactly when the project is in an error state.

---

## Improvement candidates (not bugs)

1. **Undo memory: 100 full `structuredClone` copies of the project** (`app.js:1923-1924`). For large graphs this is hundreds of MB potential. Consider capping by bytes, or snapshot-diffing (graph + charOverrides + timeline are small; canvas params are tiny — the project is already lean, so this is moderate priority).
2. **Thumbnail PNG encoded on every autosave** (`app.js:3656`, `snap.thumbnailDataUrl = thumb()`): synchronous `toDataURL` on the main thread every 1.5 s while editing. Consider async `toBlob` or skipping thumbnails for non-explicit saves.
3. **localStorage mirror stores the thumbnail data URL** (same line; `mirror(snap)` at 3658): the base64 PNG (tens of KB) inflates every mirror write and competes with `etn_sample` (B9) for the ~5 MB quota. Consider mirroring the project without the thumbnail.
4. **`etn_sample` (base64 UI sound) in localStorage** (`app.js:4118`): large string under quota pressure; IndexedDB store 0 already exists — store the sample there or in Cache API.
5. **`sync('FULL_STATE')` posts the entire project object through `postMessage`** (`app.js:1941-1953` throttled to 50 ms — good, the throttling is recent). During drags this still serializes the whole project every 50 ms; a diff/partial payload (params + selection) would cut IPC cost.
6. **Full re-evaluation on every change:** `run()` re-evaluates all unlocked nodes whenever `dirty` (force=true), since `changed()` sets `dirty = true` (`app.js:1930-1936`). The `changed`-set propagation inside `run()` only helps within one pass. Per-node dirty flags on edit would enable incremental evaluation for large graphs.
7. **`add()`'s `if (!A && target)` branch** (`app.js:2611`): `A = def(n).inputs` is a string, so `!A` is true only for nodes with no inputs — the intent is unclear and the branch reads like a bug (compare the `else if` chain). Rename/clarify.
8. **`dataPanel()` spread of `d` (65 536 floats) into `Math.min`/`Math.max`** (`app.js:2925-2927` region): works in V8 but fragile; a single pass reduce is cheap.
9. **`wires()` can emit `stroke="undefined"`** when `outType` returns nothing for a stale edge (`colors[pc[undefined]]`): harmless visually but noisy DOM.

## Non-bugs verified (checked and cleared)

- `homography()` (`app.js:4272`): DLT sign convention and the column-major `matrix3d` layout are both correct (verified algebraically; the `+u` constant term is projectively equivalent).
- `resolve()` keyframe lookup `a.at(b)` for `b === -1`/`0` (`app.js:687-697`): correct clamping.
- `store('get')` path reads from IDB when available (`app.js:3638-3644`): slot loading works.
- `push(key)` coalescing logic itself (key-change or >500 ms pushes): correct.
- `physics()` resetting `c.sim` at `frame === 0` (`app.js:704`): deterministic-replay design, not a bug.
- `connect()` cycle rejection and rollback (`app.js:551-566`): correct.
- Tests: 49/49 pass (module tests only; `app.js` itself has no test coverage — noted as a gap, not a bug in this audit's scope).