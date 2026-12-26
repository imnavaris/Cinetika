const u16 = (v) => [(v >>> 8) & 255, v & 255];
const u32 = (v) => [
  (v >>> 24) & 255,
  (v >>> 16) & 255,
  (v >>> 8) & 255,
  v & 255,
];
const str = (s) => Array.from(s, (c) => c.charCodeAt(0));
const cat = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
};
const box = (type, ...payload) => {
  const body = cat(...payload);
  return cat(new Uint8Array([...u32(body.length + 8), ...str(type)]), body);
};
const fullBox = (type, version, flags, ...payload) =>
  box(
    type,
    new Uint8Array([
      version,
      (flags >> 16) & 255,
      (flags >> 8) & 255,
      flags & 255,
    ]),
    ...payload,
  );
const zeros = (n) => new Uint8Array(n);
const matrix = cat(
  new Uint8Array([...u32(0x00010000), ...u32(0), ...u32(0)]),
  new Uint8Array([...u32(0), ...u32(0x00010000), ...u32(0)]),
  new Uint8Array([...u32(0), ...u32(0), ...u32(0x40000000)]),
);

function avc1(width, height, avcC) {
  const compressor = zeros(32);
  return box(
    'avc1',
    zeros(6),
    new Uint8Array(u16(1)),
    zeros(16),
    new Uint8Array([...u16(width), ...u16(height)]),
    new Uint8Array([...u32(0x00480000), ...u32(0x00480000)]),
    zeros(4),
    new Uint8Array(u16(1)),
    compressor,
    new Uint8Array([...u16(0x0018), ...u16(0xffff)]),
    box('avcC', avcC),
  );
}

function stbl(samples, avcC, width, height, chunkOffsets) {
  const sizes = samples.map((s) => s.data.length),
    syncs = samples
      .map((s, i) => (s.type === 'key' ? i + 1 : 0))
      .filter(Boolean),
    stsd = fullBox(
      'stsd',
      0,
      0,
      new Uint8Array(u32(1)),
      avc1(width, height, avcC),
    ),
    stts = fullBox(
      'stts',
      0,
      0,
      new Uint8Array([
        ...u32(1),
        ...u32(samples.length),
        ...u32(samples[0].delta),
      ]),
    ),
    stss = fullBox(
      'stss',
      0,
      0,
      new Uint8Array([...u32(syncs.length), ...syncs.flatMap(u32)]),
    ),
    stsc = fullBox(
      'stsc',
      0,
      0,
      new Uint8Array([...u32(1), ...u32(1), ...u32(1), ...u32(1)]),
    ),
    stsz = fullBox(
      'stsz',
      0,
      0,
      new Uint8Array([
        ...u32(0),
        ...u32(samples.length),
        ...sizes.flatMap(u32),
      ]),
    ),
    stco = fullBox(
      'stco',
      0,
      0,
      new Uint8Array([
        ...u32(chunkOffsets.length),
        ...chunkOffsets.flatMap(u32),
      ]),
    );
  return box(
    'stbl',
    stsd,
    stts,
    ...(syncs.length ? [stss] : []),
    stsc,
    stsz,
    stco,
  );
}

function moov({ width, height, timescale, samples, avcC, chunkOffsets }) {
  const duration = samples.length * samples[0].delta;
  const mvhd = fullBox(
    'mvhd',
    0,
    0,
    cat(
      zeros(8),
      new Uint8Array([...u32(timescale), ...u32(duration)]),
      new Uint8Array([...u32(0x00010000), ...u16(0x0100), ...u16(0)]),
      zeros(8),
      matrix,
      zeros(24),
      new Uint8Array(u32(2)),
    ),
  );
  const tkhd = fullBox(
    'tkhd',
    0,
    3,
    cat(
      zeros(8),
      new Uint8Array([...u32(1), ...u32(0), ...u32(duration)]),
      zeros(8),
      new Uint8Array([...u16(0), ...u16(0), ...u16(0), ...u16(0)]),
      matrix,
      new Uint8Array([...u32(width << 16), ...u32(height << 16)]),
    ),
  );
  const mdhd = fullBox(
    'mdhd',
    0,
    0,
    cat(
      zeros(8),
      new Uint8Array([
        ...u32(timescale),
        ...u32(duration),
        ...u16(0x55c4),
        ...u16(0),
      ]),
    ),
  );
  const hdlr = fullBox(
    'hdlr',
    0,
    0,
    cat(
      zeros(4),
      new Uint8Array(str('vide')),
      zeros(12),
      new Uint8Array([...str('VideoHandler'), 0]),
    ),
  );
  const vmhd = fullBox(
    'vmhd',
    0,
    1,
    new Uint8Array([...u16(0), ...u16(0), ...u16(0), ...u16(0)]),
  );
  const url = fullBox('url ', 0, 1);
  const dref = fullBox('dref', 0, 0, new Uint8Array([...u32(1)]), url);
  const dinf = box('dinf', dref);
  const minf = box(
    'minf',
    vmhd,
    dinf,
    stbl(samples, avcC, width, height, chunkOffsets),
  );
  const mdia = box('mdia', mdhd, hdlr, minf);
  const trak = box('trak', tkhd, mdia);
  return box('moov', mvhd, trak);
}

export function construirMp4({
  width,
  height,
  fps,
  avcC,
  samples,
  timescale = 90000,
}) {
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1
  )
    throw Error('Dimensiones MP4 inválidas');
  if (!avcC || !avcC.length) throw Error('Falta configuración AVC (avcC)');
  if (!Array.isArray(samples) || !samples.length)
    throw Error('Sin cuadros para MP4');
  const rate = Number(fps);
  const ts = Math.max(1, Math.round(timescale));
  const delta = Math.max(
    1,
    Math.round(ts / (Number.isFinite(rate) && rate > 0 ? rate : 30)),
  );
  const list = samples.map((s) => ({
    data: s.data instanceof Uint8Array ? s.data : new Uint8Array(s.data),
    type: s.type === 'key' ? 'key' : 'delta',
    delta,
  }));
  const ftyp = box(
    'ftyp',
    new Uint8Array(str('isom')),
    new Uint8Array(u32(512)),
    new Uint8Array(str('isomiso2avc1mp41')),
  );
  const sizes = list.map((s) => s.data.length);
  const payload = sizes.reduce((a, b) => a + b, 0);
  let zeroOffsets = new Array(list.length).fill(0);
  let probe = moov({
    width,
    height,
    timescale: ts,
    samples: list,
    avcC,
    chunkOffsets: zeroOffsets,
  });
  const dataStart = ftyp.length + probe.length + 8;
  const offsets = [];
  let at = dataStart;
  for (const size of sizes) {
    offsets.push(at);
    at += size;
  }
  const movie = moov({
    width,
    height,
    timescale: ts,
    samples: list,
    avcC,
    chunkOffsets: offsets,
  });
  const mdat = box('mdat', ...list.map((s) => s.data));
  return cat(ftyp, movie, mdat);
}
