<script>
  let { children } = $props();
</script>

<div class="min-h-screen bg-[#1a1a1a]">
  <div class="border-b border-[#808080]/30 px-4 sm:px-8 py-3 sm:py-4">
    <h2 class="text-xl sm:text-2xl font-bold text-[#e50914]">KFLIX Admin</h2>
  </div>
  <div class="p-4 sm:p-8">
    {@render children()}
  </div>
</div>
