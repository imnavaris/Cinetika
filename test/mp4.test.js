import test from 'node:test';
import assert from 'node:assert';
import { construirMp4 } from '../src/mp4.js';

const str = (u, a, b) => String.fromCharCode(...u.subarray(a, b));
const u32 = (u, a) =>
  ((u[a] << 24) | (u[a + 1] << 16) | (u[a + 2] << 8) | u[a + 3]) >>> 0;
const u16 = (u, a) => (u[a] << 8) | u[a + 1];

function boxes(u, start = 0, end = u.length) {
  const out = [];
  let p = start;
  while (p + 8 <= end) {
    const size = u32(u, p),
      type = str(u, p + 4, p + 8);
    assert.ok(size >= 8 && p + size <= end, `box ${type} fuera de rango`);
    out.push({
      type,
      start: p,
      size,
      payload: p + 8,
      end: p + size,
    });
    p += size;
  }
  assert.equal(p, end, 'bytes sobrantes al recorrer cajas');
  return out;
}
const child = (u, parent, type) => {
  const found = boxes(u, parent.payload, parent.end).find(
    (b) => b.type === type,
  );
  assert.ok(found, `falta caja ${type}`);
  return found;
};

function fixture(overrides = {}) {
  const avcC = new Uint8Array([
    1, 0x42, 0, 0x1f, 0xff, 0xe1, 0, 4, 0x67, 0x42, 0, 0x1f, 1, 0, 4, 0x68,
    0xce,
  ]);
  const samples = [
    { type: 'key', data: new Uint8Array([0, 0, 0, 2, 0x65, 0x88]) },
    { type: 'delta', data: new Uint8Array([0, 0, 0, 1, 0x41, 0x9a]) },
    { type: 'delta', data: new Uint8Array([0, 0, 0, 3, 0x41, 0x11, 0x22]) },
  ];
  return {
    width: 640,
    height: 360,
    fps: 30,
    avcC,
    samples,
    ...overrides,
  };
}

test('construirMp4 arma ftyp/moov/mdat con offsets reales', () => {
  const f = fixture(),
    u = construirMp4(f),
    top = boxes(u);
  assert.deepEqual(
    top.map((b) => b.type),
    ['ftyp', 'moov', 'mdat'],
  );
  assert.equal(str(u, top[0].payload, top[0].payload + 4), 'isom');
  const mdat = top[2];
  let at = mdat.payload,
    expected = [];
  for (const s of f.samples) {
    expected.push(at);
    for (const b of s.data) assert.equal(u[at++], b);
  }
  assert.equal(at, mdat.end);

  const moov = top[1],
    mvhd = child(u, moov, 'mvhd'),
    trak = child(u, moov, 'trak'),
    tkhd = child(u, trak, 'tkhd'),
    mdia = child(u, trak, 'mdia'),
    mdhd = child(u, mdia, 'mdhd'),
    hdlr = child(u, mdia, 'hdlr'),
    minf = child(u, mdia, 'minf'),
    stbl = child(u, minf, 'stbl');
  const ts = 90000,
    delta = Math.round(ts / f.fps),
    dur = f.samples.length * delta;
  assert.equal(u32(u, mvhd.payload + 12), ts);
  assert.equal(u32(u, mvhd.payload + 16), dur);
  assert.equal(u32(u, mdhd.payload + 12), ts);
  assert.equal(u32(u, mdhd.payload + 16), dur);
  assert.equal(str(u, hdlr.payload + 8, hdlr.payload + 12), 'vide');
  assert.equal(u32(u, tkhd.payload + 76) >>> 16, f.width);
  assert.equal(u32(u, tkhd.payload + 80) >>> 16, f.height);

  const stsd = child(u, stbl, 'stsd'),
    stts = child(u, stbl, 'stts'),
    stss = child(u, stbl, 'stss'),
    stsc = child(u, stbl, 'stsc'),
    stsz = child(u, stbl, 'stsz'),
    stco = child(u, stbl, 'stco');
  assert.equal(u32(u, stsd.payload + 4), 1);
  assert.equal(str(u, stsd.payload + 12, stsd.payload + 16), 'avc1');
  const avc1 = boxes(u, stsd.payload + 8, stsd.end)[0],
    avcC = boxes(u, avc1.payload + 78, avc1.end).find((b) => b.type === 'avcC');
  assert.ok(avcC, 'falta caja avcC');
  assert.deepEqual(
    Array.from(u.subarray(avcC.payload, avcC.end)),
    Array.from(f.avcC),
  );
  assert.equal(u16(u, avc1.payload + 24), f.width);
  assert.equal(u16(u, avc1.payload + 26), f.height);

  assert.equal(u32(u, stts.payload + 4), 1);
  assert.equal(u32(u, stts.payload + 8), f.samples.length);
  assert.equal(u32(u, stts.payload + 12), delta);
  assert.deepEqual(
    Array.from(u.subarray(stss.payload + 8, stss.end))
      .map((_, i, a) =>
        i % 4 === 0
          ? ((a[i] << 24) | (a[i + 1] << 16) | (a[i + 2] << 8) | a[i + 3]) >>> 0
          : undefined,
      )
      .filter((x) => x !== undefined),
    [1],
  );
  assert.equal(u32(u, stsc.payload + 4), 1);
  assert.equal(u32(u, stsc.payload + 12), 1);
  assert.equal(u32(u, stsz.payload + 4), 0);
  assert.equal(u32(u, stsz.payload + 8), f.samples.length);
  const sizes = [];
  for (let i = 0; i < f.samples.length; i++)
    sizes.push(u32(u, stsz.payload + 12 + i * 4));
  assert.deepEqual(
    sizes,
    f.samples.map((s) => s.data.length),
  );
  assert.equal(u32(u, stco.payload + 4), f.samples.length);
  const offsets = [];
  for (let i = 0; i < f.samples.length; i++)
    offsets.push(u32(u, stco.payload + 8 + i * 4));
  assert.deepEqual(offsets, expected);
});

test('construirMp4 valida entradas y soporta fps variable', () => {
  assert.throws(() => construirMp4(fixture({ width: 0 })));
  assert.throws(() => construirMp4(fixture({ avcC: new Uint8Array() })));
  assert.throws(() => construirMp4(fixture({ samples: [] })));
  const u = construirMp4(
      fixture({
        fps: 24,
        samples: [{ type: 'delta', data: new Uint8Array([1, 2, 3, 4]) }],
      }),
    ),
    top = boxes(u),
    moov = top[1],
    trak = child(u, moov, 'trak'),
    mdia = child(u, trak, 'mdia'),
    minf = child(u, mdia, 'minf'),
    stbl = child(u, minf, 'stbl');
  assert.equal(
    boxes(u, stbl.payload, stbl.end).some((b) => b.type === 'stss'),
    false,
  );
});
