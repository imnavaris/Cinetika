import { session } from '../session.js';
import { syncTrack } from '../components/timeline.js';
import { time } from '../engine/graph.js';
import { now, html } from '../ui/base.js';
import { ic } from '../components/controls.js';
import { sync } from '../media/projection.js';
import { checkTutorial } from './tutorial.js';
import { updateTime, bars } from '../ui/toolbar.js';
import { overlay } from '../ui/canvas.js';

function play(value = !session.playing) {
  session.playing = value;
  syncTrack(time(), session.playing && !session.tutorial);
  session.lastFrame = now();
  html('#play', ic(session.playing ? 'pause' : 'play'));
  sync('TRANSPORT_SYNC');
  checkTutorial();
}

function seek(v) {
  play(false);
  const { fps, loopDuration } = session.project.canvas;
  const last = Math.max(0, Math.ceil(fps * loopDuration) - 1);
  session.frame = Number.isFinite(v)
    ? Math.min(last, Math.max(0, Math.round(v)))
    : 0;
  session.dirty = true;
  updateTime();
  sync('TRANSPORT_SYNC');
}

function setTool(v) {
  session.tool = v;
  bars();
  overlay();
  checkTutorial();
}

export { seek, play, setTool };
