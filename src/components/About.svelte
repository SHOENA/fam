<script>
  import { app, val, set } from '../lib/store.svelte.js';
  import Input from './Input.svelte';
  import { parseHist, HIST_MAX, HIST_LIM } from '../../shared/family.js';

  const site = (f, d) => val('site', 'main', f) || d;
  // 新郎は p='h'、新婦は p='j'。年表は hl・jl に「行の一覧」を JSON で持つ（w=時期、t=できごと、c=ひとこと）。
  const PEOPLE = [
    { p: 'h', name: 'groom', en: 'GROOM', ja: '新郎' },
    { p: 'j', name: 'bride', en: 'BRIDE', ja: '新婦' }
  ];
  // 旧形式（6行固定：h0w・h0t〜h5w・h5t）の入力も、hl が無いあいだは読んで引き継ぐ
  const legacy = (p) => [0, 1, 2, 3, 4, 5]
    .map((i) => ({ w: val('site', 'main', `${p}${i}w`), t: val('site', 'main', `${p}${i}t`), c: '' }))
    .filter((r) => r.w || r.t);
  const rows = (p) => {
    const raw = val('site', 'main', `${p}l`);
    const a = raw ? parseHist(raw) : null;
    return a || legacy(p);
  };
  const save = (p, a, now = false) => set('site', 'main', `${p}l`, JSON.stringify(a), now);
  const change = (p, i, k, v) => save(p, rows(p).map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const add = (p) => { if (rows(p).length < HIST_MAX) save(p, [...rows(p), { w: '', t: '', c: '' }], true); };
  const move = (p, i, d) => {
    const a = rows(p).slice(); const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    save(p, a, true);
  };
  const del = (p, i) => {
    const r = rows(p)[i];
    if ((r.w || r.t || r.c) && !confirm('この行を削除しますか？')) return;
    save(p, rows(p).filter((_, j) => j !== i), true);
  };
</script>

<section>
  <div class="page"><h2 class="display">About us</h2><p class="sub">ふたりの自己紹介</p></div>
  {#each PEOPLE as c, n (c.p)}
    {#if n > 0}
      <svg class="rings" width="30" height="18" viewBox="0 0 26 16" fill="none" aria-hidden="true">
        <circle cx="9" cy="8" r="6.5" stroke="#111" stroke-width="1.5" /><circle cx="17" cy="8" r="6.5" stroke="#111" stroke-width="1.5" />
      </svg>
    {/if}
    {@const list = rows(c.p)}
    <div class="who">
      <div class="fld">
        <span class="lab">{c.en}</span>
        {#if app.edit}<Input scope="site" id="main" field={c.name} label={c.ja} placeholder={`［${c.ja}］`} big />{:else}<span class="val">{site(c.name, `［${c.ja}］`)}</span>{/if}
      </div>
      <p class="lab hist">HISTORY</p>
      {#if app.edit}
        <ol class="tl me ed">
          {#each list as r, i (i)}
            <li>
              <span class="rail" aria-hidden="true"><i></i><b></b></span>
              <div class="body">
                <label class="vh" for={`hw-${c.p}-${i}`}>{c.ja} {i + 1}行目 時期</label>
                <input class="in" id={`hw-${c.p}-${i}`} value={r.w} maxlength={HIST_LIM.w} placeholder="20〇〇.〇〇" autocomplete="off" oninput={(e) => change(c.p, i, 'w', e.currentTarget.value)} />
                <div style="height:8px"></div>
                <label class="vh" for={`ht-${c.p}-${i}`}>{c.ja} {i + 1}行目 できごと</label>
                <textarea class="in" id={`ht-${c.p}-${i}`} rows="3" value={r.t} maxlength={HIST_LIM.t} placeholder="［できごと］" oninput={(e) => change(c.p, i, 't', e.currentTarget.value)}></textarea>
                <div style="height:8px"></div>
                <label class="vh" for={`hc-${c.p}-${i}`}>{c.ja} {i + 1}行目 ひとこと</label>
                <input class="in" id={`hc-${c.p}-${i}`} value={r.c} maxlength={HIST_LIM.c} placeholder="ひとこと（任意）" autocomplete="off" oninput={(e) => change(c.p, i, 'c', e.currentTarget.value)} />
                <div class="hrow">
                  <button type="button" class="hbtn" disabled={i === 0} aria-label={`${i + 1}行目を上へ`} onclick={() => move(c.p, i, -1)}>↑ 上へ</button>
                  <button type="button" class="hbtn" disabled={i === list.length - 1} aria-label={`${i + 1}行目を下へ`} onclick={() => move(c.p, i, 1)}>↓ 下へ</button>
                  <button type="button" class="hbtn del" aria-label={`${i + 1}行目を削除`} onclick={() => del(c.p, i)}>削除</button>
                </div>
              </div>
            </li>
          {/each}
        </ol>
        <button type="button" class="hbtn hadd" disabled={list.length >= HIST_MAX} onclick={() => add(c.p)}>＋ 履歴を追加</button>
      {:else}
        <ol class="tl me">
          {#each list.length ? list : [null] as r, i (i)}
            <li class:ghost={!r}>
              <span class="when">{r ? r.w : '20〇〇.〇〇'}</span>
              <span class="rail" aria-hidden="true"><i></i><b></b></span>
              <div class="body">
                <p>{r ? r.t : '［できごと］'}</p>
                {#if !r || r.c}<p class="cm">{r ? r.c : '［ひとこと］'}</p>{/if}
              </div>
            </li>
          {/each}
        </ol>
      {/if}
    </div>
  {/each}
</section>
