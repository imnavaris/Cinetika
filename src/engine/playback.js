import { dialog } from '../components/dialog.js';
import { session } from '../session.js';
import { stage, floor, round, msg } from '../ui/base.js';
import { play } from '../editor/transport.js';
import { lerp } from '../primitivas.js';
import { render } from '../ui/canvas.js';
import { checkTutorial } from '../editor/tutorial.js';
import { fonts } from './fonts.js';
import { metrics } from './glyphs.js';
import { glyphBits } from './raster.js';

function loopFrameBounds(canvasCfg, loopInOverride, loopOutOverride) {
  const fps = canvasCfg?.fps || 60,
    dur = canvasCfg?.loopDuration || 10,
    rawIn = loopInOverride != null ? loopInOverride : canvasCfg?.loopIn,
    rawOut = loopOutOverride != null ? loopOutOverride : canvasCfg?.loopOut,
    hasIn =
      rawIn != null && Number.isFinite(rawIn) && rawIn >= 0 && rawIn < dur,
    hasOut =
      rawOut != null && Number.isFinite(rawOut) && rawOut > 0 && rawOut <= dur;
  let startSec = 0,
    endSec = dur;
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
  const start = round(startSec * fps),
    end = Math.max(start + 1, round(endSec * fps));
  return { start, end };
}

function tick(ts) {
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(tick);
  if (dialog?.open) return;
  if (session.exporting || (stage && session.project.projection.freeze)) return;
  let elapsed = ts - session.lastFrame;
  session.lastFrame = ts;
  if (!session.playing && !session.dirty) return;
  const fps = session.project.canvas.fps > 0 ? session.project.canvas.fps : 60;
  let step = 1000 / fps;
  if (session.playing) {
    session.accum += Math.max(0, Math.min(250, elapsed));
    if (session.accum < step - 0.15 && !session.dirty) return;
    let frames = Math.max(0, floor((session.accum + 0.15) / step));
    session.accum -= frames * step;
    const { start, end } = loopFrameBounds(
      session.project.canvas,
      session.timelineLoopIn,
      session.timelineLoopOut,
    );
    if (session.frame < start) {
      session.frame = start + Math.max(0, frames - 1);
    } else {
      session.frame += frames;
    }
    if (session.frame >= end) {
      if (session.loop) {
        const span = Math.max(1, end - start);
        session.frame = start + ((session.frame - start) % span);
      } else {
        session.frame = Math.max(start, end - 1);
        play(false);
      }
    }
    if (ts > session.lastForce)
      session.actualFPS = lerp(
        session.actualFPS,
        1000 / (ts - session.lastForce),
        0.08,
      );
    session.lastForce = ts;
  }
  try {
    render(session.dirty);
    if (!session.playing && !session.warmed) {
      // segundo pase en reposo: mide el coste real sin la textura de arranque
      session.warmed = true;
      render(false);
    }
    if (session.tutorial) checkTutorial();
  } catch (err) {
    session.dirty = false;
    session.playing = false;
    msg('Error de evaluación: ' + err.message);
    console.error(err);
  }
}

function fontLoad() {
  for (let f of fonts.slice(0, 14)) {
    if (f === 'Georgia') continue;
    document.fonts
      .load(`500 18px "${f}"`)
      .then(() => {
        metrics.clear();
        glyphBits.clear();
        session.dirty = true;
      })
      .catch(() => {});
  }
}

export { fontLoad, tick, loopFrameBounds };
