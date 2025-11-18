<script lang="ts">
  import Cells from '$lib/Cells.svelte'
  import Patterns from '$lib/Patterns.svelte'
  import { serializeState, deserializeState } from '$lib/hashState'
 
  const array = n => Array(n).fill().map((_, idx) => idx)
  let _id = $state(0)
  let id = () => {
      return _id++;
  }
 
  const initialState = typeof window !== 'undefined'
    ? deserializeState(window.location.hash)
    : null;

  let state = $state(initialState || {
      rows: 10,
      cols: 5,
      selectedPattern: 0,
      patterns: {
          [id()]: "#f06",
          [id()]: "#06f"
      },
      mappings: {
        "1,2": 0,
        "2,3": 1
      },
      selected: {
        "1,2": true
      },
  });

  let rows = $derived.by(() => array(state.rows));
  let cols = $derived.by(() => array(state.cols));

  let shiftCoords = (obj, axis, delta) => {
    const shifted = {};
    for (const [key, value] of Object.entries(obj)) {
      const [x, y] = key.split(',').map(Number);
      const newX = axis === 'x' ? x + delta : x;
      const newY = axis === 'y' ? y + delta : y;
      if (newX >= 0 && newY >= 0) {
        shifted[`${newX},${newY}`] = value;
      }
    }
    return shifted;
  };

  let removeCol = () => (state.cols--)
  let addCol = () => (state.cols++)
  let removeRow = () => (state.rows--)
  let addRow = () => (state.rows++)

  let addColLeft = () => {
    state.cols++;
    state.mappings = shiftCoords(state.mappings, 'x', 1);
    state.selected = shiftCoords(state.selected, 'x', 1);
  };
  let removeColLeft = () => {
    if (state.cols <= 1) return;
    state.cols--;
    state.mappings = shiftCoords(state.mappings, 'x', -1);
    state.selected = shiftCoords(state.selected, 'x', -1);
  };
  let addRowTop = () => {
    state.rows++;
    state.mappings = shiftCoords(state.mappings, 'y', 1);
    state.selected = shiftCoords(state.selected, 'y', 1);
  };
  let removeRowTop = () => {
    if (state.rows <= 1) return;
    state.rows--;
    state.mappings = shiftCoords(state.mappings, 'y', -1);
    state.selected = shiftCoords(state.selected, 'y', -1);
  }
  let colorAt = (xy) => state.patterns[state.mappings[xy]];
  let selectedAt = (xy) => Boolean(state.selected[xy]);
  let toggleAt = (xy) => {
      const selected = state.selected[xy] = !selectedAt(xy);
      if (selected) {
          state.mappings[xy] = state.selectedPattern;
      }
      else {
          delete state.mappings[xy];
      }
  };
  let jsonString = (o) => JSON.stringify(o, null, 2);
  let stateJson = $derived.by(() => jsonString(state));
  let clear = () => Object.keys(state.mappings).forEach(k => (delete state.mappings[k]));
  let clearSelected = () => Object.keys(state.selected).forEach(k => (delete state.selected[k]));

  let patternClicked = (id) => {
      console.log("onclick", id);
      state.selectedPattern = Number(id);
      clearSelected()
      Object.assign(
          state.selected,
          Object.fromEntries(
              Object.entries(state.mappings)
                    .filter(([k, v]) => (v == Number(id)))
                    .map(([k, v]) => [k, true])
          )
      )
  } 
  let patternChanged = (id, pattern) => {
      console.log("onchange", id, state.patterns[id]);
      state.selectedPattern = Number(id);
      state.patterns[Number(id)] = pattern;
      Object
       .keys(state.selected)
       .forEach(idx => (state.mappings[idx] = Number(id)))
  }
  let patternAdded = (pattern) => {
      const newId = id()
      state.selectedPattern = newId;
      state.patterns[newId] = pattern;
      Object
          .keys(state.selected)
          .forEach(idx => {
              delete state.selected[idx];
          })
  };
  let patternDeleted = (id) => {
      delete state.patterns[id];
  }

  let rootEl;
  $effect(() => {
    if (!rootEl) { return }
    rootEl.style.setProperty("--rows", state.rows);
    rootEl.style.setProperty("--cols", state.cols);
    rootEl.style.setProperty("--cell-size", "3rem");
  })

  let previewEl;
  $effect(() => {
    if (!previewEl) { return }
    previewEl.style.setProperty("--cell-size", ".5rem");
  })

  $effect(() => {
    if (typeof window === 'undefined') return;
    const hash = serializeState(state);
    if (hash) {
      window.location.hash = '#/' + hash;
    }
  })

  let wrapClicked = () => {
      clearSelected();
  };
