# Model Viewer implementation plan

## Scope and approach

Model Viewer will be delivered as a web/PWA-first application so the same core supports desktop browsers, Windows packaging later, Android, iOS, and touch devices without maintaining separate rendering engines. The first milestone focuses on a real, working inspection workspace rather than a static mockup: a Three.js viewport, local GLB/GLTF importing, scene hierarchy, selection, properties, statistics, camera controls, wireframe/grid/background controls, responsive navigation, and the supplied logo as the brand source.

The native mobile path uses Capacitor 8 with the same `dist` output. Android and iOS projects are checked into the repository so Android Studio and Xcode can build signed device artifacts without forking the viewer code. The current Linux workspace can generate and synchronize both projects; Android SDK tooling is required for APK compilation, and iOS signing/building requires macOS/Xcode.

Roblox RBXM/RBXMX parsing, script inspection, editing tools, desktop tray behavior, Discord Rich Presence, and native packaging are intentionally staged after the core viewer. Unsupported formats will be reported honestly in the UI and documentation.

## Architecture

- **React + TypeScript + Vite**: fast, portable client application with a small module surface.
- **Three.js + React Three Fiber + Drei**: GPU-backed viewport, orbit controls, grid, selection outline, and transform-ready scene graph.
- **Local-first importing**: files are read in the browser and are never uploaded; object URLs are revoked when replaced.
- **State model**: React state for current scene, selected object, display settings, and statistics; the scene graph remains inspectable and extensible for later undo/redo commands.
- **Responsive shell**: desktop workbench with left explorer/right inspector, compact mobile drawer navigation, touch-friendly controls, and a bottom status rail.
- **Project branding**: supplied Model Viewer logo is copied into `public/assets`; a compressed public logo is also registered in `app.config.ts`.

## Design system

### Candidate styles

- **Neon technical cockpit** (0.06): a dark instrument-panel workspace with electric cyan accents and deliberate status lighting.
- **Quiet CAD atelier** (0.07): a restrained graphite editor with warm neutral surfaces and precision-first hierarchy.
- **Midnight glass lab** (0.05): translucent floating panes over a deep blue-black canvas with luminous data markers.

Chosen style: **Neon technical cockpit**.

- **Design movement**: industrial control-room UI translated into a modern 3D development tool.
- **Core principles**: information-dense but calm; controls stay close to the viewport; every state has a visible status; touch targets remain generous on mobile.
- **Color philosophy**: graphite and ink provide focus, cyan identifies active tools and the brand, lime/amber/red communicate geometry and system status without decorative noise.
- **Layout paradigm**: an edge-docked workbench surrounding a large uninterrupted viewport; the explorer and inspector are rails, not cards competing with the model.
- **Signature elements**: cyan hairline borders, compact uppercase section labels, and small live readouts that feel like instrumentation.
- **Interaction philosophy**: direct manipulation first, explicit feedback second; selections highlight in cyan, unavailable capabilities explain themselves inline.
- **Animation**: short 120–180ms fades/slides for panels and tool changes; no looping motion except subtle viewport grid shimmer and status pulses.
- **Typography**: Inter for primary UI text with JetBrains Mono for metrics, file types, and object properties.
- **Brand essence**: a serious browser-based 3D workbench for developers who need to understand assets quickly; precise, capable, transparent.
- **Brand voice**: concise and technical. Example lines: “Drop a model to inspect its structure.” “Loaded locally — nothing leaves this browser.”
- **Wordmark & logo**: use the supplied cube-and-axis artwork as the dominant mark in the home header, sidebar brand tile, document title, and loading surface.
- **Signature brand color**: electric cyan `#20c8ff`, paired with Model Viewer blue and a controlled lime axis accent.

## Project structure

- `src/App.tsx`: application shell and workspace state.
- `src/components/Viewport.tsx`: Three.js canvas, camera, lighting, grid, selection, and model loading.
- `src/components/Explorer.tsx`: searchable hierarchy and selection controls.
- `src/components/Inspector.tsx`: selected-object properties and statistics.
- `src/styles.css`: responsive visual system and workspace layout.
- `public/assets/`: supplied logo and project images.
- `public/manus-routes.json`: route manifest for the Webdev runtime.

## Delivery workflow

Use the managed project runtime for Preview, run TypeScript/Vite checks, inspect the app through HTTP and source diagnostics, commit to `main`, and keep the repository documentation current. The GitHub connector currently lacks repository-creation permission; the Webdev canonical GitHub flow will be used for the managed checkpoint once the target repository is authorized, rather than bypassing it with raw credentials.
