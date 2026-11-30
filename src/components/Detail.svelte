<script>
  import { app, val, set } from '../lib/store.svelte.js';
  import { NODE_BY } from '../../shared/family.js';
  import { okPhoto } from '../lib/photo.js';
  import Input from './Input.svelte';
  import PhotoButton from './PhotoButton.svelte';
  import Photo from './Photo.svelte';
  import PhotoAdjust from './PhotoAdjust.svelte';

  const n = $derived(app.sel ? NODE_BY[app.sel] : null);
  const FIELDS = [
    ['birth', '出身地', '［都道府県］', 'pref'],
    ['live', 'お住まい', '［都道府県］', 'pref'],
    ['job', 'お仕事', '［　　　］', 'text'],
    ['likes', '好きなもの', '［　　　］', 'text'],
    ['msg', 'ひとこと', '［　　　］', 'text']
  ];
</script>

{#if n}
  {@const ph = val('people', n.k, 'photo')}
  {@const defName = n.self ? (n.side === 'g' ? '［新郎　氏名］' : '［新婦　氏名］') : '［お名前］'}
  <div class="detail">
    <div class="head">
      {#if okPhoto(ph)}
        <button type="button" class="pic" aria-label="写真を拡大して見る" onclick={() => (app.big = ph)}><Photo src={ph} zoom={val('people', n.k, 'pz')} x={val('people', n.k, 'px')} y={val('people', n.k, 'py')} /></button>
      {:else}<div class="pic">写真</div>{/if}
      <div class="who">
        <p class="rl">{n.long}{#if val('people', n.k, 'late') === '1'}<i class="lt">故人</i>{/if}</p>
        {#if app.edit}
          <Input scope="people" id={n.k} field="name" label="お名前" placeholder={defName} />
        {:else}
          <p class="nmv">{val('people', n.k, 'name') || defName}</p>
        {/if}
      </div>
      <button type="button" class="x" aria-label="閉じる" onclick={() => (app.sel = null)}>×</button>
    </div>
    <PhotoButton scope="people" id={n.k} kind="person" />
    {#if app.edit}
      <label class="chk"><input type="checkbox" checked={val('people', n.k, 'late') === '1'} onchange={(e) => set('people', n.k, 'late', e.currentTarget.checked ? '1' : '', true)} />なくなった方（故人）</label>
    {/if}
    {#if app.edit && okPhoto(ph)}<PhotoAdjust id={n.k} />{/if}
    <div class="grid2" class:edit={app.edit}>
      {#each FIELDS as [f, label, ph2, kind]}
        <div>
          <span class="lab">{label}</span>
          {#if app.edit}
            <Input scope="people" id={n.k} field={f} {label} placeholder={ph2} {kind} />
          {:else}
            <p>{val('people', n.k, f) || ph2}</p>
          {/if}
        </div>
      {/each}
    </div>
  </div>
{/if}
