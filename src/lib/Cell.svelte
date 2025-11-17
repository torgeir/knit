<script lang="ts">
  let { selected, onclick, color } = $props(); 
  let selectedClass = $derived.by(() => 
      selected ? "selected" : ""
  )
</script>

<style>
 .cell {
     border: 2px solid transparent;
     height: var(--cell-size);
     width: var(--cell-size);
     border: none;
     background-color: #333;
 }
 .selected {
     border: 2px dashed black;
 }
</style>

<button 
   title="a cell representing a color in the pattern"
   class="cell {selectedClass}"
   style="background-color: {color}"
   onclick={onclick}>
</button>
