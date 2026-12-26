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

async function doExport() {
  if (session.exporting) return;
  let ext = $('#ext').value.toLowerCase(),
    { width: W, height: H, fps: rate } = session.project.canvas,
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
      let z = Math.min(parseInt($('#factor').value), 4096 / Math.max(W, H)),
        c = canvas(round(W * z), round(H * z));
      ctx(c).drawImage(sheet, 0, 0, c.width, c.height);
      blob = await new Promise((r) =>
        c.toBlob(
          r,
          'image/' + ext,
          clamp(+$('#quality')?.value / 100 || 0.95, 0.6, 1),
        ),
      );
    } else {
      let fps = +$('#rate').value,
        frames = round(clamp(+$('#seconds').value, 1, 60) * fps),
        progress = $('#progress'),
        gif = ext === 'gif',
        cw,
        ch;
      if (gif) {
        let z = clamp(+$('#gifW').value, 64, W) / W;
        cw = Math.max(1, round(W * z));
        ch = Math.max(1, round(H * z));
      } else {
        // H.264 4:2:0 exige dimensiones pares; redondear abajo evita deformar.
        cw = Math.max(2, W - (W & 1));
        ch = Math.max(2, H - (H & 1));
      }
      let c = canvas(cw, ch),
        enc = gif
          ? new Gif(cw, ch, fps, +$('#colors').value, $('#dither').checked)
          : null;
      progress.hidden = false;
      progress.value = 0;
      session.project.canvas.fps = fps;
      session.cache.clear();
      let preparar = async (i) => {
          if (!dialog.open) throw Error('Exportación cancelada');
          session.frame = i;
          render(i === 0);
          ctx(c).drawImage(sheet, 0, 0, cw, ch);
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
        let bitrate = clamp(+$('#mbps').value, 4, 24) * 1e6,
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
            (v) => window.MediaRecorder && MediaRecorder.isTypeSupported(v),
          );
          if (!mime && ext === 'mp4') {
            mime = [
              'video/webm;codecs=vp9',
              'video/webm;codecs=vp8',
              'video/webm',
            ].find(
              (v) => window.MediaRecorder && MediaRecorder.isTypeSupported(v),
            );
            if (mime) outExt = 'webm';
          }
          if (!mime) throw Error('Códec no disponible. Pruebe GIF o WebM.');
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
    session.transparent = false;
    session.project.canvas.fps = rate;
    session.frame = old;
    session.playing = was;
    session.cache.clear();
    session.dirty = true;
    session.exporting = false;
    if (go) go.disabled = false;
    session.lastFrame = now();
  }
}

export { doExport };
