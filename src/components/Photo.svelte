<script>
  // 写真を、枠いっぱい（拡大率100%）を基準に、拡大率と位置を指定して表示する
  let { src, zoom = '', x = '', y = '', geo = $bindable(null) } = $props();
  const num = (v, d) => { const f = parseFloat(v); return Number.isFinite(f) ? f : d; };
  const z = $derived(Math.max(100, num(zoom, 100)));
  const px = $derived(num(x, 50));
  const py = $derived(num(y, 50));
  let W = $state(0), H = $state(0);
  let nat = $state({ w: 0, h: 0 });
  $effect(() => {
    if (!nat.w || !W || !H) { geo = null; return; }
    const s = Math.max(W / nat.w, H / nat.h) * (z / 100);
    const w = nat.w * s, h = nat.h * s;
    geo = { w, h, l: (W - w) * (px / 100), t: (H - h) * (py / 100), W, H, z };
  });
  const style = $derived(geo ? `width:${geo.w}px;height:${geo.h}px;left:${geo.l}px;top:${geo.t}px` : 'width:100%;height:100%;left:0;top:0;object-fit:cover');
</script>

<span class="pf" bind:clientWidth={W} bind:clientHeight={H}>
  <img {src} alt="" {style} draggable="false" onload={(e) => (nat = { w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} />
</span>
