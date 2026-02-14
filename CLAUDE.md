# Kflix — Netflix Clone

A full-stack Netflix clone with modern tech stack and real-time streaming capabilities.

## Tech Stack

- **Frontend**: SvelteKit 2 with Svelte 5 (runes mode)
- **Styling**: Tailwind CSS 4 with custom theme tokens
- **Backend**: PocketBase (SQLite)
- **Language**: TypeScript

## Critical Syntax Rules

### Svelte 5 Runes ONLY

**NEVER use legacy Svelte syntax**. This project uses Svelte 5 runes exclusively:

```svelte
<!-- ✅ CORRECT: Use runes -->
<script lang="ts">
  let count = $state(0);
  let doubled = $derived(count * 2);

  $effect(() => {
    console.log(`Count is ${count}`);
  });

  let { user } = $props<{ user: User }>();
</script>

<!-- ❌ WRONG: Legacy syntax -->
<script lang="ts">
  export let user: User;  // ❌ NO
  let count = 0;          // ❌ NO for reactive state
  $: doubled = count * 2; // ❌ NO
  $: console.log(count);  // ❌ NO
</script>
```

### Tailwind CSS 4 with @theme

Use custom theme tokens defined in `src/app.css`:

```css
@theme {
  --color-bg: #141414;
  --color-surface: #1a1a1a;
  --color-primary: #e50914;
  --color-text: #e5e5e5;
  --color-text-muted: #808080;
  --font-sans: "Helvetica Neue", Helvetica, Arial, sans-serif;
}
```

Tailwind v4 auto-generates utilities from @theme tokens:
```html
<!-- Use token-based utilities directly -->
<div class="bg-bg text-text">        <!-- bg-bg = #141414, text-text = #e5e5e5 -->
<div class="bg-surface text-muted">  <!-- bg-surface = #1a1a1a, text-muted = #808080 -->
<div class="bg-primary">             <!-- bg-primary = #e50914 -->

<!-- Or use var() for arbitrary values -->
<div class="bg-[var(--color-bg)]">
```

## Commands

```bash
npm run dev          # Start SvelteKit dev server (http://localhost:5173)
npm run build        # Build for production
npm run preview      # Preview production build

npm run pb:serve     # Start PocketBase server (http://127.0.0.1:8090)
npm run pb:seed      # Seed database with mock data
npm run dev:all      # Run both SvelteKit + PocketBase concurrently

npx tsx scripts/seed.ts         # Seed database
npx tsx scripts/seed.ts --clear # Clear database only
```

## PocketBase

- **URL**: http://127.0.0.1:8090
- **Admin UI**: http://127.0.0.1:8090/_/
- **Default Admin**: admin@kflix.dev / admin12345
- **Test User**: test@kflix.dev / password123
- **Migrations**: `pocketbase/pb_migrations/`
- **Data File**: `pocketbase/pb_data/data.db`

## Project Structure

```
netflix-clone/
├── src/
│   ├── lib/
│   │   ├── components/        # Svelte components
│   │   │   └── Navbar.svelte
│   │   ├── assets/            # Static assets
│   │   ├── pocketbase.ts      # PocketBase client
│   │   └── index.ts
│   ├── routes/
│   │   ├── +layout.svelte     # Root layout
│   │   ├── +page.svelte       # Homepage
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   └── signup/
│   │   ├── profiles/          # Profile selection/management
│   │   ├── browse/
│   │   │   └── genre/[id]/
│   │   ├── title/[id]/        # Title detail page
│   │   ├── watch/[id]/        # Video player
│   │   ├── search/
│   │   └── admin/             # Admin dashboard
│   ├── app.css                # Global styles + @theme
│   ├── app.html               # HTML template
│   ├── app.d.ts               # Type definitions
│   └── hooks.server.ts        # SSR hooks for auth
├── pocketbase/
│   ├── pb_migrations/         # Database migrations
│   └── pocketbase             # PocketBase binary
├── scripts/
│   └── seed.ts                # Database seeder
├── static/                    # Static assets
├── package.json
├── svelte.config.js
├── vite.config.ts
└── tsconfig.json
```

## Database Collections

1. **users** - User accounts (PocketBase built-in auth)
2. **profiles** - User profiles (multi-profile support, relation→users)
3. **titles** - Movies and TV series
4. **seasons** - TV show seasons (relation→titles)
5. **episodes** - TV show episodes (relation→seasons)
6. **genres** - Content genres (Action, Drama, etc.)
7. **title_genres** - Many-to-many junction (titles↔genres)
8. **cast_crew** - Actors, directors, writers
9. **title_cast** - Many-to-many junction with roles (titles↔cast_crew)
10. **watchlist** - User's saved titles (relation→profiles, →titles)
11. **watch_history** - Playback tracking (relation→profiles, →titles, →episodes)
12. **ratings** - User ratings: thumbs up/down (relation→profiles, →titles)
13. **notifications** - In-app notifications (relation→profiles, →titles)
14. **search_history** - Search tracking (relation→profiles)

## Development Workflow

1. **Start both servers**: `npm run dev:all`
2. **Access app**: http://localhost:5173
3. **Access PocketBase admin**: http://127.0.0.1:8090/_/
4. **Seed data**: `npm run pb:seed` (if database is empty)

## Code Style

- Use TypeScript for all `.ts` and `.svelte` files
- Use Svelte 5 runes syntax exclusively
- Use Tailwind CSS utility classes
- Reference custom theme tokens with `[var(--color-*)]`
- Follow SvelteKit routing conventions
- Use PocketBase SDK for all database operations
