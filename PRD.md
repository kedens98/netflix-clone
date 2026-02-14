# PRD: Kflix

## Overview
**One-liner:** A full-featured Netflix clone called Kflix, built with SvelteKit, Tailwind, and PocketBase — designed as a complex personal portfolio project using TMDB mock data.
**Client/Owner:** Kedens (personal project / portfolio piece)
**Timeline:** 10 phases, incremental delivery

## Problem Statement
Building a complex, production-quality Netflix clone to learn SvelteKit, demonstrate advanced frontend skills, and create a standout portfolio piece. The project prioritizes complexity and real-world patterns over simplicity — covering auth, multi-profile, real-time features, search, custom video player UI, recommendations, and admin tooling.

## Target Users
- **Primary:** Portfolio reviewers / hiring managers evaluating frontend engineering depth
- **Secondary:** Kedens as a learner — first time using Svelte/SvelteKit

## Core Features (Priority Order)

### Must Have (Phase 1-3)
1. **Project Foundation** - SvelteKit + Tailwind + PocketBase setup, dark theme, responsive layout, app shell (navbar, sidebar)
2. **Data Layer** - Full relational PocketBase schema, mock data seeder (500+ titles, actors, genres, studios), PocketBase SDK wrapper with error handling and retry
3. **Hero Banner** - Auto-rotating carousel with transition animations, featured title info, CTA buttons (Play, More Info)
4. **Category Rows** - Horizontal scrollable rows per genre/category, drag-to-scroll + arrow navigation, lazy loading
5. **Top 10 Row** - Numbered ranking cards with Netflix's distinctive large-number style
6. **Card System** - Hover expand animation (300ms delay → scale up), position-aware expansion (left/right/center edge detection), metadata overlay (match %, age rating, duration, genre tags)
7. **Title Detail Page** - Full detail page (`/title/[id]`) with parallax hero, tabbed content (Overview, Episodes, Similar, Trailers), cast/crew section, episode picker with season selector for TV shows
8. **Skeleton Loaders** - Loading states for every content component

### Should Have (Phase 4-6)
1. **Auth System** - PocketBase auth with email/password, login/signup pages, route guards and middleware
2. **Profile Picker** - "Who's watching?" screen with hover animations, up to 5 profiles per account with avatar + name, kids profile with filtered content
3. **Profile Management** - Create, edit, delete profiles, avatar picker grid
4. **Watchlist / My List** - Add/remove with animations, persisted per profile
5. **Continue Watching** - Progress bar on cards, percentage-based watch tracking, resume playback position
6. **Custom Video Player UI** - Mock playback page with full player controls, skip intro button, next episode countdown timer
7. **Rating System** - Thumbs up/down per profile per title

### Nice to Have (Phase 7-10)
1. **Live Search** - Debounced input, results grouped by category (movies, shows, actors), search history per profile
2. **Advanced Filters** - Filter by year, rating, genre, language on browse pages
3. **Genre Browse Page** - Dedicated page with sorting and filtering
4. **Recommendation Engine** - "More Like This" based on genre + tag matching algorithm, trending algorithm (weighted by views + recency)
5. **Realtime Notifications** - PocketBase realtime subscriptions, in-app notification system, "New episodes available" badges, toast system
6. **View Transitions** - SvelteKit view transitions API for smooth page navigation
7. **Performance** - Route-based code splitting, service worker for offline shell, image blur-up placeholders, preloading on hover, Web Vitals monitoring
8. **Accessibility** - Screen reader support, focus management, ARIA labels, reduced motion support, keyboard navigation through cards
9. **Admin Dashboard** - Content CRUD, user analytics (mock), image upload with cropping, audit log viewer
10. **"Remind Me"** - Notification opt-in for upcoming titles

## User Flows

### Flow 1: First Visit → Sign Up → Browse
1. User lands on landing page (unauthenticated)
2. User clicks "Sign Up", enters email + password
3. PocketBase creates account, redirects to profile creation
4. User creates a profile (name + avatar)
5. User lands on browse page with hero banner and category rows

### Flow 2: Returning User → Profile Select → Browse
1. User lands on app, auto-redirected to login if no session
2. User logs in with email/password or OAuth
3. "Who's watching?" profile picker appears
4. User selects their profile
5. Browse page loads with personalized rows (Continue Watching, My List, etc.)

