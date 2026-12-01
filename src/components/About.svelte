<script>
  import { app, val } from '../lib/store.svelte.js';
  import Input from './Input.svelte';

  const site = (f, d) => val('site', 'main', f) || d;
  const ROWS = [0, 1, 2, 3, 4, 5];
  // 新郎は h0w・h0t〜h5w・h5t、新婦は j0w・j0t〜j5w・j5t（w=時期、t=できごと）
  const PEOPLE = [
    { p: 'h', name: 'groom', en: 'GROOM', ja: '新郎' },
    { p: 'j', name: 'bride', en: 'BRIDE', ja: '新婦' }
  ];
  // 閲覧用では、入力のある行だけを出す。ひとつも無いときは、見本の1行だけを薄く出す
  const rowsOf = (p) => ROWS.filter((i) => val('site', 'main', `${p}${i}w`) || val('site', 'main', `${p}${i}t`));
</script>

<section>
  <div class="page"><h2 class="display">About us</h2><p class="sub">ふたりの自己紹介</p></div>
  {#each PEOPLE as c, n (c.p)}
    {#if n > 0}
      <svg class="rings" width="30" height="18" viewBox="0 0 26 16" fill="none" aria-hidden="true">
        <circle cx="9" cy="8" r="6.5" stroke="#111" stroke-width="1.5" /><circle cx="17" cy="8" r="6.5" stroke="#111" stroke-width="1.5" />
      </svg>
    {/if}
    {@const shown = app.edit ? ROWS : rowsOf(c.p)}
    <div class="who">
      <div class="fld">
        <span class="lab">{c.en}</span>
        {#if app.edit}<Input scope="site" id="main" field={c.name} label={c.ja} placeholder={`［${c.ja}］`} big />{:else}<span class="val">{site(c.name, `［${c.ja}］`)}</span>{/if}
      </div>
      <p class="lab hist">HISTORY</p>
      <ol class="tl me">
        {#each shown.length ? shown : [0] as i (i)}
          {@const empty = !app.edit && !shown.length}
          <li class:ghost={empty}>
            <span class="when">{#if !app.edit}{site(`${c.p}${i}w`, '20〇〇.〇〇')}{/if}</span>
            <span class="rail" aria-hidden="true"><i></i><b></b></span>
            <div class="body">
              {#if app.edit}
                <Input scope="site" id="main" field={`${c.p}${i}w`} label={`${c.ja} ${i + 1}行目 時期`} placeholder="20〇〇.〇〇" />
                <div style="height:8px"></div>
                <Input scope="site" id="main" field={`${c.p}${i}t`} label={`${c.ja} ${i + 1}行目 できごと`} placeholder="［できごと］" kind="area" />
              {:else}
                <p>{site(`${c.p}${i}t`, '［できごと］')}</p>
              {/if}
            </div>
          </li>
        {/each}
      </ol>
    </div>
  {/each}
</section>
