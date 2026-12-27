import { session } from '../session.js';
import { $, canvas, round, ctx, msg, now } from '../ui/base.js';
import { render, sheet } from '../ui/canvas.js';
import { portable } from './export.js';
import { csv, svg, download } from './files.js';
import { clamp } from '../primitivas.js';
import { Gif } from '../gif.js';
import { dialog, close } from '../components/dialog.js';
import { exportarMp4, grabarMediaRecorder } from './video.js';
import { sound } from './audio.js';
import { GlyphSet } from '../engine/glyphs.js';
import { PathSet, Field2D } from '../geometria.js';
import { paper, paint, scaleGlyphSet } from '../engine/layers.js';
import { find, node, time, edges } from '../engine/graph.js';
import { run } from '../engine/render.js';
import { idx } from '../grafos.js';

function canVectorScalePaper() {
  const target = node(session.project.graph.displayNodeId) || find(33);
  if (!target) return false;
  const conns = edges().filter((e) => !e.patch);
  const inEdge = conns.find((e) => e.toNode === target.id);
  const src = inEdge ? node(inEdge.fromNode) : null;
  const paperNode =
    idx(target) === 31 ? target : src && idx(src) === 31 ? src : null;
  if (!paperNode || paperNode.bypass) return false;
  const paperInEdge = conns.find((e) => e.toNode === paperNode.id);
  const upstream = paperInEdge ? node(paperInEdge.fromNode) : null;
  if (!upstream) return true;
  const cached = session.cache.get(upstream.id);
  return cached?.G instanceof GlyphSet && !cached?.I;
}

function isCanvasOutput(v) {
  if (!v) return false;
  if (
    typeof HTMLCanvasElement !== 'undefined' &&
    v instanceof HTMLCanvasElement
  )
    return true;
  return (
    typeof v.getContext === 'function' &&
    !(v instanceof GlyphSet) &&
    !(v instanceof PathSet) &&
    !(v instanceof Field2D)
  );
}

function renderRasterScaled(cq, z, W, H, cw, ch) {
  cq.imageSmoothingEnabled = true;
  cq.imageSmoothingQuality = 'high';
  const v = session.output;
  if (z > 1) {
    if (v instanceof GlyphSet) {
      if (!session.transparent) {
        const paperNode = find(31);
        if (paperNode && !paperNode.bypass) {
          cq.save();
          cq.scale(z, z);
          paper(cq, paperNode.params, W, H, time());
          cq.restore();
        } else {
          cq.fillStyle = '#ffffff';
          cq.fillRect(0, 0, cw, ch);
        }
      }
      paint(cq, scaleGlyphSet(v, z), cw, ch);
      return;
    }
    if (v instanceof PathSet) {
      paint(cq, v, W, H);
      return;
    }
    if (canVectorScalePaper() && session.finalG instanceof GlyphSet) {
      const paperNode = find(31);
      if (paperNode && !paperNode.bypass && !session.transparent) {
        cq.save();
        cq.scale(z, z);
        paper(cq, paperNode.params, W, H, time());
        cq.restore();
      }
      paint(cq, scaleGlyphSet(session.finalG, z), cw, ch);
      return;
    }
    if (isCanvasOutput(v) && session.project?.graph?.nodes?.length) {
      try {
        session.exportScale = z;
        session.cache.clear();
        const scaledOut = run(true);
        if (scaledOut instanceof GlyphSet && !session.transparent) {
          const paperNode = find(31);
          if (paperNode && !paperNode.bypass) {
            cq.save();
            cq.scale(z, z);
            paper(cq, paperNode.params, W, H, time());
            cq.restore();
          } else {
            cq.fillStyle = '#ffffff';
            cq.fillRect(0, 0, cw, ch);
          }
        }
        if (scaledOut) paint(cq, scaledOut, W, H);
        else cq.drawImage(sheet, 0, 0, cw, ch);
        return;
      } finally {
        session.exportScale = 1;
        session.cache.clear();
        session.dirty = true;
        try {
          run(true);
        } catch {}
      }
    }
  }
  cq.drawImage(sheet, 0, 0, cw, ch);
}

