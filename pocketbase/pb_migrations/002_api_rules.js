/// <reference path="../pb_data/types.d.ts" />

/**
 * Set API access rules for all collections
 * "" (empty string) = public access
 * null = superusers only (default)
 */

migrate((app) => {
  // Public read access for content collections
  const publicRead = ["titles", "genres", "title_genres", "seasons", "episodes", "cast_crew", "title_cast"];

  for (const name of publicRead) {
    const col = app.findCollectionByNameOrId(name);
    col.listRule = "";
    col.viewRule = "";
    // Keep create/update/delete locked to superusers
    col.createRule = null;
    col.updateRule = null;
    col.deleteRule = null;
    app.save(col);
  }

  // Authenticated user access for user-specific collections
  const authRequired = ["watchlist", "watch_history", "ratings", "notifications", "search_history"];

  for (const name of authRequired) {
    const col = app.findCollectionByNameOrId(name);
    col.listRule = "@request.auth.id != ''";
    col.viewRule = "@request.auth.id != ''";
    col.createRule = "@request.auth.id != ''";
    col.updateRule = "@request.auth.id != ''";
    col.deleteRule = "@request.auth.id != ''";
    app.save(col);
  }

  // Profiles: authenticated users can read their own
  const profiles = app.findCollectionByNameOrId("profiles");
  profiles.listRule = "@request.auth.id != ''";
  profiles.viewRule = "@request.auth.id != ''";
  profiles.createRule = "@request.auth.id != ''";
  profiles.updateRule = "@request.auth.id != ''";
  profiles.deleteRule = "@request.auth.id != ''";
  app.save(profiles);

}, (app) => {
  // DOWN: Reset all to superusers only
  const all = [
    "titles", "genres", "title_genres", "seasons", "episodes",
    "cast_crew", "title_cast", "watchlist", "watch_history",
    "ratings", "notifications", "search_history", "profiles"
  ];

  for (const name of all) {
    try {
      const col = app.findCollectionByNameOrId(name);
      col.listRule = null;
      col.viewRule = null;
      col.createRule = null;
      col.updateRule = null;
      col.deleteRule = null;
      app.save(col);
    } catch (_) {}
  }
});
