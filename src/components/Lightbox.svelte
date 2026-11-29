<script>
  import { app } from '../lib/store.svelte.js';
  let btn = $state(null);
  $effect(() => { if (app.big && btn) btn.focus(); });
  const close = () => (app.big = null);
</script>

{#if app.big}
  <div class="lb" role="dialog" aria-modal="true" aria-label="写真の拡大" tabindex="-1"
    onclick={close} onkeydown={(e) => e.key === 'Escape' && close()}>
    <img src={app.big} alt="" />
    <button type="button" class="lbx" bind:this={btn} aria-label="閉じる" onclick={close}>×</button>
  </div>
{/if}
