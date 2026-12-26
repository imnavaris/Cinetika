import { session } from '../session.js';
import { range, idx } from '../grafos.js';
import { node, sel } from '../engine/graph.js';
import { msg, now } from '../ui/base.js';
import { lerp } from '../primitivas.js';
import { sync } from './projection.js';
import { inspect } from '../ui/inspector.js';
import { push, changed } from '../editor/persistence.js';

async function midiStart() {
  try {
    session.midi = await navigator.requestMIDIAccess();
    let bind = () => {
      for (let input of session.midi.inputs.values())
        input.onmidimessage = ({ data: [status, id, value] }) => {
          if ((status & 240) !== 176) return;
          session.cc[id] = Number.isFinite(value) ? value / 127 : 0;
          let ch = status & 15;
          if (session.learn) {
            let [min, max] = range(
                session.learn.key,
                idx(node(session.learn.nodeId)),
              ),
              b = { ...session.learn, channel: ch, cc: id, min, max },
              ex = session.project.midiBindings.findIndex(
                (m) => m.channel === ch && m.cc === id && m.key === b.key,
              );
            if (ex >= 0) session.project.midiBindings[ex] = b;
            else session.project.midiBindings.push(b);
            session.learn = null;
            msg('Control MIDI asignado');
          }
          let hit = false;
          for (let m of session.project.midiBindings)
            if (m.cc === id && ch === m.channel && node(m.nodeId)) {
              hit = true;
              let n = node(m.nodeId);
              n.params[m.key] = lerp(m.min, m.max, session.cc[id]);
              sync('PARAM_PATCH', {
                nodeId: m.nodeId,
                key: m.key,
                value: n.params[m.key],
              });
              if (n === sel() && now() - session.midiInspect > 60) {
                session.midiInspect = now();
                inspect();
              }
            }
          if (hit) {
            if (now() - session.midiPush > 1000) {
              push('midi');
              session.midiPush = now();
            }
            changed();
          }
          session.dirty = true;
        };
    };
    bind();
    session.midi.onstatechange = bind;
    msg(session.learn ? 'Mueva un controlador MIDI' : 'MIDI conectado');
  } catch {
    session.learn = null;
    msg('Web MIDI no disponible o permiso denegado');
  }
}

export { midiStart };
