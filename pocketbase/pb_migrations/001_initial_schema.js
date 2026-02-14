/// <reference path="../pb_data/types.d.ts" />

/**
 * Initial schema migration for Kflix (Netflix clone)
 * Creates 13 collections with full relational structure
 * Uses two-pass approach: create collections, then add relations
 */

migrate((app) => {
  // ========================================
  // PHASE 1: Create all collections without relation fields
  // ========================================

  // 1. Profiles collection
  const profiles = new Collection({
    name: "profiles",
    type: "base",
    fields: [
      { name: "name", type: "text", required: true, max: 100 },
      { name: "avatar", type: "url", required: false },
      { name: "is_kids", type: "bool", required: true },
      { name: "maturity_level", type: "select", values: ["all", "7+", "13+", "16+", "18+"], maxSelect: 1, required: true }
    ]
  });
  app.save(profiles);

  // 2. Titles collection (movies and series)
  const titles = new Collection({
    name: "titles",
    type: "base",
    fields: [
      { name: "name", type: "text", required: true, max: 200 },
      { name: "type", type: "select", values: ["movie", "series"], maxSelect: 1, required: true },
      { name: "description", type: "editor", required: false },
      { name: "release_year", type: "number", required: true, min: 1900, max: 2100 },
      { name: "maturity_rating", type: "select", values: ["G", "PG", "PG-13", "R", "NC-17", "TV-Y", "TV-Y7", "TV-G", "TV-PG", "TV-14", "TV-MA"], maxSelect: 1, required: true },
      { name: "duration", type: "number", required: false },
      { name: "poster_url", type: "url", required: false },
      { name: "backdrop_url", type: "url", required: false },
      { name: "trailer_url", type: "url", required: false },
      { name: "featured", type: "bool", required: true },
      { name: "trending_score", type: "number", required: false, min: 0 }
    ]
  });
  app.save(titles);

  // 3. Seasons collection
  const seasons = new Collection({
    name: "seasons",
    type: "base",
    fields: [
      { name: "season_number", type: "number", required: true, min: 1 },
      { name: "name", type: "text", required: true, max: 200 }
    ]
  });
  app.save(seasons);

  // 4. Episodes collection
  const episodes = new Collection({
    name: "episodes",
    type: "base",
    fields: [
      { name: "episode_number", type: "number", required: true, min: 1 },
      { name: "name", type: "text", required: true, max: 200 },
      { name: "description", type: "editor", required: false },
      { name: "duration", type: "number", required: true, min: 1 },
      { name: "thumbnail_url", type: "url", required: false }
    ]
  });
  app.save(episodes);

  // 5. Genres collection
  const genres = new Collection({
    name: "genres",
    type: "base",
    fields: [
      { name: "name", type: "text", required: true, max: 100 },
      { name: "slug", type: "text", required: true, max: 100 }
    ]
  });
  app.save(genres);

  // 6. Title-Genres junction table
  const titleGenres = new Collection({
    name: "title_genres",
    type: "base",
    fields: []
  });
  app.save(titleGenres);

  // 7. Cast & Crew collection
  const castCrew = new Collection({
    name: "cast_crew",
    type: "base",
    fields: [
      { name: "name", type: "text", required: true, max: 200 },
      { name: "photo_url", type: "url", required: false },
      { name: "bio", type: "editor", required: false }
    ]
  });
  app.save(castCrew);

  // 8. Title-Cast junction table
  const titleCast = new Collection({
    name: "title_cast",
    type: "base",
    fields: [
      { name: "role", type: "select", values: ["actor", "director", "writer", "producer"], maxSelect: 1, required: true },
      { name: "character_name", type: "text", required: false, max: 200 }
    ]
  });
  app.save(titleCast);

  // 9. Watchlist collection
  const watchlist = new Collection({
    name: "watchlist",
    type: "base",
    fields: [
      { name: "added_at", type: "date", required: true }
    ]
  });
  app.save(watchlist);

  // 10. Watch History collection
  const watchHistory = new Collection({
    name: "watch_history",
    type: "base",
    fields: [
      { name: "progress_percent", type: "number", required: true, min: 0, max: 100 },
      { name: "last_watched_at", type: "date", required: true }
    ]
  });
  app.save(watchHistory);

  // 11. Ratings collection
  const ratings = new Collection({
    name: "ratings",
    type: "base",
    fields: [
      { name: "value", type: "select", values: ["up", "down"], maxSelect: 1, required: true }
    ]
  });
  app.save(ratings);

  // 12. Notifications collection
  const notifications = new Collection({
    name: "notifications",
    type: "base",
    fields: [
      { name: "type", type: "text", required: true, max: 100 },
      { name: "read", type: "bool", required: true },
      { name: "message", type: "text", required: true, max: 500 }
    ]
  });
  app.save(notifications);

  // 13. Search History collection
  const searchHistory = new Collection({
    name: "search_history",
    type: "base",
    fields: [
      { name: "query", type: "text", required: true, max: 200 },
      { name: "searched_at", type: "date", required: true }
    ]
  });
  app.save(searchHistory);

  // ========================================
  // PHASE 2: Add relation fields to collections
  // ========================================

  // Update profiles: add user relation
  const profilesCol = app.findCollectionByNameOrId("profiles");
  profilesCol.fields.push({
    name: "user",
    type: "relation",
    collectionId: app.findCollectionByNameOrId("users").id,
    cascadeDelete: true,
    maxSelect: 1,
    required: true
  });
  app.save(profilesCol);

  // Update seasons: add title relation
  const seasonsCol = app.findCollectionByNameOrId("seasons");
  seasonsCol.fields.push({
    name: "title",
    type: "relation",
    collectionId: app.findCollectionByNameOrId("titles").id,
    cascadeDelete: true,
    maxSelect: 1,
    required: true
  });
  app.save(seasonsCol);

  // Update episodes: add season relation
  const episodesCol = app.findCollectionByNameOrId("episodes");
  episodesCol.fields.push({
    name: "season",
    type: "relation",
    collectionId: app.findCollectionByNameOrId("seasons").id,
    cascadeDelete: true,
    maxSelect: 1,
    required: true
  });
  app.save(episodesCol);

  // Update title_genres: add title and genre relations
  const titleGenresCol = app.findCollectionByNameOrId("title_genres");
  titleGenresCol.fields.push(
    {
      name: "title",
      type: "relation",
      collectionId: app.findCollectionByNameOrId("titles").id,
      cascadeDelete: true,
      maxSelect: 1,
      required: true
    },
    {
      name: "genre",
      type: "relation",
      collectionId: app.findCollectionByNameOrId("genres").id,
      cascadeDelete: true,
      maxSelect: 1,
      required: true
    }
  );
  app.save(titleGenresCol);

  // Update title_cast: add title and person relations
  const titleCastCol = app.findCollectionByNameOrId("title_cast");
  titleCastCol.fields.push(
    {
      name: "title",
      type: "relation",
      collectionId: app.findCollectionByNameOrId("titles").id,
      cascadeDelete: true,
      maxSelect: 1,
      required: true
    },
    {
      name: "person",
      type: "relation",
      collectionId: app.findCollectionByNameOrId("cast_crew").id,
      cascadeDelete: false,
      maxSelect: 1,
      required: true
    }
  );
  app.save(titleCastCol);

  // Update watchlist: add profile and title relations
  const watchlistCol = app.findCollectionByNameOrId("watchlist");
  watchlistCol.fields.push(
    {
      name: "profile",
      type: "relation",
      collectionId: app.findCollectionByNameOrId("profiles").id,
      cascadeDelete: true,
      maxSelect: 1,
      required: true
    },
    {
      name: "title",
      type: "relation",
      collectionId: app.findCollectionByNameOrId("titles").id,
      cascadeDelete: true,
      maxSelect: 1,
      required: true
    }
  );
  app.save(watchlistCol);

  // Update watch_history: add profile, title, and episode relations
  const watchHistoryCol = app.findCollectionByNameOrId("watch_history");
  watchHistoryCol.fields.push(
    {
      name: "profile",
      type: "relation",
      collectionId: app.findCollectionByNameOrId("profiles").id,
      cascadeDelete: true,
      maxSelect: 1,
      required: true
    },
    {
      name: "title",
      type: "relation",
      collectionId: app.findCollectionByNameOrId("titles").id,
      cascadeDelete: true,
      maxSelect: 1,
      required: true
    },
    {
      name: "episode",
      type: "relation",
      collectionId: app.findCollectionByNameOrId("episodes").id,
      cascadeDelete: true,
      maxSelect: 1,
      required: false
    }
  );
  app.save(watchHistoryCol);

  // Update ratings: add profile and title relations
  const ratingsCol = app.findCollectionByNameOrId("ratings");
  ratingsCol.fields.push(
    {
      name: "profile",
      type: "relation",
      collectionId: app.findCollectionByNameOrId("profiles").id,
      cascadeDelete: true,
      maxSelect: 1,
      required: true
    },
    {
      name: "title",
      type: "relation",
      collectionId: app.findCollectionByNameOrId("titles").id,
      cascadeDelete: true,
      maxSelect: 1,
      required: true
    }
  );
  app.save(ratingsCol);

  // Update notifications: add profile and title relations
  const notificationsCol = app.findCollectionByNameOrId("notifications");
  notificationsCol.fields.push(
    {
      name: "profile",
      type: "relation",
      collectionId: app.findCollectionByNameOrId("profiles").id,
      cascadeDelete: true,
      maxSelect: 1,
      required: true
    },
    {
      name: "title",
      type: "relation",
      collectionId: app.findCollectionByNameOrId("titles").id,
      cascadeDelete: false,
      maxSelect: 1,
      required: false
    }
  );
  app.save(notificationsCol);

  // Update search_history: add profile relation
  const searchHistoryCol = app.findCollectionByNameOrId("search_history");
  searchHistoryCol.fields.push({
    name: "profile",
    type: "relation",
    collectionId: app.findCollectionByNameOrId("profiles").id,
    cascadeDelete: true,
    maxSelect: 1,
    required: true
  });
  app.save(searchHistoryCol);

}, (app) => {
  // ========================================
  // DOWN MIGRATION: Delete all collections in reverse order
  // ========================================

  const collections = [
    "search_history",
    "notifications",
    "ratings",
    "watch_history",
    "watchlist",
    "title_cast",
    "title_genres",
    "cast_crew",
    "genres",
    "episodes",
    "seasons",
    "titles",
    "profiles"
  ];

  collections.forEach(name => {
    const collection = app.findCollectionByNameOrId(name);
    if (collection) {
      app.delete(collection);
    }
  });
});
