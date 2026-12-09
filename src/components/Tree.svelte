<script>
  import { TREE, COL, ROW, MX, TOP, R, LAB, BW } from '../../shared/family.js';
  import { app, val } from '../lib/store.svelte.js';
  import { okPhoto } from '../lib/photo.js';
  import Photo from './Photo.svelte';

  const T = $derived(TREE[app.side]);

  const geo = $derived.by(() => {
    const by = {};
    T.nodes.forEach((n) => (by[n.k] = n));
    const X = (n) => MX + n.c * COL;
    const Y = (n) => TOP + n.r * ROW;
    const circ = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 `;
    let d = '', rings = '';
    for (const u of T.units) {
      const ps = u.p.map((k) => by[k]), ks = u.k.map((k) => by[k]);
      const cy = Y(ps[0]), br = cy + (u.bar ?? 100);   // 横線の高さ。重なる家どうしは、unit に bar を指定してずらす
      let sx, sy;
      if (u.couple) {
        const x1 = X(ps[0]), x2 = X(ps[1]);
        sx = (x1 + x2) / 2; sy = cy;
        d += `M${x1 + R} ${cy} H${x2 - R} `;
        rings += circ(sx - 3.5, cy, 5) + circ(sx + 3.5, cy, 5);
      } else { sx = X(ps[0]); sy = cy + LAB; }
      const xs = ks.map(X);
      d += `M${sx} ${sy} V${br} M${Math.min(sx, ...xs)} ${br} H${Math.max(sx, ...xs)} `;
      for (const k of ks) d += `M${X(k)} ${br} V${Y(k) - R - 3} `;
    }
    const maxC = Math.max(...T.nodes.map((n) => n.c));
    const maxR = Math.max(...T.nodes.map((n) => n.r));
    return {
      d, rings,
      W: Math.round(MX * 2 + maxC * COL),
      H: TOP + maxR * ROW + LAB + 24,
      nodes: T.nodes.map((n) => ({ ...n, left: X(n) - BW / 2, top: Y(n) - R - 4 }))
    };
  });

  // 家を切り替えたとき・開いたときに、新郎（新婦）の丸が横の真ん中に来る位置まで、自動でスクロールする
  let scroller = $state(null);
  $effect(() => {
    const me = geo.nodes.find((n) => n.self);
    if (scroller && me) scroller.scrollTo({ left: Math.max(0, me.left + BW / 2 + 16 - scroller.clientWidth / 2) });
  });

  const nameOf = (n) => val('people', n.k, 'name') || (n.self ? '［氏名］' : '［お名前］');
</script>

<div class="scroller" bind:this={scroller}>
  <div class="tree" style:--side={T.color} style:width="{geo.W}px" style:height="{geo.H}px">
    <svg width={geo.W} height={geo.H} viewBox="0 0 {geo.W} {geo.H}" aria-hidden="true">
      <path d={geo.d} fill="none" stroke="#111" stroke-width="1" stroke-linejoin="round" />
      <path d={geo.rings} fill="#fff" stroke="#111" stroke-width="1" />
    </svg>
    {#each geo.nodes as n (n.k)}
      {@const ph = val('people', n.k, 'photo')}
      <button type="button" class="node" class:late={val('people', n.k, 'late') === '1'} aria-pressed={app.sel === n.k}
        style:left="{n.left}px" style:top="{n.top}px" style:width="{BW}px"
        onclick={() => (app.sel = app.sel === n.k ? null : n.k)}>
        <span class="av" class:self={n.self} class:long={n.mark.length > 1}>
          {#if okPhoto(ph)}<Photo src={ph} zoom={val('people', n.k, 'pz')} x={val('people', n.k, 'px')} y={val('people', n.k, 'py')} />{:else}{n.mark}{/if}
        </span>
        <span class="rel" class:self={n.self}>{n.rel}{#if val('people', n.k, 'late') === '1'}<i class="lt">故</i>{/if}</span>
        <span class="nm" class:self={n.self}>{nameOf(n)}</span>
        {#if val('people', n.k, 'live')}<span class="org">{val('people', n.k, 'live')}</span>{/if}
      </button>
    {/each}
  </div>
</div>