</script>

<style>
 .debug {
   color: #333;
 }
 .buttons {
     text-align: center;
 }
 .grid-wrap {
     margin-top: 2rem;
     text-align: center;
 }
 button {
   height: 2rem;
   width: 2rem;
 }
 .grid {
   display: inline-grid;
   grid-template-columns: auto auto auto;
   grid-template-rows: auto auto auto;
   grid-template-areas:
       ". top ."
       "left center right"
       ". bottom .";
   gap: 0;
 }
 .cells {
   display: grid;
   grid-template-rows: repeat(var(--rows), 1fr);
   grid-auto-flow: column;
   gap: 1px;
   border-top: 1px solid black;
 }
 .grid-center {
   grid-area: center;
   display: inline-grid;
 }
 .grid-top {
   grid-area: top;
   display: flex;
   justify-content: center;
   align-items: center;
 }
 .grid-left {
   grid-area: left;
   display: flex;
   flex-direction: column;
   justify-content: center;
   align-items: center;
 }
 .grid-right {
   grid-area: right;
   display: flex;
   flex-direction: column;
   justify-content: center;
   align-items: center;
 }
 .grid-bottom {
   grid-area: bottom;
   display: flex;
   justify-content: center;
   align-items: center;
 }
 .preview {
   margin-top: 2rem;
   display: grid;
   place-items: center;
 }
</style>

<div class="wrap"
     onclick={wrapClicked}
     bind:this={rootEl}>
  <div>

    <Patterns
        selected={state.selectedPattern}
        patterns={state.patterns}
        onadd={patternAdded}
        onclick={patternClicked}
        onchange={patternChanged}
        ondelete={patternDeleted}
    />

    <div class="buttons">
        <button class="action-button" onclick={clear}>clr</button>
    </div>
    <div class="grid-wrap">
        <div class="grid">
            <div class="buttons grid-top">
                <button onclick={removeRowTop}>-</button>
                <button onclick={addRowTop}>+</button>
            </div>
            <div class="buttons grid-left">
                <button onclick={removeColLeft}>-</button>
                <button onclick={addColLeft}>+</button>
            </div>
            <div class="cells grid-center">
                <Cells
                    rows={rows}
                    cols={cols}
                    colorFn={(xy) => colorAt(xy)}
                    selectedFn={(xy) => selectedAt(xy)}
                    toggleFn={(xy) => toggleAt(xy)}
                    />
            </div>
            <div class="buttons grid-right">
                <button onclick={removeCol}>-</button>
                <button onclick={addCol}>+</button>
            </div>
            <div class="buttons grid-bottom">
                <button onclick={removeRow}>-</button>
                <button onclick={addRow}>+</button>
            </div>
        </div>
    </div>
  </div>

  <div class="preview" bind:this={previewEl}>
    {#each Array(8) as n}
    <div class="cells">
        {#each Array(20) as n}
            <Cells rows={rows} cols={cols} colorFn={(xy) => colorAt(xy)} />
        {/each}
    </div>
    {/each}
  </div>

  <pre class="debug">{stateJson}</pre>
</div>
