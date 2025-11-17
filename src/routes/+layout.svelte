<script lang="ts">
	import favicon from '$lib/assets/favicon.svg';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
    <style>
      body {
          background-color: #012;
          color: #999;
      }
      .action-button {
          background-color: #ccc;
          border-color: #999;
          border-radius: 5px;
          height: 2rem;
          width: 2rem;
      }
    </style>
</svelte:head>

{@render children()}
