# Mobile builds

Model Viewer uses Capacitor 8 to package the same responsive Three.js web workspace for Android and iOS. The browser build remains the source of truth, so model inspection behavior stays consistent across desktop browsers, Android, and iPhone/iPad. Use Node.js 22 or newer and pnpm 10 for the project toolchain.

## Prepare native projects

```bash
pnpm install
pnpm run mobile:build
```

`mobile:build` creates the production web bundle and synchronizes it into the native projects. The generated projects are `android/` and `ios/App/`. The synchronized WebView bundle is generated output and is intentionally ignored by Git; run this command again after source changes.

## Android Discord Rich Presence

The Android project includes a native bridge for the official Discord Social SDK. It publishes `Inspecting 3D models` with application ID `1580239797430259915` when the Discord Android app is installed and the user is signed in. The browser, iOS, and desktop browser builds do not publish Rich Presence.

The SDK archive is distributed separately by Discord and is not committed to this public repository. To build the Android integration locally, obtain the authorized `DiscordSocialSdk-1.11.24259.zip`, extract `discord_social_sdk/lib/release/discord_partner_sdk.aar`, and place it at `android/app/libs/discord_partner_sdk.aar`. The Android build also requires NDK `27.2.12479018` and CMake `3.22.1`.

After placing the AAR, build with:

```bash
pnpm run mobile:build
cd android
./gradlew assembleDebug
```

The generated APK includes the native SDK libraries for the supported Android ABIs. A real presence check requires an Android device with Discord installed and signed in; an emulator or this build environment cannot confirm how the activity renders on a Discord profile.

## Versioned releases and in-app updates

Android builds are published at [GitHub Releases](https://github.com/zayanmhammad-hue/Model-Viewer/releases). Each release keeps older APKs available and records its new features, fixes, and known limitations.

When the app opens, it checks the latest public release. If a newer version is available, the app shows an update banner with a direct APK download and a release-notes link. Android requires the user to approve the APK installation; the app does not install packages silently.

For a new release, update the package and Android version, rebuild the web bundle and APK, upload the APK to a new GitHub tag, and include a clear `New`, `Fixes`, and `Known limitations` note.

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
