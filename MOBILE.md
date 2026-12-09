# Mobile builds

Model Viewer uses Capacitor 8 to package the same responsive Three.js web workspace for Android and iOS. The browser build remains the source of truth, so model inspection behavior stays consistent across desktop browsers, Android, and iPhone/iPad. Use Node.js 22 or newer and pnpm 10 for the project toolchain.

## Prepare native projects

```bash
pnpm install
pnpm run mobile:build
```

`mobile:build` creates the production web bundle and synchronizes it into the native projects. The generated projects are `android/` and `ios/App/`. The synchronized WebView bundle is generated output and is intentionally ignored by Git; run this command again after source changes.

## Android APK

Open the Android project in Android Studio:

```bash
pnpm run android:open
```

From Android Studio, choose an emulator or connected device. For a release APK, use **Build → Generate Signed App Bundle / APK** and configure your own signing key. A Linux machine can prepare the project, but an Android SDK, Gradle, and a full JDK installation are required to compile it.

## iOS

Open the iOS project on macOS with Xcode:

```bash
pnpm run ios:open
```

Choose a signing team and bundle identifier in Xcode, then run on an iPhone/iPad or archive for TestFlight/App Store distribution. Apple signing and App Store distribution require macOS/Xcode and the owner’s Apple Developer account.

## Mobile behavior

The app uses the supplied Model Viewer logo for native icon generation and the dark Model Viewer splash surface. File importing uses the existing browser-local GLB/GLTF flow inside the native WebView. Imported files are not uploaded by the app, and imported scripts are not executed. Android and iOS may suspend background execution; the native shell restores the web workspace when the OS resumes it.
