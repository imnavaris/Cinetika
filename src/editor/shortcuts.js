import { sound, audioUpdate } from '../media/audio.js';
import { act } from './actions.js';
import { stage, msg, validProject, $ } from '../ui/base.js';
import { session } from '../session.js';
import { dialog, close } from '../components/dialog.js';
import { reference } from '../ui/encyclopedia.js';
import { copiarSeleccion, pegar } from './clipboard.js';
import { store } from './storage.js';
import { pref } from './preferences.js';
import { load } from './project.js';
import { sync } from '../media/projection.js';
import { seek, play, setTool } from './transport.js';
import { position } from '../ui/canvas.js';
import { toggleFull } from '../ui/toolbar.js';
import { graph, fitGraph } from '../ui/graph.js';
import { inspect, refocus, setParam } from '../ui/inspector.js';

function bindShortcuts() {
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (el) {
      sound();
      act(...el.dataset.act.split(':'));
    }
  });
  window.onkeydown = (e) => {
    if (stage || session.exporting) return;
    const k = e.key.toLowerCase(),
      ctrl = e.ctrlKey || e.metaKey;
    if (k === 'tab') return;
    if (
      !dialog.open &&
      (k === 'arrowleft' || k === 'arrowright') &&
      e.target?.getAttribute?.('role') === 'tab'
    ) {
      const list = [
        ...(e.target
          .closest('[role="tablist"]')
          ?.querySelectorAll('[role="tab"]') || []),
      ];
      const idx = list.indexOf(e.target);
      if (idx >= 0 && list.length > 1) {
        e.preventDefault();
        const next =
          list[
            (idx + (k === 'arrowright' ? 1 : -1) + list.length) % list.length
          ];
        next.focus();
        next.click();
        return;
      }
    }
    if (k === 'f1') {
      e.preventDefault();
      dialog.open ? close() : reference();
      return;
    }
    if (dialog.open) {
      if (k === 'enter' && session.modalOk) {
        e.preventDefault();
        session.modalOk();
        return;
      }
      if (k === 'escape') {
        e.preventDefault();
        session.modalCancel ? session.modalCancel() : close();
        return;
      }
      if (
        (k === 'delete' || k === 'backspace') &&
        session.dialogDelete &&
        !e.target?.matches?.('input,textarea,select')
      ) {
        e.preventDefault();
        session.dialogDelete();
      }
      return;
    }
    if (e.target?.matches?.('input,textarea,select') && !ctrl) return;
    let action;
    if (ctrl && (k === 'c' || k === 'v')) {
      if (e.target?.matches?.('input,textarea,select')) return;
      e.preventDefault();
      k === 'c' ? copiarSeleccion() : pegar();
      return;
    }
    if (ctrl)
      action = {
        z: e.shiftKey ? 'redo' : 'undo',
        y: 'redo',
        d: 'copy',
        s: 'save',
        e: 'export',
      }[k];
    else if (e.altKey && +k) {
      store(0, 'get', pref('slot' + k)).then((p) => {
        if (!p) return msg('Ranura sin composición asignada');
        if (!validProject(p)) return msg('Ranura con datos inválidos');
        load(p);
      });
      e.preventDefault();
      return;
    } else if (e.shiftKey && ['b', 'f', 'i'].includes(k)) {
      const prop = { b: 'blackout', f: 'freeze', i: 'invert' }[k];
      session.project.projection[prop] = !session.project.projection[prop];
      sync('STAGE_FLAGS');
      msg(
        { b: 'Apagón', f: 'Congelación', i: 'Inversión' }[k] +
          (session.project.projection[prop] ? ' activado' : ' desactivado'),
      );
      return;
    } else if (e.shiftKey && e.code === 'Digit1') action = 'fit';
    else if (e.shiftKey && k === 'a') action = 'quick';
    else if (k === ' ') {
      if (
        e.target.closest(
          'button,a,summary,input,textarea,select,[role="button"],[tabindex]:not(#sheet)',
        )
      )
        return;
      e.preventDefault();
      if (!session.space) {
        session.space = true;
        session.panMoved = false;
        if (e.shiftKey) {
          seek(0);
          play(true);
          session.panMoved = true;
        }
      }
      return;
    } else if (k === 'escape') {
      if (document.body.classList.contains('zen')) {
        document.body.classList.remove('zen');
        position();
        fitGraph();
        return;
      }
      if (session.fullMode) {
        toggleFull(session.fullMode);
        return;
      }
      if (document.body.classList.contains('clean')) {
        document.body.classList.remove('clean');
        position();
      }
      const f = document.activeElement;
      session.selection = [];
      session.graphSel.clear();
      session.wire = null;
      session.box = null;
      setTool('V');
      graph();
      inspect();
      refocus(f);
      $('nav')?.classList.remove('open');
      $('aside')?.classList.remove('open');
      return;
    } else if (
      session.selection.length &&
      k.length === 1 &&
      !'mvptfhbldg,.'.includes(k)
    ) {
      setParam('char', e.key);
      inspect();
      return;
    } else if (k === 'm') {
      session.muted = !session.muted;
      audioUpdate();
      return;
    } else if (e.shiftKey && k === 'g') {
      action = 'grid';
    } else if ('vpt'.includes(k) && k.length === 1) {
      setTool(k.toUpperCase());
      return;
    } else if (k === 'z' && !e.shiftKey) {
      action = 'zen';
    } else
      action = {
        '.': 'next',
        ',': 'prev',
        g: 'guide',
        r: 'rules',
        b: 'bypass',
        d: 'display',
        l: 'lock',
        delete: 'delete',
        backspace: 'delete',
      }[k];
    if (action) {
      e.preventDefault();
      act(action);
    }
  };
  window.onkeyup = (e) => {
    if (e.code === 'Space' && session.space) {
      session.space = false;
      if (!session.panMoved) play();
    }
  };
}

export { bindShortcuts };
