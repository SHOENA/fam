<script>
  import { app, val } from '../lib/store.svelte.js';
  import { STORY, TRIPS } from '../../shared/family.js';
  import { okPhoto } from '../lib/photo.js';
  import Input from './Input.svelte';
  import PhotoButton from './PhotoButton.svelte';

  const t = (s, f) => val('story', s.id, f) || s[f];
  // 旅の思い出：閲覧用では、入力のある欄だけを出す（1つも無いときは、薄い見本を1つだけ出す）
  const any = (s) => ['title', 'note', 'when', 'photo'].some((f) => val('story', s.id, f));
  const shown = $derived(app.edit ? TRIPS : (TRIPS.filter(any).length ? TRIPS.filter(any) : TRIPS.slice(0, 1)));
</script>

<section>
  <div class="page"><h2 class="display">Our story</h2><p class="sub">出会いから今日まで</p></div>
  <ol class="tl">
    {#each STORY as s (s.id)}
      {@const ph = val('story', s.id, 'photo')}
      <li>
        <span class="when">{#if !app.edit}{t(s, 'when')}{/if}</span>
        <span class="rail" aria-hidden="true"><i></i><b></b></span>
        <div class="body">
          {#if app.edit}
            <Input scope="story" id={s.id} field="title" label="タイトル" placeholder={s.title} />
            <div style="height:8px"></div>
            <Input scope="story" id={s.id} field="note" label="ひとこと" placeholder={s.note} />
            <div style="height:8px"></div>
            <Input scope="story" id={s.id} field="when" label="時期" placeholder={s.when} />
          {:else}
            <h3>{t(s, 'title')}</h3>
            <p>{t(s, 'note')}</p>
          {/if}
          {#if okPhoto(ph)}
            <button type="button" class="ph" aria-label="写真を拡大して見る" onclick={() => (app.big = ph)}><img src={ph} alt="" /></button>
          {:else if app.edit || s.id !== 's4'}
            <div class="ph">写真</div>
          {/if}
          <PhotoButton scope="story" id={s.id} kind="story" />
        </div>
      </li>
    {/each}
  </ol>

  <div class="page trips"><h2 class="display">Trips</h2><p class="sub">これまでの旅の思い出</p></div>
  <ol class="tl">
    {#each shown as s, n (s.id)}
      {@const ph = val('story', s.id, 'photo')}
      <li class:ghost={!app.edit && !any(s)}>
        <span class="when">{#if !app.edit}{t(s, 'when')}{/if}</span>
        <span class="rail" aria-hidden="true"><i></i><b></b></span>
        <div class="body">
          {#if app.edit}
            <Input scope="story" id={s.id} field="title" label={`旅の思い出${n + 1} 行き先`} placeholder={s.title} />
            <div style="height:8px"></div>
            <Input scope="story" id={s.id} field="note" label={`旅の思い出${n + 1} ひとこと`} placeholder={s.note} />
            <div style="height:8px"></div>
            <Input scope="story" id={s.id} field="when" label={`旅の思い出${n + 1} 時期`} placeholder={s.when} />
          {:else}
            <h3>{t(s, 'title')}</h3>
            <p>{t(s, 'note')}</p>
          {/if}
          {#if okPhoto(ph)}
            <button type="button" class="ph" aria-label="写真を拡大して見る" onclick={() => (app.big = ph)}><img src={ph} alt="" /></button>
          {:else if app.edit}
            <div class="ph">写真</div>
          {/if}
          <PhotoButton scope="story" id={s.id} kind="story" />
        </div>
      </li>
    {/each}
  </ol>
</section>
