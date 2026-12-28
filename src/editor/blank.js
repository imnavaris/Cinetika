import { uid, copy } from '../ui/base.js';
import { corners } from '../grafos.js';

function blank(title = 'Nueva composición') {
  return {
    schemaVersion: '1.0.0',
    id: uid(),
    title,
    author: '',
    notes: '',
    tags: [],
    createdAt: new Date().toISOString(),
    canvas: {
      width: 1080,
      height: 1350,
      preset: '4:5',
      fps: 60,
      bpm: 120,
      loopDuration: 10,
      seed: 42,
    },
    graph: { nodes: [], connections: [] },
    charOverrides: {},
    timeline: { tracks: [] },
    projection: {
      corners: copy(corners),
      softEdge: 0,
      invert: false,
      fadeSec: 0.4,
    },
    midiBindings: [],
  };
}

export { blank };
