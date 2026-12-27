import { round, now } from '../ui/base.js';
import { construirMp4 } from '../mp4.js';

const codecsMp4 = [
  'avc1.420033',
  'avc1.420028',
  'avc1.42001f',
  'avc1.640033',
  'avc1.640028',
  'avc1.4d0028',
];

async function elegirCodecMp4(width, height, fps, bitrate) {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined')
    return null;
  for (let codec of codecsMp4) {
    let config = {
      codec,
      width,
      height,
      bitrate,
      framerate: fps,
      avc: { format: 'avc' },
    };
    try {
      let r = await VideoEncoder.isConfigSupported(config);
      if (r?.supported) return r.config || config;
    } catch {}
  }
  return null;
}

function esperarCuadro(targetMs) {
  return new Promise((resolve) => {
    const remaining = targetMs - now();
    const raf =
      typeof requestAnimationFrame === 'function'
        ? (fn) => requestAnimationFrame(() => fn())
        : (fn) => setTimeout(fn, 0);
    if (remaining <= 2) {
      raf(resolve);
      return;
    }
    setTimeout(() => raf(resolve), Math.min(250, Math.max(0, remaining - 2)));
  });
}

async function exportarMp4(c, fps, frames, bitrate, preparar, avanzar) {
  let config = await elegirCodecMp4(c.width, c.height, fps, bitrate);
  if (!config) return null;
  let chunks = [],
    avcC = null,
    fallo = null,
    encoder = new VideoEncoder({
      output(chunk, meta) {
        if (!avcC && meta?.decoderConfig?.description) {
          let d = meta.decoderConfig.description,
            u =
              d instanceof ArrayBuffer
                ? new Uint8Array(d.slice(0))
                : d.buffer
                  ? new Uint8Array(
                      d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength),
                    )
                  : new Uint8Array(d);
          if (u.length) avcC = u;
        }
        let data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        chunks.push({ data, type: chunk.type });
      },
      error(e) {
        fallo = e;
      },
    });
  try {
    encoder.configure(config);
    let keyEvery = Math.max(1, round(fps * 2)),
      us = (x) => Math.max(1, round(x * 1e6));
    for (let i = 0; i < frames; i++) {
      await preparar(i);
      if (fallo) throw fallo;
      let vf = new VideoFrame(c, {
        timestamp: us(i / fps),
        duration: us(1 / fps),
      });
      encoder.encode(vf, { keyFrame: i % keyEvery === 0 });
      vf.close();
      avanzar?.(i);
      if (encoder.encodeQueueSize > 6) await encoder.flush();
      if (fallo) throw fallo;
    }
    await encoder.flush();
    if (fallo) throw fallo;
    if (!avcC)
      throw Error('El codificador H.264 no entregó la configuración avcC');
    if (!chunks.length) throw Error('El codificador H.264 no produjo cuadros');
    return new Blob(
      [
        construirMp4({
          width: c.width,
          height: c.height,
          fps,
          avcC,
          samples: chunks,
        }),
      ],
      { type: 'video/mp4' },
    );
  } finally {
    try {
      if (encoder.state !== 'closed') encoder.close();
    } catch {}
  }
}

async function grabarMediaRecorder(
  c,
  fps,
  frames,
  mime,
  bitrate,
  preparar,
  avanzar,
) {
  if (
    typeof MediaRecorder === 'undefined' ||
    typeof c?.captureStream !== 'function'
  )
    throw Error('Grabación WebM no disponible en este navegador');
  let stream = c.captureStream(0),
    pista = stream.getVideoTracks()[0],
    chunks = [],
    rec = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: bitrate,
    }),
    done = new Promise((ok, bad) => {
      rec.onstop = () => ok(new Blob(chunks, { type: mime }));
      rec.onerror = (e) => bad(e.error || Error('MediaRecorder falló'));
    });
  try {
    rec.ondataavailable = (e) => {
      if (e.data?.size) chunks.push(e.data);
    };
    rec.start();
    const frameMs = 1000 / Math.max(1, fps);
    let start = now();
    for (let i = 0; i < frames; i++) {
      await preparar(i);
      if (typeof pista?.requestFrame === 'function') pista.requestFrame();
      avanzar?.(i);
      await esperarCuadro(start + (i + 1) * frameMs);
    }
    rec.stop();
    return await done;
  } finally {
    stream.getTracks().forEach((t) => t.stop());
    if (rec.state !== 'inactive') {
      try {
        rec.stop();
      } catch {}
    }
  }
}

export { exportarMp4, grabarMediaRecorder };