### Flow 3: Browse → Discover → Watch
1. User scrolls through category rows
2. User hovers on a card → expand preview with metadata
3. User clicks card → title detail page opens
4. User clicks "Play" → mock video player page
5. Progress is saved to watch history
6. On return, title appears in "Continue Watching" row with progress bar

### Flow 4: Search → Find → Add to List
1. User clicks search icon in navbar
2. Types query, results appear live (debounced)
3. Results grouped by Movies, TV Shows, People
4. User clicks a result → detail page
5. User clicks "+ My List" → title added to watchlist with animation

### Flow 5: Admin → Manage Content
1. Admin user navigates to `/admin`
2. Dashboard shows content stats, recent activity
3. Admin can CRUD titles, manage genres, view user analytics
4. Changes reflect immediately on the browse experience

## Tech Stack Decisions
- **Frontend:** SvelteKit 2, Svelte 5 (runes), Tailwind CSS 4
- **Backend:** PocketBase (Go binary — REST API, realtime, auth, file storage)
- **Auth:** PocketBase built-in auth (email/password only)
- **Hosting:** Local development (PocketBase binary + SvelteKit dev server)
- **Integrations:** TMDB API for real poster/backdrop images in mock data (requires free API key)

## Database Schema (Key Tables)
- `users` - PocketBase built-in auth collection (email, password, avatar, plan_type)
- `profiles` - user_id, name, avatar, is_kids, maturity_level
- `titles` - name, type (movie/series), description, release_year, maturity_rating, duration, poster_url, backdrop_url, trailer_url, featured, trending_score
- `seasons` - title_id, season_number, name
- `episodes` - season_id, episode_number, name, description, duration, thumbnail_url
- `genres` - name, slug
- `title_genres` - title_id, genre_id (many-to-many junction)
- `cast_crew` - name, photo_url, bio
- `title_cast` - title_id, person_id, role (actor/director/writer), character_name
- `watchlist` - profile_id, title_id, added_at
- `watch_history` - profile_id, title_id, episode_id (nullable), progress_percent, last_watched_at
- `ratings` - profile_id, title_id, value (up/down)
- `notifications` - profile_id, title_id, type, read, message, created_at
- `search_history` - profile_id, query, searched_at

## Integrations
- [ ] PocketBase - Backend (auth, database, realtime subscriptions, file storage)
- [ ] TMDB (optional) - Poster/backdrop images for realistic mock data
- [ ] Picsum/Placeholder - Fallback images if not using TMDB

## Edge Cases & Error Handling
- What happens when PocketBase is unreachable? → Show offline banner, use cached data where possible
- What happens when a user has no profiles? → Force redirect to profile creation
- What happens when a title has no poster image? → Fallback placeholder with title text overlay
- What happens when hover card is near viewport edge? → Position-aware expansion (shift left/right)
- What happens when search returns no results? → "No results" state with suggestions
- What if a user tries to create more than 5 profiles? → Disable "Add Profile" button, show limit message
- What happens when auth token expires? → Auto-refresh via PocketBase SDK, fallback to login redirect
- What happens on mobile (no hover)? → Tap to expand card, long-press for quick actions
- What if episode data is missing for a series? → Show "Coming Soon" placeholder

## User Roles & Permissions
- **Viewer (default):** Can browse, search, manage own profiles, watchlist, ratings, watch history
- **Kids Profile:** Same as viewer but content filtered by maturity_level ≤ PG
- **Admin:** All viewer permissions + access to `/admin` dashboard, content CRUD, analytics, user management

## Success Metrics
- All 10 phases implemented and functional
- Smooth animations matching Netflix's UX quality (60fps transitions)
- Responsive across mobile, tablet, and desktop breakpoints
- Full auth flow with multi-profile support working end-to-end
- Lighthouse performance score > 90
- Clean, documented codebase suitable for portfolio review

## Out of Scope
- Real video streaming / transcoding / CDN
- Payment processing / subscription billing
- Email notifications (in-app only)
- Mobile native app (responsive web only)
- Real recommendation ML model (using simple genre/tag matching)
- Content moderation system
- Multi-language i18n (English only)
- Real-time chat or social features

---
*After filling this in, give it to Claude Code to break into implementation phases.*
