/// <reference path="../pb_data/types.d.ts" />

/**
 * Initial schema migration for Kflix (Netflix clone)
 * Creates 13 collections with full relational structure
 * All fields defined inline to avoid PB 0.27+ push() issues
 */

migrate((app) => {
  // ---- Independent collections (no relations) ----

  const genres = new Collection({
    name: "genres",
    type: "base",
    fields: [
      { name: "name", type: "text", required: true, max: 100 },
      { name: "slug", type: "text", required: true, max: 100 }
    ]
  });
  app.save(genres);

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
      { name: "featured", type: "bool" },
      { name: "trending_score", type: "number", required: false, min: 0 }
    ]
  });
  app.save(titles);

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

  // ---- Collections with relations ----

  const profiles = new Collection({
    name: "profiles",
    type: "base",
    fields: [
      { name: "user", type: "relation", collectionId: app.findCollectionByNameOrId("users").id, cascadeDelete: true, maxSelect: 1, required: true },
      { name: "name", type: "text", required: true, max: 100 },
      { name: "avatar", type: "url", required: false },
      { name: "is_kids", type: "bool" },
      { name: "maturity_level", type: "select", values: ["all", "7+", "13+", "16+", "18+"], maxSelect: 1, required: true }
    ]
  });
  app.save(profiles);

  const seasons = new Collection({
    name: "seasons",
    type: "base",
    fields: [
      { name: "title", type: "relation", collectionId: titles.id, cascadeDelete: true, maxSelect: 1, required: true },
      { name: "season_number", type: "number", required: true, min: 1 },
      { name: "name", type: "text", required: true, max: 200 }
    ]
  });
  app.save(seasons);

  const episodes = new Collection({
    name: "episodes",
    type: "base",
    fields: [
      { name: "season", type: "relation", collectionId: seasons.id, cascadeDelete: true, maxSelect: 1, required: true },
      { name: "episode_number", type: "number", required: true, min: 1 },
      { name: "name", type: "text", required: true, max: 200 },
      { name: "description", type: "editor", required: false },
      { name: "duration", type: "number", required: true, min: 1 },
      { name: "thumbnail_url", type: "url", required: false }
    ]
  });
  app.save(episodes);

  const titleGenres = new Collection({
    name: "title_genres",
    type: "base",
    fields: [
      { name: "title", type: "relation", collectionId: titles.id, cascadeDelete: true, maxSelect: 1, required: true },
      { name: "genre", type: "relation", collectionId: genres.id, cascadeDelete: true, maxSelect: 1, required: true }
    ]
  });
  app.save(titleGenres);

  const titleCast = new Collection({
    name: "title_cast",
    type: "base",
    fields: [
      { name: "title", type: "relation", collectionId: titles.id, cascadeDelete: true, maxSelect: 1, required: true },
      { name: "person", type: "relation", collectionId: castCrew.id, cascadeDelete: false, maxSelect: 1, required: true },
      { name: "role", type: "select", values: ["actor", "director", "writer", "producer"], maxSelect: 1, required: true },
      { name: "character_name", type: "text", required: false, max: 200 }
    ]
  });
  app.save(titleCast);

  const watchlist = new Collection({
    name: "watchlist",
    type: "base",
    fields: [
      { name: "profile", type: "relation", collectionId: profiles.id, cascadeDelete: true, maxSelect: 1, required: true },
      { name: "title", type: "relation", collectionId: titles.id, cascadeDelete: true, maxSelect: 1, required: true },
      { name: "added_at", type: "date", required: true }
    ]
  });
  app.save(watchlist);

  const watchHistory = new Collection({
    name: "watch_history",
    type: "base",
    fields: [
      { name: "profile", type: "relation", collectionId: profiles.id, cascadeDelete: true, maxSelect: 1, required: true },
      { name: "title", type: "relation", collectionId: titles.id, cascadeDelete: true, maxSelect: 1, required: true },
      { name: "episode", type: "relation", collectionId: episodes.id, cascadeDelete: true, maxSelect: 1, required: false },
      { name: "progress_percent", type: "number", required: true, min: 0, max: 100 },
      { name: "last_watched_at", type: "date", required: true }
    ]
  });
  app.save(watchHistory);

  const ratings = new Collection({
    name: "ratings",
    type: "base",
    fields: [
      { name: "profile", type: "relation", collectionId: profiles.id, cascadeDelete: true, maxSelect: 1, required: true },
      { name: "title", type: "relation", collectionId: titles.id, cascadeDelete: true, maxSelect: 1, required: true },
      { name: "value", type: "select", values: ["up", "down"], maxSelect: 1, required: true }
    ]
  });
  app.save(ratings);

  const notifications = new Collection({
    name: "notifications",
    type: "base",
    fields: [
      { name: "profile", type: "relation", collectionId: profiles.id, cascadeDelete: true, maxSelect: 1, required: true },
      { name: "title", type: "relation", collectionId: titles.id, cascadeDelete: false, maxSelect: 1, required: false },
      { name: "type", type: "text", required: true, max: 100 },
      { name: "read", type: "bool" },
      { name: "message", type: "text", required: true, max: 500 }
    ]
  });
  app.save(notifications);

  const searchHistory = new Collection({
    name: "search_history",
    type: "base",
    fields: [
      { name: "profile", type: "relation", collectionId: profiles.id, cascadeDelete: true, maxSelect: 1, required: true },
      { name: "query", type: "text", required: true, max: 200 },
      { name: "searched_at", type: "date", required: true }
    ]
  });
  app.save(searchHistory);

}, (app) => {
  // DOWN MIGRATION
  const collections = [
    "search_history", "notifications", "ratings", "watch_history", "watchlist",
    "title_cast", "title_genres", "episodes", "seasons", "cast_crew",
    "titles", "genres", "profiles"
  ];

  collections.forEach(name => {
    try {
      const col = app.findCollectionByNameOrId(name);
      if (col) app.delete(col);
    } catch (_) {}
  });
});
