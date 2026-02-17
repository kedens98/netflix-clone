<script lang="ts">
  import type { Profile } from '$lib/types';
  import NotificationBell from './NotificationBell.svelte';

  let { user = null, activeProfile = null }: { user: { id: string; email: string; name: string } | null; activeProfile: Profile | null } = $props();

  let isScrolled = $state(false);
  let mobileMenuOpen = $state(false);

  let profileInitial = $derived(activeProfile?.name?.charAt(0)?.toUpperCase() ?? 'K');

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
        {#if user}
          <!-- Search Icon -->
          <a href="/search" class="text-text hover:text-text-muted transition-colors hidden md:block p-2 -m-2">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </a>

          <!-- Notifications Bell -->
          {#if activeProfile}
            <div class="hidden md:block">
              <NotificationBell profileId={activeProfile.id} />
            </div>
          {/if}

          <!-- Profile Avatar -->
          <a href="/profiles" class="hidden md:block p-1 -m-1">
            {#if activeProfile?.avatar}
              <img
                src={activeProfile.avatar}
                alt={activeProfile.name}
                class="w-8 h-8 rounded"
              />
            {:else}
              <div class="w-8 h-8 rounded bg-primary flex items-center justify-center text-white text-sm font-semibold">
                {profileInitial}
              </div>
            {/if}
          </a>
        {:else}
          <!-- Sign In link for logged-out users -->
          <a
            href="/auth/login"
            class="bg-primary text-white px-4 py-1.5 rounded text-sm font-semibold hover:bg-primary/80 transition-colors"
          >
            Sign In
          </a>
        {/if}

        <!-- Mobile Hamburger Menu -->
        <button
          class="md:hidden text-text hover:text-text-muted transition-colors p-2 -m-2"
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
      <div class="md:hidden mt-4 pb-4 flex flex-col gap-1">
        {#if user}
          <a href="/" class="py-2 text-text hover:text-text-muted transition-colors">
            Home
          </a>
          <a href="/browse/genre/tv" class="py-2 text-text hover:text-text-muted transition-colors">
            TV Shows
          </a>
          <a href="/browse/genre/movies" class="py-2 text-text hover:text-text-muted transition-colors">
            Movies
          </a>
          <a href="/browse/genre/new" class="py-2 text-text hover:text-text-muted transition-colors">
            New & Popular
          </a>
          <a href="/browse/genre/my-list" class="py-2 text-text hover:text-text-muted transition-colors">
            My List
          </a>
          <div class="h-px bg-text-muted/30 my-2"></div>
          <a href="/search" class="py-2 text-text hover:text-text-muted transition-colors">
            Search
          </a>
          {#if activeProfile}
            <NotificationBell profileId={activeProfile.id} />
          {/if}
          <a href="/profiles" class="py-2 text-text hover:text-text-muted transition-colors">
            Profile
          </a>
        {:else}
          <a href="/auth/login" class="py-2 text-text hover:text-text-muted transition-colors">
            Sign In
          </a>
          <a href="/auth/signup" class="py-2 text-text hover:text-text-muted transition-colors">
            Sign Up
          </a>
        {/if}
      </div>
    {/if}
  </div>
</nav>
