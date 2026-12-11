<script lang="ts">
  let { size = 38 }: { size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
  <path
    d="M24 2C12 2 5 10 5 20c0 12 19 26 19 26s19-14 19-26C43 10 36 2 24 2Z"
    fill="currentColor"
  /><path d="M14 22h20c-1 7-5 11-10 11s-9-4-10-11Z" fill="white" /><path
    d="M16 11v7m5-7v7m-2.5-7v12M29 11c-3 2-4 6-2 8h4v4m0-12v12"
    stroke="white"
    stroke-width="2.1"
    stroke-linecap="round"
  /><path d="m32 29 6-6" stroke="#FFD7B5" stroke-width="3" stroke-linecap="round" />
</svg>
