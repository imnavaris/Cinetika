import { session } from '../session.js';
import { now, copy, stage, $ } from '../ui/base.js';
import { undo, historiaT, redo } from './history.js';
import { save, mirror } from './storage.js';
import { checkTutorial } from './tutorial.js';
import { sync } from '../media/projection.js';
import { render } from '../ui/canvas.js';

function push(key) {
  if (!key || session.lastKey !== key || now() - session.lastEdit > 500) {
    undo.push(copy(session.project));
    historiaT.push(now());
    if (undo.length > 100) {
      undo.shift();
      historiaT.shift();
    }
    redo.length = 0;
  }
  session.lastKey = key;
  session.lastEdit = now();
}

function changed() {
  session.dirty = true;
  clearTimeout(session.auto);
  if (!session.tutorial && !stage) {
    const saveEl = $('#save');
    if (saveEl) {
      saveEl.title = 'Sin guardar';
      saveEl.style.color = 'var(--accent)';
    }
    if (session.autoSave !== false) {
      const delay =
        Number.isFinite(session.autoSaveMs) && session.autoSaveMs >= 300
          ? session.autoSaveMs
          : 1500;
      session.auto = setTimeout(() => save(), delay);
    }
  }
  syncFullThrottled();
  checkTutorial();
}

function syncFullThrottled() {
  clearTimeout(session.syncTimer);
  let n = Date.now();
  if (n - session.syncAt >= 50) {
    session.syncAt = n;
    sync('FULL_STATE');
  } else
    session.syncTimer = setTimeout(() => {
      session.syncAt = Date.now();
      sync('FULL_STATE');
    }, 50);
}

function flushSave() {
  if (!session.tutorial && $('#save')?.title === 'Sin guardar') {
    try {
      if (session.dirty) render(true);
    } finally {
      mirror(copy(session.project));
      save();
    }
  }
}

function bindPersistence() {
  if (typeof window !== 'undefined')
    window.addEventListener('pagehide', flushSave);
}

export { changed, push, flushSave, bindPersistence };
