<script lang="ts">
  import Cells from '$lib/Cells.svelte'
  let { rows, cols, colorFn } = $props();

  let previewEl;
  $effect(() => {
    if (!previewEl) { return }
    previewEl.style.setProperty("--cell-size", ".5rem");
  })
</script>

<style>
 .preview {
   margin-top: 4rem;
   display: grid;
   place-items: center;
 }
 .cells {
   display: grid;
   grid-template-rows: repeat(var(--rows), 1fr);
   grid-auto-flow: column;
   gap: 1px;
   border-top: 1px solid black;
 }
</style>

<div class="preview" bind:this={previewEl}>
  {#each Array(8) as _}
  <div class="cells">
      {#each Array(20) as _}
          <Cells
            rows={rows}
            cols={cols}
            colorFn={colorFn}
            interactive={false}
          />
      {/each}
  </div>
  {/each}
</div>
