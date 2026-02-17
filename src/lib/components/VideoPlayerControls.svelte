<script lang="ts">
  let {
    isPlaying,
    progress,
    duration,
    volume,
    isMuted,
    isFullscreen,
    onPlayPause,
    onSkipBack,
    onSkipForward,
    onVolumeChange,
    onMuteToggle,
    onFullscreenToggle
  }: {
    isPlaying: boolean;
    progress: number;
    duration: number;
    volume: number;
    isMuted: boolean;
    isFullscreen: boolean;
    onPlayPause: () => void;
    onSkipBack: () => void;
    onSkipForward: () => void;
    onVolumeChange: (vol: number) => void;
    onMuteToggle: () => void;
    onFullscreenToggle: () => void;
  } = $props();

  function formatTime(totalMinutes: number): string {
    const h = Math.floor(totalMinutes / 60);
    const m = Math.floor(totalMinutes % 60);
    const s = Math.round((totalMinutes % 1) * 60);
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  let currentTime = $derived(formatTime((progress / 100) * duration));
  let totalTime = $derived(formatTime(duration));
</script>

<div class="h-12 sm:h-14 px-2 sm:px-4 flex items-center gap-2 sm:gap-3 bg-black/60 backdrop-blur">
  <!-- Play/Pause -->
  <button
    class="w-11 h-11 sm:w-10 sm:h-10 flex items-center justify-center text-white hover:text-white/80 transition-colors"
    onclick={onPlayPause}
  >
    {#if isPlaying}
      <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
      </svg>
    {:else}
      <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M8 5v14l11-7z" />
      </svg>
    {/if}
  </button>

  <!-- Skip Back 10s -->
  <button
    class="w-11 h-11 sm:w-10 sm:h-10 flex items-center justify-center text-white hover:text-white/80 transition-colors"
    onclick={onSkipBack}
  >
    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8V4l-4 4 4 4V8c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6" />
      <text x="10" y="16" fill="currentColor" stroke="none" font-size="7" font-weight="bold" text-anchor="middle">10</text>
    </svg>
  </button>

  <!-- Skip Forward 10s -->
  <button
    class="w-11 h-11 sm:w-10 sm:h-10 flex items-center justify-center text-white hover:text-white/80 transition-colors"
    onclick={onSkipForward}
  >
    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8V4l4 4-4 4V8c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6" />
      <text x="14" y="16" fill="currentColor" stroke="none" font-size="7" font-weight="bold" text-anchor="middle">10</text>
    </svg>
  </button>

  <!-- Time Display -->
  <span class="text-white/70 text-xs sm:text-sm font-mono whitespace-nowrap">
    {currentTime} / {totalTime}
  </span>

  <!-- Spacer -->
  <div class="flex-1"></div>

  <!-- Volume -->
  <div class="flex items-center gap-2">
    <button
      class="w-11 h-11 sm:w-10 sm:h-10 flex items-center justify-center text-white hover:text-white/80 transition-colors"
      onclick={onMuteToggle}
    >
      {#if isMuted || volume === 0}
        <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0021 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 003.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
        </svg>
      {:else if volume < 0.5}
        <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z" />
        </svg>
      {:else}
        <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
        </svg>
      {/if}
    </button>

    <input
      type="range"
      min="0"
      max="1"
      step="0.01"
      value={isMuted ? 0 : volume}
      oninput={(e) => onVolumeChange(parseFloat(e.currentTarget.value))}
      class="w-20 sm:w-24 h-2 sm:h-1 appearance-none bg-white/30 rounded-full cursor-pointer accent-primary
        [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:cursor-pointer
        [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:cursor-pointer"
    />
  </div>

  <!-- Fullscreen Toggle -->
  <button
    class="w-11 h-11 sm:w-10 sm:h-10 flex items-center justify-center text-white hover:text-white/80 transition-colors"
    onclick={onFullscreenToggle}
  >
    {#if isFullscreen}
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 9L4 4m0 0h5M4 4v5m11-5l5 5m0 0v-5m0 5h-5M9 15l-5 5m0 0h5m-5 0v-5m16 5l-5-5m0 0h5m-5 0v5" />
      </svg>
    {:else}
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4" />
      </svg>
    {/if}
  </button>
</div>
