# Model Viewer

![Model Viewer logo](public/assets/model-viewer-logo-meta.png)

Model Viewer is a privacy-first 3D development workspace for inspecting, navigating, and understanding assets in the browser. The project is being built as a responsive web/PWA-first application so the core experience can support desktop browsers, Windows packaging, Android, iOS, and touch devices without splitting the rendering engine.

## Current milestone

The first working milestone includes a real Three.js viewport, orbit/pan/zoom navigation, grid and axis display, solid/wireframe display, background controls, local GLB and GLTF importing, a searchable scene hierarchy, object visibility toggles, selected-object properties, model statistics, responsive mobile drawers, and the supplied Model Viewer branding.

The repository now includes Capacitor Android and iOS projects under `android/` and `ios/`. Follow [MOBILE.md](MOBILE.md) to synchronize the web build, open Android Studio or Xcode, and create platform-signed artifacts. The browser build remains the shared source of truth.

RBXM/RBXMX parsing, geometry-level inspection, editing tools, undo/redo, Roblox script inspection, and desktop tray behavior remain planned milestones. Android now includes optional Discord Rich Presence through the official Discord Social SDK. The browser, iOS, and desktop paths report that Rich Presence is unavailable rather than claiming unsupported support.

## Discord Rich Presence on Android

The Android build uses Discord Social SDK 1.11 and application ID `1580239797430259915` to publish `Inspecting 3D models` for Model Viewer. Discord must be installed and signed in on the Android device. The app does not require a Discord login flow for this direct presence path.

Rich Presence is available only in the Android native build at this milestone. Web, iOS, and desktop browser builds do not publish presence. See [MOBILE.md](MOBILE.md) for SDK setup and build notes.

## Releases and updates

Versioned Android builds are published in [GitHub Releases](https://github.com/zayanmhammad-hue/Model-Viewer/releases). Each release includes its APK, bug fixes, new features, and known limitations. Older releases remain available so users can choose a specific version.

The app checks the latest public GitHub Release when it opens. When a newer release exists, it shows the release summary and links to the APK download and full release notes. Android still asks the user to confirm installation after the APK is downloaded.

## Run locally

Install Node.js and pnpm, then run:

```bash
pnpm install
pnpm run dev
```

The development server listens on port 3000. For a production build:

```bash
pnpm run check
pnpm run build
```

## Privacy

Model files are read locally in the browser and are not uploaded by the application. This project does not collect browser cookies, passwords, authentication tokens, or hidden telemetry. Platform analytics are disabled in the managed project configuration. Any future external integration must be optional and documented before use.

## Contributing

Contributions are welcome through pull requests. Please explain the user-facing behavior, keep changes modular, run `pnpm run check` and `pnpm run build`, and update documentation when a capability or support limitation changes. Repository ownership and administrator permissions remain with the project owner.

## License

Model Viewer is released under the MIT License. See [LICENSE](LICENSE).
