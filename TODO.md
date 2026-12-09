# Model Viewer TODO

## Milestone 1 — functional responsive viewer

- [ ] Create a public `Model-Viewer` repository under the owner's GitHub account and keep repository ownership and administrator permissions under the owner’s control; contributors may use pull requests without automatic administrator permissions.
- [x] Use the supplied Model Viewer logo consistently for the application mark, browser identity, home surface, and workspace branding.
- [x] Provide a responsive dark interface with Home, Model Viewer, Object Explorer, Geometry Inspector, Model Statistics, Performance Analyzer, Script Viewer, and Settings entry points; desktop and mobile layouts must be intentionally designed rather than merely shrunk.
- [x] Provide a real 3D viewport with orbit, pan, zoom, model centering, camera reset, grid/axis display, solid/wireframe display, lighting controls, background customization, and object selection.
- [x] Import GLB and GLTF files locally in the browser and provide clear unsupported-format messaging for formats not yet implemented.
- [x] Show an expandable scene hierarchy, search objects, select objects, hide/show objects, and surface useful selected-object properties.
- [x] Display object, mesh, vertex, triangle, material, texture, attachment, dimension, and estimated-complexity statistics where the imported data makes them available.
- [x] Provide touch-friendly viewport navigation and responsive drawer behavior for mobile browsers.
- [x] Document that imported files are processed locally and that no cookies, passwords, authentication tokens, hidden tracking, or undisclosed data collection are used.
- [x] Add Capacitor Android and iOS projects that reuse the browser build, use the supplied logo for native assets, and include mobile build instructions.
- [ ] Produce a signed Android APK/AAB with an Android SDK and owner-controlled signing key.
- [ ] Build and sign the iOS app on macOS/Xcode with the owner's Apple Developer account.

## Later milestones

- [ ] Add functional move, rotate, scale, duplicate, delete, group/ungroup, alignment, local/global coordinate, grid snap, undo, and redo tools.
- [ ] Add geometry inspection for vertices, faces, edges, normals, UVs, and material/texture details.
- [ ] Add legitimate RBXM and RBXMX parsing with explicit unsupported-feature reporting.
- [ ] Add read-only Roblox Lua/Luau script inspection with syntax highlighting and safe local editing.
- [ ] Add performance analysis and optimization suggestions for high-poly meshes, large textures, object count, and rendering bottlenecks.
- [x] Add optional Discord Rich Presence through the official Discord Social SDK on Android, with web, iOS, and desktop browser limitations documented.
- [ ] Add desktop packaging, minimize-to-tray where supported, mobile state restoration, production builds, and broader automated test coverage.
