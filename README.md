# Syllogimous v4

Syllogimous v4 is now available! Try it now at: [Syllogimous v4](https://4skinskywalker.github.io/Syllogimous-v4/)

## Development and builds

Use `npm start` to run the app and `npm run build` to build it. These commands and the `prep-deploy` scripts first synchronize Aeon Flexx CSS and JavaScript from its `main` branch; network access is required at build time. The resulting app includes the downloaded files locally. Direct `ng serve` or `ng build` commands bypass the synchronization; run `npm run sync-aeon` first if using them.

The legacy interface in `docs/old-ui` is a production build of commit `4b2a0d63fb4be76757b93f8af1dc7e37330dc457`, using `/Syllogimous-v4/old-ui/` as its base href. The root GitHub Pages 404 fallback redirects legacy deep links to the old entry point, which restores the URL before Angular starts. The `prep-deploy` scripts preserve this directory when rebuilding the current site. Both versions share browser local storage on the same origin.

## TODO
- Allow customization of the start of the week.
- Introduce a setting to adjust the density of directions.
- Enable non-stepped, generic directions in direction questions.
- Define meta relationships for directional and arrangement settings.
- Introduce a new question type focused on hierarchy.
- Add a switch to change between performance-based and tier-based number of premises.

## Attribution-NonCommercial 3.0 Unported (CC BY-NC 3.0)

### You are free to:
#### Share — copy and redistribute the material in any medium or format
#### Adapt — remix, transform, and build upon the material

The licensor cannot revoke these freedoms as long as you follow the license terms.

### Under the following terms:
#### Attribution — You must give appropriate credit, provide a link to the license, and indicate if changes were made. You may do so in any reasonable manner, but not in any way that suggests the licensor endorses you or your use.
#### NonCommercial — You may not use the material for commercial purposes.

No additional restrictions — You may not apply legal terms or technological measures that legally restrict others from doing anything the license permits.
