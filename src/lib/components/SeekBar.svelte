<script lang="ts">
  let {
    progress,
    duration,
    onSeek
  }: {
    progress: number;
    duration: number;
    onSeek: (percent: number) => void;
  } = $props();

  let barEl: HTMLDivElement | undefined = $state();
  let isHovering = $state(false);
  let isDragging = $state(false);
  let hoverPercent = $state(0);

  function formatTime(totalMinutes: number): string {
    const h = Math.floor(totalMinutes / 60);
    const m = Math.floor(totalMinutes % 60);
    const s = Math.round((totalMinutes % 1) * 60);
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  let hoverTime = $derived(formatTime((hoverPercent / 100) * duration));

  function getPercent(e: MouseEvent): number {
    if (!barEl) return 0;
    const rect = barEl.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    return (x / rect.width) * 100;
  }

  function getTouchPercent(e: TouchEvent): number {
    if (!barEl) return 0;
    const rect = barEl.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.touches[0].clientX - rect.left, rect.width));
    return (x / rect.width) * 100;
  }

  function handleMouseMove(e: MouseEvent) {
    hoverPercent = getPercent(e);
    if (isDragging) {
      onSeek(hoverPercent);
    }
  }

  function handleMouseDown(e: MouseEvent) {
    isDragging = true;
    onSeek(getPercent(e));

    const onMove = (ev: MouseEvent) => {
      if (!barEl) return;
      const rect = barEl.getBoundingClientRect();
      const x = Math.max(0, Math.min(ev.clientX - rect.left, rect.width));
      const pct = (x / rect.width) * 100;
      hoverPercent = pct;
      onSeek(pct);
    };

    const onUp = () => {
      isDragging = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  function handleTouchStart(e: TouchEvent) {
    isDragging = true;
    isHovering = true;
    const pct = getTouchPercent(e);
    hoverPercent = pct;
    onSeek(pct);
  }

  function handleTouchMove(e: TouchEvent) {
    e.preventDefault();
    const pct = getTouchPercent(e);
    hoverPercent = pct;
    onSeek(pct);
  }

  function handleTouchEnd() {
    isDragging = false;
    isHovering = false;
  }
</script>

<div
  class="w-full px-2 sm:px-4 py-4 sm:py-2 cursor-pointer group"
  role="slider"
  tabindex="0"
  aria-valuenow={progress}
  aria-valuemin={0}
  aria-valuemax={100}
  onmouseenter={() => (isHovering = true)}
  onmouseleave={() => { if (!isDragging) isHovering = false; }}
  onmousemove={handleMouseMove}
  onmousedown={handleMouseDown}
  ontouchstart={handleTouchStart}
  ontouchmove={handleTouchMove}
  ontouchend={handleTouchEnd}
  bind:this={barEl}
>
  <div class="relative">
    <!-- Hover time tooltip -->
    {#if isHovering || isDragging}
      <div
        class="absolute -top-7 sm:-top-8 -translate-x-1/2 bg-black/80 text-white text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded pointer-events-none whitespace-nowrap"
        style="left: {hoverPercent}%"
      >
        {hoverTime}
      </div>
    {/if}

    <!-- Track -->
    <div class="relative h-1.5 sm:h-1 sm:group-hover:h-1.5 transition-all rounded-full bg-white/30">
      <!-- Fill -->
      <div
        class="absolute inset-y-0 left-0 bg-primary rounded-full"
        style="width: {progress}%"
      ></div>

      <!-- Hover preview fill -->
      {#if (isHovering || isDragging) && hoverPercent > progress}
        <div
          class="absolute inset-y-0 bg-white/20 rounded-full"
          style="left: {progress}%; width: {hoverPercent - progress}%"
        ></div>
      {/if}

      <!-- Scrubber dot -->
      {#if isHovering || isDragging}
        <div
          class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-white shadow-md pointer-events-none"
          style="left: {progress}%"
        ></div>
      {/if}
    </div>
  </div>
</div>
