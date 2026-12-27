import { session } from '../session.js';
import { syncTrack } from '../components/timeline.js';
import { time } from '../engine/graph.js';
import { now, html } from '../ui/base.js';
import { ic } from '../components/controls.js';
import { sync } from '../media/projection.js';
import { checkTutorial } from './tutorial.js';
import { updateTime, bars } from '../ui/toolbar.js';
import { overlay } from '../ui/canvas.js';

function loopFrameBounds() {
  const canvas = session.project?.canvas;
  const fps = canvas?.fps || 60;
  const loopDuration = canvas?.loopDuration || 10;
  const totalLast = Math.max(0, Math.ceil(fps * loopDuration) - 1);
  const rawIn = session.timelineLoopIn ?? canvas?.loopIn;
  const rawOut = session.timelineLoopOut ?? canvas?.loopOut;
  const hasIn =
    rawIn != null &&
    Number.isFinite(rawIn) &&
    rawIn >= 0 &&
    rawIn < loopDuration;
  const hasOut =
    rawOut != null &&
    Number.isFinite(rawOut) &&
    rawOut > 0 &&
    rawOut <= loopDuration;
  let startSec = 0;
  let endSec = loopDuration;
  if (hasIn && hasOut) {
    if (rawIn < rawOut) {
      startSec = rawIn;
      endSec = rawOut;
    }
  } else if (hasIn) {
    startSec = rawIn;
  } else if (hasOut) {
    endSec = rawOut;
  }
  const minFrame = Math.min(totalLast, Math.max(0, Math.round(startSec * fps)));
  const maxFrame =
    endSec === loopDuration
      ? totalLast
      : Math.min(totalLast, Math.max(minFrame, Math.round(endSec * fps) - 1));
  return { minFrame, maxFrame };
}

function play(value = !session.playing) {
  session.playing = value;
  if (session.playing && session.project?.canvas) {
    const { minFrame, maxFrame } = loopFrameBounds();
    if (session.frame < minFrame || session.frame > maxFrame) {
      session.frame = minFrame;
      session.dirty = true;
    }
  }
  syncTrack(time(), session.playing && !session.tutorial);
  session.lastFrame = now();
  if (typeof document !== 'undefined' && document.querySelector('#play'))
    html('#play', ic(session.playing ? 'pause' : 'play'));
  sync('TRANSPORT_SYNC');
  checkTutorial();
}

function seek(v) {
  play(false);
  const canvas = session.project?.canvas;
  const fps = canvas?.fps || 60;
  const loopDuration = canvas?.loopDuration || 10;
  const totalLast = Math.max(0, Math.ceil(fps * loopDuration) - 1);
  const target = Number.isFinite(v) ? Math.round(v) : 0;
  session.frame = Math.min(totalLast, Math.max(0, target));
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

export { seek, play, setTool, loopFrameBounds };
