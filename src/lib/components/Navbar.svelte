<script>
  let isScrolled = $state(false);
  let mobileMenuOpen = $state(false);

  $effect(() => {
    const handleScroll = () => {
      isScrolled = window.scrollY > 50;
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  });

  function toggleMobileMenu() {
    mobileMenuOpen = !mobileMenuOpen;
  }
</script>

<nav
  class="fixed top-0 left-0 right-0 z-50 transition-all duration-300 {isScrolled
    ? 'bg-black/90 backdrop-blur-sm'
    : 'bg-transparent'}"
>
  <div class="px-4 md:px-8 py-4">
    <div class="flex items-center justify-between">
      <!-- Left: Logo and Nav Links -->
      <div class="flex items-center gap-8">
        <!-- Logo -->
        <a href="/" class="text-[#e50914] text-2xl font-bold tracking-wider">
          KFLIX
        </a>

        <!-- Desktop Nav Links -->
        <div class="hidden md:flex items-center gap-6">
          <a href="/" class="text-[#e5e5e5] hover:text-[#808080] transition-colors">
            Home
          </a>
          <a href="/browse/genre/tv" class="text-[#e5e5e5] hover:text-[#808080] transition-colors">
            TV Shows
          </a>
          <a href="/browse/genre/movies" class="text-[#e5e5e5] hover:text-[#808080] transition-colors">
            Movies
          </a>
          <a href="/browse/genre/new" class="text-[#e5e5e5] hover:text-[#808080] transition-colors">
            New & Popular
          </a>
          <a href="/browse/genre/my-list" class="text-[#e5e5e5] hover:text-[#808080] transition-colors">
            My List
          </a>
        </div>
      </div>

      <!-- Right: Icons -->
      <div class="flex items-center gap-4">
        <!-- Search Icon -->
        <button class="text-[#e5e5e5] hover:text-[#808080] transition-colors hidden md:block">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </button>

        <!-- Notifications Bell -->
        <button class="text-[#e5e5e5] hover:text-[#808080] transition-colors hidden md:block">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>
        </button>

        <!-- Profile Avatar -->
        <a href="/profiles" class="hidden md:block">
          <div class="w-8 h-8 rounded bg-[#e50914] flex items-center justify-center text-white text-sm font-semibold">
            K
          </div>
        </a>

        <!-- Mobile Hamburger Menu -->
        <button
          class="md:hidden text-[#e5e5e5] hover:text-[#808080] transition-colors"
          onclick={toggleMobileMenu}
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {#if mobileMenuOpen}
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            {:else}
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            {/if}
          </svg>
        </button>
      </div>
    </div>

    <!-- Mobile Menu -->
    {#if mobileMenuOpen}
      <div class="md:hidden mt-4 pb-4 flex flex-col gap-4">
        <a href="/" class="text-[#e5e5e5] hover:text-[#808080] transition-colors">
          Home
        </a>
        <a href="/browse/genre/tv" class="text-[#e5e5e5] hover:text-[#808080] transition-colors">
          TV Shows
        </a>
        <a href="/browse/genre/movies" class="text-[#e5e5e5] hover:text-[#808080] transition-colors">
          Movies
        </a>
        <a href="/browse/genre/new" class="text-[#e5e5e5] hover:text-[#808080] transition-colors">
          New & Popular
        </a>
        <a href="/browse/genre/my-list" class="text-[#e5e5e5] hover:text-[#808080] transition-colors">
          My List
        </a>
        <div class="h-px bg-[#808080]/30 my-2"></div>
        <a href="/search" class="text-[#e5e5e5] hover:text-[#808080] transition-colors">
          Search
        </a>
        <a href="/profiles" class="text-[#e5e5e5] hover:text-[#808080] transition-colors">
          Profile
        </a>
      </div>
    {/if}
  </div>
</nav>
