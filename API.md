# Cinetika Agent & Realtime API

Cinetika exposes a programmatic API at `window.cinetikaAPI` (module: `src/editor/api.js`) so agents, scripts, external controllers, and a future MCP server can inspect, build, animate, randomize, diagnose, and render compositions without editing source files.

## Core methods

- **Project & canvas**
  - `getState()` — returns current title, canvas config, `displayNodeId`, frame, time, playing flag, counts, and a full project copy.
  - `loadProject(project)` — validates against `validProject()` and loads the project.
  - `resetProject(title)` — starts a clean blank project.
  - `setTitle(title)` — updates composition title.
  - `setCanvas({ width, height, fps, bpm, loopDuration, seed, preset })` — updates canvas settings.
- **Operators & nodes**
  - `listOperators()` — returns all 50 operators with index, type, name, family, ports, defaults, and presets.
  - `listNodes()` — lists current graph nodes.
  - `addNode(typeIdx, x, y, params)` — creates a node at `(x, y)` with initial parameters.
  - `removeNode(id)` — deletes a node and cleans up its connections and parameter links.
  - `duplicateNode(id, dx, dy)` — clones an existing node.
  - `updateNode(id, { params, x, y, bypass, locked, display })` — patches node state.
  - `randomizeNode(id, seed)` — deterministically randomizes safe numeric/boolean/select parameters.
  - `applyPreset(id, presetIdx)` — applies one of the operator presets.
- **Connections & parameter mapping**
  - `connect(fromId, toId, slot, delayed)` — creates or replaces a graph connection.
  - `disconnect(fromId, toId, slot)` — removes a connection.
  - `mapParam(fromId, toId, param, { amount, offset, mode, enabled })` — links a signal/LFO/audio node to a parameter.
  - `unmapParam(toId, param)` — removes a parameter mapping.
- **Timeline & keyframes**
  - `setTime(seconds)` / `play()` / `pause()`
  - `setKey(nodeId, param, seconds, value, easing)`
  - `removeKey(nodeId, param, seconds)`
- **Examples, render & diagnostics**
  - `listExamples()` / `loadExample(index)`
  - `renderFrame(seconds, mime)` — renders and returns a data URL + dimensions.
  - `getDiagnostics()` — runs project diagnostics.

## Realtime OSC / Ableton / Wi-Fi bridge

Cinetika supports live JSON-encoded OSC messages over WebSocket via:

- `connectRealtimeSocket('ws://host:port')`
- `disconnectRealtimeSocket()`
- `onExternalEvent((rawMsg, result) => ...)`
- `ingestOSCMessage({ address, args })`

Supported addresses:

- `/cinetika/bpm` — `[bpm]` (clamped `20..320`)
- `/cinetika/time` — `[seconds]`
- `/cinetika/param/<nodeId>/<key>` — `[value]`
- `/cinetika/cc/<ccNum>` — `[0..127]` or `[0..1]` mapped through `midiBindings`