async function doExport() {
  if (session.exporting) return;
  let ext = $('#ext').value.toLowerCase(),
    { width: W, height: H, fps: rate, loopDuration } = session.project.canvas,
    old = session.frame,
    was = session.playing,
    blob,
    outExt = ext;
  session.playing = false;
  session.exporting = true;
  let go = $('[data-act=doExport]');
  if (go) go.disabled = true;
  try {
    session.transparent = !!$('#trans')?.checked;
    render(true);
    if (ext === 'json') blob = await portable($('#pack').checked);
    else if (ext === 'csv') blob = csv();
    else if (ext === 'svg') blob = svg(session.finalG, $('#paths').checked);
    else if (['png', 'jpeg', 'webp'].includes(ext)) {
      let z = Math.min(
          parseInt($('#factor')?.value, 10) || 1,
          4096 / Math.max(W, H),
        ),
        cw = Math.max(1, round(W * z)),
        ch = Math.max(1, round(H * z)),
        c = canvas(cw, ch),
        cq = ctx(c);
      renderRasterScaled(cq, z, W, H, cw, ch);
      blob = await new Promise((r) =>
        c.toBlob(
          r,
          'image/' + ext,
          clamp(+$('#quality')?.value / 100 || 0.95, 0.6, 1),
        ),
      );
    } else {
      let rawFps = parseFloat($('#rate')?.value),
        fps = Number.isFinite(rawFps) && rawFps > 0 ? rawFps : rate || 30,
        useRange =
          $('#exportRange')?.value === 'Rango de bucle' &&
          (session.timelineLoopIn != null || session.timelineLoopOut != null),
        rawSec = parseFloat($('#seconds')?.value),
        sec = clamp(
          Number.isFinite(rawSec) ? rawSec : loopDuration || 10,
          0.1,
          60,
        ),
        startFrame = useRange
          ? Math.max(0, round((session.timelineLoopIn ?? 0) * fps))
          : 0,
        endFrame = useRange
          ? Math.max(
              startFrame + 1,
              round((session.timelineLoopOut ?? loopDuration) * fps),
            )
          : Math.max(1, round(sec * fps)),
        frames = Math.max(1, endFrame - startFrame),
        progress = $('#progress'),
        gif = ext === 'gif',
        cw,
        ch;
      if (gif) {
        const rawGifW = parseFloat($('#gifW')?.value);
        let z =
          clamp(Number.isFinite(rawGifW) ? rawGifW : 360, 64, W) / (W || 1);
        cw = Math.max(1, round(W * z));
        ch = Math.max(1, round(H * z));
      } else {
        // H.264 4:2:0 exige dimensiones pares; redondear abajo evita deformar.
        cw = Math.max(2, W - (W & 1));
        ch = Math.max(2, H - (H & 1));
      }
      let c = canvas(cw, ch),
        cq = ctx(c),
        rawColors = parseFloat($('#colors')?.value),
        colors = Number.isFinite(rawColors) && rawColors >= 2 ? rawColors : 128,
        enc = gif ? new Gif(cw, ch, fps, colors, $('#dither').checked) : null;
      cq.imageSmoothingEnabled = true;
      cq.imageSmoothingQuality = 'high';
      progress.hidden = false;
      progress.value = 0;
      session.project.canvas.fps = fps;
      session.cache.clear();
      let preparar = async (i) => {
          if (!dialog.open) throw Error('Exportación cancelada');
          session.frame = startFrame + i;
          render(i === 0);
          cq.clearRect(0, 0, cw, ch);
          cq.drawImage(sheet, 0, 0, cw, ch);
        },
        avanzar = (i) => {
          progress.value = (i + 1) / frames;
          $('#exportInfo').textContent = `Cuadro ${i + 1} de ${frames}`;
        };
      if (gif) {
        for (let i = 0; i < frames; i++) {
          await preparar(i);
          enc.frame(c);
          avanzar(i);
        }
        blob = enc.blob();
      } else {
        const rawMbps = parseFloat($('#mbps')?.value);
        let bitrate =
            clamp(Number.isFinite(rawMbps) ? rawMbps : 8, 4, 24) * 1e6,
          listo = false,
          mimes =
            ext === 'mp4'
              ? [
                  'video/mp4;codecs=avc1.42E01E',
                  'video/mp4;codecs=avc1.42001E',
                  'video/mp4;codecs=avc1',
                  'video/mp4;codecs=h264',
                  'video/mp4',
                ]
              : [
                  'video/webm;codecs=vp9',
                  'video/webm;codecs=vp8',
                  'video/webm',
                ];
        if (ext === 'mp4') {
          try {
            let mp4 = await exportarMp4(
              c,
              fps,
              frames,
              bitrate,
              preparar,
              avanzar,
            );
            if (mp4) {
              blob = mp4;
              listo = true;
            }
          } catch (err) {
            if (/cancelada/i.test(err?.message || '')) throw err;
            if ($('#exportInfo'))
              $('#exportInfo').textContent =
                'MP4 directo no disponible; probando grabador…';
            session.cache.clear();
          }
        }
        if (!listo) {
          let mime = mimes.find(
            (v) =>
              typeof MediaRecorder !== 'undefined' &&
              MediaRecorder.isTypeSupported?.(v),
          );
          if (!mime && ext === 'mp4') {
            mime = [
              'video/webm;codecs=vp9',
              'video/webm;codecs=vp8',
              'video/webm',
            ].find(
              (v) =>
                typeof MediaRecorder !== 'undefined' &&
                MediaRecorder.isTypeSupported?.(v),
            );
            if (mime) outExt = 'webm';
          }
          if (!mime)
            throw Error(
              ext === 'mp4'
                ? 'MP4 y WebM no están disponibles en este navegador. Pruebe GIF o SVG.'
                : 'Grabación WebM no disponible en este navegador. Pruebe GIF o SVG.',
            );
          blob = await grabarMediaRecorder(
            c,
            fps,
            frames,
            mime,
            bitrate,
            preparar,
            avanzar,
          );
        }
      }
    }
    if (!blob) throw Error('No se pudo codificar el archivo');
    download(blob, outExt);
    sound('export_done');
    let aviso = ext === 'mp4' && outExt !== 'mp4';
    close();
    msg(
      aviso
        ? 'MP4 no disponible en este navegador; se guardó WebM'
        : 'Exportación terminada',
    );
  } catch (err) {
    if ($('#exportInfo')) $('#exportInfo').textContent = err.message;
    else msg(err.message);
  } finally {
    session.project.canvas.width = W;
    session.project.canvas.height = H;
    session.transparent = false;
    session.project.canvas.fps = rate;
    session.frame = old;
    session.playing = was;
    session.cache.clear();
    session.dirty = true;
    session.exporting = false;
    if (go) go.disabled = false;
    session.lastFrame = now();
    try {
      render(true);
    } catch {}
  }
}

export { doExport, renderRasterScaled };
