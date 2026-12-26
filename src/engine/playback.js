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

function tick(ts) {
  requestAnimationFrame(tick);
  if (dialog.open) return;
  if (session.exporting || (stage && session.project.projection.freeze)) return;
  let elapsed = ts - session.lastFrame;
  session.lastFrame = ts;
  if (!session.playing && !session.dirty) return;
  let step = 1000 / session.project.canvas.fps;
  if (session.playing) {
    session.accum += Math.max(0, Math.min(250, elapsed));
    if (session.accum < step - 0.15 && !session.dirty) return;
    let frames = Math.max(0, floor((session.accum + 0.15) / step));
    session.accum -= frames * step;
    session.frame += frames;
    let end = round(
      session.project.canvas.loopDuration * session.project.canvas.fps,
    );
    if (session.frame >= end)
      if (session.loop) session.frame %= end;
      else {
        session.frame = end;
        play(false);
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

export { fontLoad, tick };
