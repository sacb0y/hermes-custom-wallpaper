# Hermes Custom Wallpaper Glass

A standalone [Hermes Desktop](https://hermes-agent.nousresearch.com/) plugin that puts a local picture behind the window. Window Glass decides where that picture shows through. The plugin blurs and dims the image itself and does not restyle Hermes panels.

This is a fork of [White-zhang-xiao-bai/hermes-custom-wallpaper](https://github.com/White-zhang-xiao-bai/hermes-custom-wallpaper). It no longer replaces the active theme, and it no longer paints its own glass over the app.

## Features

- Native image picker through Hermes Desktop's file bridge (macOS and Windows)
- PNG, JPG/JPEG, WebP, GIF and BMP support
- Full-window `cover`, `contain` or `fill` layout
- Position control: center, top, bottom, left or right
- Wallpaper opacity, blur, and a background dim that darkens the picture toward black
- Shows through the same surfaces Window Glass clears, including the redesigned shell's canvas and panels. Raised cards and the terminal stay solid
- Image blur frosts the picture itself. It does not blur Hermes panels
- English settings page under Settings → Plugins → Wallpaper
- Immediate preview with plugin-scoped persistent settings
- No background image is bundled or uploaded
- Wallpaper styling stays off until an image is chosen, so installing it does not recolor the app

## Install

1. Create the plugin directory. Use `HERMES_HOME` when it is set. On Windows that is usually `%LOCALAPPDATA%\hermes`, not `%USERPROFILE%\.hermes`.

   ```sh
   mkdir -p "${HERMES_HOME:-$HOME/.hermes}/desktop-plugins/custom-wallpaper-glass"
   ```

   Or, from a clone of this repo:

   ```sh
   sh install.sh
   ```

2. If you did not run `install.sh`, copy `desktop/plugin.js` from this repository into that directory as `plugin.js`. The folder name must stay `custom-wallpaper-glass`.

3. In Hermes Desktop, run **Ctrl+K** (macOS: **⌘K**) → **Reload desktop plugins**. The app also watches the folder, so a new copy often loads on its own.

4. Open **Settings → Plugins → Wallpaper**.

5. Click **Choose image** and select a local image.

The plugin reads the selected image through Hermes Desktop's native file bridge. The image stays local and is not committed to this repository.

The picture uses the same transparency rules as Window Glass, so it shows through chat and the sidebar without turning Glass on. **Image blur** frosts the picture itself. **Background dim** defaults to 40%. Lowering image opacity fades it toward black, not toward a white window.

## Development

```sh
node --check desktop/plugin.js
hermes plugins validate . --install-deps
```

The runtime plugin uses only the Hermes plugin SDK and React runtime shims. It is a plain ESM JavaScript file and does not require a build step.

## Notes

- The plugin stores settings in its namespaced plugin storage.
- If an older copy is already installed, replace its `plugin.js` and reload desktop plugins.
- The plugin is designed for Hermes Desktop, not the CLI or TUI.
- See-through uses the same surface rules as Window Glass, plus the redesign canvas and panel painters Glass clears in full-window mode. The blur and the dim are on the picture, not on Hermes panels.
- Menus, dialogs, and the terminal canvas stay solid because Glass leaves them solid.

## License

MIT. Original work by [White-zhang-xiao-bai](https://github.com/White-zhang-xiao-bai/hermes-custom-wallpaper).
