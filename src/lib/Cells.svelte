<script lang="ts">
  import Cell from '$lib/Cell.svelte'
  let {
    cols,
    rows,
    colorFn,
    toggleFn,
    selectedFn
  } = $props(); 
</script>

<style>
</style>

{#each cols as x}
    {#each rows as y}
        <Cell
            x={x}
            y={y}
            color={colorFn && colorFn([x, y])}
            selected={selectedFn && selectedFn([x, y])}
            onclick={(e) => {
              toggleFn && toggleFn([x, y]);
              e.stopPropagation();
            }}
        />
    {/each}
{/each}
