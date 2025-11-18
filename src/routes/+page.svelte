<script lang="ts">
  import Cells from '$lib/Cells.svelte'
  import Patterns from '$lib/Patterns.svelte'
  import Preview from '$lib/Preview.svelte'
  import { serializeState, deserializeState } from '$lib/hashState'
 
  const array = n => Array(n).fill().map((_, idx) => idx)

  // new patterns always appear last
  let _id = $state(0)
  $effect(() => {
    const maxPatternId = Math.max(...Object.keys(state.patterns).map(Number));
    if (_id <= maxPatternId) {
      _id = maxPatternId + 1;
    }
  })
  let id = () => {
      return _id++;
  }
 
  const initialState = typeof window !== 'undefined'
    ? deserializeState(window.location.hash)
    : null;
  let state = $state(initialState || {"rows":5,"cols":5,"selectedPattern":4,"patterns":{"2":"#241f31","3":"#ff0066","4":"#241fe0"},"mappings":{"1,2":3,"2,3":4,"0,0":2,"1,0":2,"2,0":2,"3,0":2,"4,0":2,"4,1":2,"3,1":2,"1,1":2,"0,1":2,"0,2":2,"2,2":2,"2,1":2,"4,2":2,"3,2":2,"4,4":2,"3,4":2,"4,3":2,"3,3":2,"1,3":2,"2,4":2,"1,4":2,"0,4":2,"0,3":2},"selected":{"2,3":true,"0,1":false}});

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
  let addCol = () => {
    const firstPatternId = Number(Object.keys(state.patterns)[0]);
    state.cols++;
    for (let y = 0; y < state.rows; y++) {
      state.mappings[`${state.cols - 1},${y}`] = firstPatternId;
    }
  };
  let removeRow = () => (state.rows--)
  let addRow = () => {
    const firstPatternId = Number(Object.keys(state.patterns)[0]);
    state.rows++;
    for (let x = 0; x < state.cols; x++) {
      state.mappings[`${x},${state.rows - 1}`] = firstPatternId;
    }
  };
  let addColLeft = () => {
    const firstPatternId = Number(Object.keys(state.patterns)[0]);
    state.cols++;
    state.mappings = shiftCoords(state.mappings, 'x', 1);
    state.selected = shiftCoords(state.selected, 'x', 1);
    for (let y = 0; y < state.rows; y++) {
      state.mappings[[0,y]] = firstPatternId;
    }
  };
  let removeColLeft = () => {
    if (state.cols <= 1) return;
    state.cols--;
    state.mappings = shiftCoords(state.mappings, 'x', -1);
    state.selected = shiftCoords(state.selected, 'x', -1);
  };
  let addRowTop = () => {
    const firstPatternId = Number(Object.keys(state.patterns)[0]);
    state.rows++;
    state.mappings = shiftCoords(state.mappings, 'y', 1);
    state.selected = shiftCoords(state.selected, 'y', 1);
    for (let x = 0; x < state.cols; x++) {
      state.mappings[[x,0]] = firstPatternId;
    }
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
          const firstPatternId = Number(Object.keys(state.patterns)[0]);
          state.mappings[xy] = firstPatternId;
      }
  };
  let jsonString = (o) => JSON.stringify(o, null, 2);
  let stateJson = $derived.by(() => jsonString(state));
  let clear = () => {
    const firstPatternId = Number(Object.keys(state.patterns)[0]);
    state.mappings = {};
    for (let x = 0; x < state.cols; x++) {
      for (let y = 0; y < state.rows; y++) {
        state.mappings[[x,y]] = firstPatternId;
      }
    }
  };
  let clearSelected = () => Object.keys(state.selected).forEach(k => (delete state.selected[k]));
  let share = async () => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch (e) {
      console.error('Failed to copy to clipboard:', e);
    }
  };

  let randomize = () => {
    const randomDarkHex = () => '#' + Math.floor(Math.random() * 0x666666).toString(16).padStart(6, '0');
    const randomHex = () => '#' + Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0');
    const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

    const rows = randomInt(5, 10);
    const cols = randomInt(3, 10);

    const patternIds = [id(), id(), id()];
    state.patterns = {
      [patternIds[0]]: randomDarkHex(),
      [patternIds[1]]: randomHex(),
      [patternIds[2]]: randomHex()
    };

    state.rows = rows;
    state.cols = cols;
    state.selected = {};
    state.mappings = {};

    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        state.mappings[[x,y]] = patternIds[0];
      }
    }

    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        if (Math.random() > 0.5) {
          const randomPatternId = patternIds[randomInt(1, patternIds.length - 1)];
          state.mappings[[x,y]] = randomPatternId;
        }
      }
    }

    state.selectedPattern = patternIds[0];
  };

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
      const firstPatternId = Number(Object.keys(state.patterns)[0]);
      if (Number(id) === firstPatternId) return;
      delete state.patterns[id];
  }

  // pass state to css
  let rootEl;
  $effect(() => {
    if (!rootEl) { return }
    rootEl.style.setProperty("--rows", state.rows);
    rootEl.style.setProperty("--cols", state.cols);
    rootEl.style.setProperty("--cell-size", "3rem");
  })

  // push state to url
  $effect(() => {
    if (typeof window === 'undefined') return;
    const hash = serializeState(state);
    if (hash) {
      window.location.hash = '#/' + hash;
    }
  })

  // update state based on url
  $effect(() => {
    if (typeof window === 'undefined') return;

    const handleHashChange = () => {
      const newState = deserializeState(window.location.hash);
      if (newState) {
        Object.assign(state, newState);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  })

  let wrapClicked = () => clearSelected();
</script>

<style>
 .buttons {
   text-align: center;
 }
 button {
   height: 2rem;
   width: 2rem;
 }

 .grid-wrap {
   margin-top: 4rem;
   text-align: center;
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

</style>

<div class="wrap"
     role="presentation"
     onclick={wrapClicked}
     bind:this={rootEl}>
  <div>

    <div class="buttons">
        <button class="action-button" onclick={clear} style="width: 3rem">clear</button>
        <button class="action-button" onclick={share} style="width: 3rem">share</button>
        <button class="action-button" onclick={randomize} style="width: 4rem">random</button>
    </div>

    <Patterns
        selected={state.selectedPattern}
        patterns={state.patterns}
        onadd={patternAdded}
        onclick={patternClicked}
        onchange={patternChanged}
        ondelete={patternDeleted}
    />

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

  <Preview rows={rows} cols={cols} colorFn={colorAt} />

</div>
