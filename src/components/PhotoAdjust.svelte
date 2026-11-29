<script>
  // 編集用：顔写真の位置と大きさを、ドラッグ・ピンチ・ホイールで調整する
  import { val, set } from '../lib/store.svelte.js';
  import Photo from './Photo.svelte';

  let { id } = $props();
  const g = (f) => val('people', id, f);
  const src = $derived(g('photo'));
  const zoom = $derived(Math.max(100, parseFloat(g('pz')) || 100));
  const posX = $derived(Number.isFinite(parseFloat(g('px'))) ? parseFloat(g('px')) : 50);
  const posY = $derived(Number.isFinite(parseFloat(g('py'))) ? parseFloat(g('py')) : 50);
  let geo = $state(null);
  let box = $state(null);

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const fmt = (v) => String(Math.round(v * 10) / 10);
  const putZoom = (v) => set('people', id, 'pz', fmt(clamp(v, 100, 300)));
  const putPos = (x, y) => { set('people', id, 'px', fmt(clamp(x, 0, 100))); set('people', id, 'py', fmt(clamp(y, 0, 100))); };
  const reset = () => { for (const f of ['pz', 'px', 'py']) set('people', id, f, '', true); };

  const pts = new Map();
  let startDist = 0, startZoom = 100;
  const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  function down(e) {
    try { box.setPointerCapture(e.pointerId); } catch (x) { /* 無視 */ }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) { startDist = dist(); startZoom = zoom; }
  }
  function move(e) {
    const prev = pts.get(e.pointerId);
    if (!prev || !geo) return;
    const cur = { x: e.clientX, y: e.clientY };
    pts.set(e.pointerId, cur);
    if (pts.size >= 2) { putZoom(startZoom * dist() / startDist); return; }
    const rx = geo.W - geo.w, ry = geo.H - geo.h;
    putPos(Math.abs(rx) > 1 ? posX + ((cur.x - prev.x) / rx) * 100 : posX,
           Math.abs(ry) > 1 ? posY + ((cur.y - prev.y) / ry) * 100 : posY);
  }
  const up = (e) => { pts.delete(e.pointerId); };
  function key(e) {
    const m = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
    if (m) { e.preventDefault(); putPos(posX + m[0], posY + m[1]); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); putZoom(zoom + 10); }
    else if (e.key === '-') { e.preventDefault(); putZoom(zoom - 10); }
  }
  $effect(() => {
    if (!box) return;
    const wheel = (e) => { e.preventDefault(); putZoom(zoom * Math.exp(-e.deltaY * 0.002)); };
    box.addEventListener('wheel', wheel, { passive: false });
    return () => box.removeEventListener('wheel', wheel);
  });
</script>

<div class="padj">
  <div class="pbox" bind:this={box} role="application" tabindex="0"
    aria-label="顔写真の位置と大きさの調整（ドラッグで移動、2本指で拡大縮小、矢印キーで移動、プラスとマイナスで拡大縮小）"
    onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={up} onkeydown={key}>
    <Photo {src} zoom={g('pz')} x={g('px')} y={g('py')} bind:geo />
  </div>
  <p class="hint2">ドラッグで移動 ／ 2本指で拡大縮小</p>
  <div class="adjBtns">
    <button type="button" class="photoBtn sq" onclick={() => putZoom(zoom - 10)} aria-label="縮小">−</button>
    <output class="zv">{Math.round(zoom)}%</output>
    <button type="button" class="photoBtn sq" onclick={() => putZoom(zoom + 10)} aria-label="拡大">＋</button>
    <button type="button" class="link" onclick={reset}>元に戻す</button>
  </div>
</div>
