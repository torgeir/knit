<script lang="ts">
  import Cell from '$lib/Cell.svelte'
  let { selected, patterns, onclick, onchange, onadd, ondelete } = $props(); 

 let selectedClass = (id) => id == selected ? "selected" : ""

 function randColor() {
     const colors = [
         '#FFB3BA',
         '#FFDFBA',
         '#FFFFBA',
         '#BAFFC9',
         '#BAE1FF'
     ];
     return colors[Math.floor(Math.random() * colors.length)];
 }
</script>

<style>
 .patterns {
     margin-top: 4rem;
     text-align: center;
 }
 .selected {
     border: 2px dashed black;
 }
 input {
     margin: 2px;
     border: 2px dashed transparent;
 }
</style>

<div class="patterns">
  {#each Object.entries(patterns) as [id, color]}
    <input
        type="color"
        class="{selectedClass(id)}"
        value={color}
        onclick={(e) => {
        e.stopPropagation();
        if (selected == undefined || selected != id) {
            onclick(id);
            e.preventDefault();
        }
        }}
        onchange={(e) => {
        onchange(id, e.target.value);
        }}/>
        <button
            class="action-button"
            onclick={(e) => {
          e.stopPropagation()
          ondelete(id)
        }}>-</button>
        <br>
  {/each}

  <button
      class="action-button"
      onclick={(e) => {
    e.stopPropagation()
    onadd(randColor())
  }}>+</button>
</div>
