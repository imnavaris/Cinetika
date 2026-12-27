import { session } from '../session.js';
import { pref, getPref, setPref } from '../editor/preferences.js';
import { now, html, msg, round } from '../ui/base.js';
import { hash } from '../ruido.js';
import { ic } from '../components/controls.js';

const sounds = {
  ui_click: 0.65,
  ui_toggle_on: 0.7,
  ui_toggle_off: 0.6,
  ui_tick: 0.28,
  node_connect: 0.8,
  node_disconnect: 0.55,
  node_add: 0.72,
  canvas_select: 0.45,
  save_ok: 0.7,
  export_done: 0.8,
  error_soft: 0.55,
};

async function initAudio() {
  try {
    const AudioCtx =
      globalThis.AudioContext || globalThis.webkitAudioContext || null;
    if (!AudioCtx) return;
    const ac = new AudioCtx();
    session.ac = ac;
    session.master = ac.createGain?.();
    if (session.master) {
      session.master.connect(ac.destination);
      const vol = Number.isFinite(session.volume)
        ? session.volume
        : getPref('uiVolume', 0.25);
      const soundOn = !session.muted && getPref('uiSound', true);
      session.master.gain.value = soundOn ? vol : 0;
    }
    let raw = pref('sample');
    if (!raw && typeof fetch === 'function') {
      let r = await fetch('assets/ui_click.ogg', {
        signal: AbortSignal.timeout?.(1500),
      });
      if (!r?.ok) return;
      raw = btoa(String.fromCharCode(...new Uint8Array(await r.arrayBuffer())));
    }
    if (!raw || typeof atob !== 'function') return;
    session.sample = await ac.decodeAudioData(
      Uint8Array.from(atob(raw), (x) => x.charCodeAt(0)).buffer,
    );
  } catch {}
}

function sound(k = 'ui_click') {
  if (
    !session.sample ||
    session.muted ||
    !getPref('uiSound', true) ||
    !session.ac ||
    (k === 'ui_tick' && now() - session.lastSoundTick < 55)
  )
    return;
  if (k === 'ui_tick') session.lastSoundTick = now();
  try {
    let src = session.ac.createBufferSource?.(),
      gain = session.ac.createGain?.();
    if (!src) return;
    src.buffer = session.sample;
    if (src.playbackRate)
      src.playbackRate.value =
        (k === 'error_soft' ? 0.72 : 1) *
        (0.97 + 0.06 * hash(++session.soundNo));
    if (gain?.gain) gain.gain.value = sounds[k] ?? 0.65;
    if (gain && session.master) {
      src.connect(gain);
      gain.connect(session.master);
    } else if (session.master) {
      src.connect(session.master);
    }
    src.onended = () => {
      try {
        src.disconnect();
        gain?.disconnect();
      } catch {}
    };
    src.start();
  } catch {}
}

function initGesture() {
  try {
    session.audioReady ??= initAudio();
    session.ac?.resume?.()?.catch?.(() => {});
  } catch {}
}

function audioUpdate() {
  const vol = Number.isFinite(session.volume) ? session.volume : 0.25;
  pref('volume', vol);
  pref('mute', session.muted);
  setPref('uiVolume', vol);
  setPref('uiSound', !session.muted);
  if (session.master?.gain) session.master.gain.value = session.muted ? 0 : vol;
  if (
    typeof document !== 'undefined' &&
    document.querySelector('[data-act=audio]')
  )
    html('[data-act=audio]', ic(session.muted ? 'mute' : 'audio'));
}

async function microphone() {
  if (session.micStream) {
    session.micStream.getTracks().forEach((t) => t.stop());
    session.micStream = null;
    session.analyser = null;
    msg('Micrófono apagado');
    return;
  }
  try {
    initGesture();
    if (!navigator?.mediaDevices?.getUserMedia || !session.ac)
      throw Error('Micrófono no disponible');
    let stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    session.analyser = session.ac.createAnalyser();
    session.analyser.fftSize = 2048;
    session.ac.createMediaStreamSource(stream).connect(session.analyser);
    session.micStream = stream;
    msg('Micrófono activo');
  } catch {
    msg('Acceso al micrófono restringido');
  }
}

function fft(s) {
  if (!session.analyser || !session.ac) return 0;
  let a = new Uint8Array(1024);
  if (s === 'RMS') {
    session.analyser.getByteTimeDomainData(a);
    return Math.sqrt(
      a.reduce((z, x) => z + ((x - 128) / 128) ** 2, 0) / a.length,
    );
  }
  session.analyser.getByteFrequencyData(a);
  let [l, h] =
      s === 'Medios' ? [250, 2000] : s === 'Agudos' ? [2000, 12000] : [20, 250],
    b = a.slice(
      round((l * 2048) / session.ac.sampleRate),
      round((h * 2048) / session.ac.sampleRate),
    );
  return b.length ? b.reduce((s, x) => s + x, 0) / b.length / 255 : 0;
}

function bindAudio() {
  if (typeof document === 'undefined') return;
  document.addEventListener('pointerdown', initGesture, { once: true });
  document.addEventListener('keydown', initGesture, { once: true });
}

export { sound, fft, bindAudio, audioUpdate, microphone, sounds };
