<script lang="ts">
  let {
    visible,
    onSkip
  }: {
    visible: boolean;
    onSkip: () => void;
  } = $props();
</script>

{#if visible}
  <div class="animate-fade-in">
    <button
      class="border-2 border-white bg-transparent text-white text-base sm:text-lg font-semibold px-4 sm:px-6 py-2.5 sm:py-2 hover:bg-white hover:text-black transition-all duration-200"
      onclick={onSkip}
    >
      Skip Intro
    </button>
  </div>
{/if}

<style>
  .animate-fade-in {
    animation: fadeSlideIn 0.3s ease-out;
  }

  @keyframes fadeSlideIn {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
