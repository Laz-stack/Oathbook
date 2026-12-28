// Draws figures beside the game, so that nothing stops while they are made. Gets { id, h, q } and answers with the finished picture
globalThis.document ??= { createElement: () => new OffscreenCanvas(1, 1) };
const { draw } = await import('./drawing.js');
onmessage = e => { const { id, h, q } = e.data; try { const r = draw(h, q); postMessage({ id, ...r }, [r.d.buffer]); } catch (x) { postMessage({ id, wrong: String(x.stack || x) }); } };
postMessage({ ready: 1 });
