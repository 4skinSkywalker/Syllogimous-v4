# Aeon Flexx CSS: Source and Integration

- Source: https://github.com/4skinSkywalker/Aeon-Flexx-CSS
- The project's npm scripts synchronize the source from the `main` branch before starting or building the app.
- `aeon-flexx.css` and `../js/aeon-flexx.js` are local copies synchronized together from the same current revision of `main`. Line endings may differ.
- The repository does not include a license file. Verify usage rights with the author before distribution.

The stylesheet is active and imports Share Tech Mono from Google Fonts. `aeon-compat.css` contains local adaptations; the unified script is registered in `angular.json` and handles range controls, self-type, and the existing keyboard listeners. The Angular component calls the Aeon API to synchronize programmatically updated range values.

Synchronization requires network access and stops the operation if it fails. Direct `ng build` and `ng serve` commands bypass npm hooks: use `npm run build` and `npm start`, or run `npm run sync-aeon` first.
