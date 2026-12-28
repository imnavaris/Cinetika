import { bindPersistence } from './src/editor/persistence.js';
import { bindNetworkInput } from './src/editor/network-input.js';
import { bindCanvasInput } from './src/editor/canvas-input.js';
import { bindDividers } from './src/ui/dividers.js';
import { bindDialog } from './src/components/dialog.js';
import { bindDrop } from './src/editor/drop.js';
import { bindAudio } from './src/media/audio.js';
import { bindShortcuts } from './src/editor/shortcuts.js';
import { bindDiagnostics } from './src/editor/diagnostics.js';
import { session } from './src/session.js';
import { pref, setPref } from './src/editor/preferences.js';
import { stage, validProject } from './src/ui/base.js';
import { initWorkspace, applyPreferences } from './src/components/workspace.js';
import { installCommands } from './src/components/commands.js';
import { act } from './src/editor/actions.js';
import { ic } from './src/components/controls.js';
import { selectNode } from './src/editor/selection.js';
import { sel } from './src/engine/graph.js';
import { idx } from './src/grafos.js';
import { fitGraph } from './src/ui/graph.js';
import { graphEl, sheet, position, main, render } from './src/ui/canvas.js';
import { glyphBits } from './src/engine/raster.js';
import { example } from './src/editor/examples.js';
import { restoreMirror, store } from './src/editor/storage.js';
import { stageStyle, channelInit } from './src/media/projection.js';
import { load } from './src/editor/project.js';
import { bars } from './src/ui/toolbar.js';
import { fontLoad, tick } from './src/engine/playback.js';
import { register } from './src/editor/resources.js';
import { installAgentAPI } from './src/editor/api.js';

bindPersistence();

bindNetworkInput();

bindCanvasInput();

bindDividers();

bindDialog();

bindDrop();

bindAudio();

bindShortcuts();

bindDiagnostics();

installAgentAPI();

if (!stage) initWorkspace();
else applyPreferences();

session.muted = pref('mute') !== null ? pref('mute') === 'true' : session.muted;

session.volume = Number.isFinite(session.vol) ? session.vol : 0.25;

session.paletteMenu = stage
  ? null
  : installCommands({ act, ic, selectNode, sel, idx });

if (!stage) new ResizeObserver(() => fitGraph()).observe(graphEl);

session.project = ((p) => (p && validProject(p) ? p : example(0)))(
  restoreMirror(),
);

if (stage) {
  document.body.replaceChildren(sheet);
  document.body.style.background = '#000';
  document.body.ondblclick = () =>
    document.documentElement.requestFullscreen?.();
  document.body.onmousemove = () => {
    document.body.style.cursor = 'auto';
    clearTimeout(session.stageTimer);
    session.stageTimer = setTimeout(
      () => (document.body.style.cursor = 'none'),
      2000,
    );
  };
  window.onresize = stageStyle;
} else {
  try {
    load(session.project);
  } catch {
    session.project = example(0);
    load(session.project);
  }
  applyPreferences();
  session._booted = true;
  window.addEventListener('pagehide', () => {
    if (session.tutorial) return;
    setPref('loop', session.loop);
    setPref('grid', session.grid);
    setPref('gridSize', session.gridSize);
    setPref('guide', session.guide);
    setPref('rules', session.rules);
    setPref('multiEntradas', session.multiEntradas);
    setPref('graphSnap', session.graphSnap);
    setPref('graphGridSize', session.graphGridSize);
    setPref('autoSave', session.autoSave);
    setPref('autoSaveMs', session.autoSaveMs);
    setPref('renderDpr', session.renderDpr);
  });
  new ResizeObserver(position).observe(main);
  window.onresize = () => {
    position();
    fitGraph();
  };
}

document.addEventListener('fullscreenchange', () => {
  if (document.fullscreenElement || !session.fullMode) return;
  document.body.classList.remove('full-comp', 'full-graph');
  session.fullMode = null;
  fitGraph();
  position();
  bars();
  session.dirty = true;
});

channelInit();

fontLoad();

document.fonts?.ready?.then(() => {
  glyphBits.clear();
  if (session.project) render(true);
});

if ('serviceWorker' in navigator)
  navigator.serviceWorker
    .register('./pwa/sw.js', { scope: '/' })
    .catch(() => {});

for (let i of [2, 3])
  store(i)
    .then((list) => Promise.all(list.map((r) => register(r, i))))
    .catch(() => {});

requestAnimationFrame(tick);
