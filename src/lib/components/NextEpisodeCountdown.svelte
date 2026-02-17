<script lang="ts">
  let {
    visible,
    nextEpisode,
    titleId,
    onPlayNext,
    onCancel
  }: {
    visible: boolean;
    nextEpisode: {
      episode: { id: string; name: string; episode_number: number; thumbnail_url: string };
      seasonNumber: number;
    } | null;
    titleId: string;
    onPlayNext: () => void;
    onCancel: () => void;
  } = $props();

  let countdown = $state(10);
  let imageError = $state(false);

  $effect(() => {
    if (!visible || !nextEpisode) {
      countdown = 10;
      return;
    }

    countdown = 10;

    const interval = setInterval(() => {
      countdown -= 1;
      if (countdown <= 0) {
        clearInterval(interval);
        onPlayNext();
      }
    }, 1000);

    return () => clearInterval(interval);
  });

  // SVG circle math for countdown ring
  let circumference = $derived(2 * Math.PI * 18);
  let strokeOffset = $derived(circumference - (countdown / 10) * circumference);
</script>

{#if visible && nextEpisode}
  <div class="animate-slide-up bg-surface/90 backdrop-blur rounded-lg p-3 sm:p-4 shadow-lg w-full sm:w-72 max-w-[calc(100vw-2rem)]">
    <p class="text-text-muted text-[10px] sm:text-xs uppercase tracking-wider mb-1.5 sm:mb-2">Next Episode</p>

    <!-- Thumbnail -->
    <div class="rounded overflow-hidden aspect-video mb-2 sm:mb-3 bg-black">
      {#if imageError || !nextEpisode.episode.thumbnail_url}
        <div class="w-full h-full flex items-center justify-center text-text-muted text-sm">
          No preview
        </div>
      {:else}
        <img
          src={nextEpisode.episode.thumbnail_url}
          alt={nextEpisode.episode.name}
          class="w-full h-full object-cover"
          onerror={() => (imageError = true)}
        />
      {/if}
    </div>

    <!-- Episode info -->
    <p class="text-white text-xs sm:text-sm font-medium mb-1">
      S{nextEpisode.seasonNumber}:E{nextEpisode.episode.episode_number}
    </p>
    <p class="text-text-muted text-xs sm:text-sm truncate mb-3 sm:mb-4">{nextEpisode.episode.name}</p>

    <!-- Countdown and actions -->
    <div class="flex items-center gap-3">
      <!-- Countdown ring -->
      <div class="relative w-10 h-10 flex-shrink-0">
        <svg class="w-10 h-10 -rotate-90" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="18" fill="none" stroke="white" stroke-opacity="0.2" stroke-width="2" />
          <circle
            cx="20" cy="20" r="18"
            fill="none" stroke="white" stroke-width="2"
            stroke-dasharray={circumference}
            stroke-dashoffset={strokeOffset}
            stroke-linecap="round"
            class="transition-all duration-1000 ease-linear"
          />
        </svg>
        <span class="absolute inset-0 flex items-center justify-center text-white text-xs font-bold">
          {countdown}
        </span>
      </div>

      <div class="flex-1 flex flex-col gap-1">
        <button
          class="bg-white text-black text-sm font-semibold px-3 py-1.5 rounded hover:bg-white/90 transition-colors"
          onclick={onPlayNext}
        >
          Play Next Episode
        </button>
        <button
          class="text-text-muted text-sm sm:text-xs hover:text-white transition-colors py-2 sm:py-1 w-full text-center"
          onclick={onCancel}
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .animate-slide-up {
    animation: slideUp 0.3s ease-out;
  }

  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(16px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
