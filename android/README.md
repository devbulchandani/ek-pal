# Ek Pal Companion (Android) — Phase 1 overlay prototype

Native Android companion for the Ek Pal PWA. Package **`app.ekpal.companion`**, app label
**“Ek Pal Companion”**, version **0.1.0** (Phase 1, local debug build).

The PWA cannot draw above other Android apps, so this companion adds one **user-invoked**
floating pause bubble and a compact pause panel that loads the existing PWA. The PWA stays
fully functional without it. No existing web-app files were changed for this companion.

**Status as of 27 December 2026 — built and unit-tested, not yet device-tested.**

| Item | Result |
|---|---|
| Build | `:app:assembleDebug` **passed** |
| Unit tests | **8 / 8 passed** (`OverlayPolicyTest`) |
| Android lint | `:app:lintDebug` **passed** — 0 errors, 1 benign warning (see below) |
| APK | `app/build/outputs/apk/debug/app-debug.apk` — **964,933 bytes** (about 942 KiB) |
| APK SHA-256 | `b06b3e2e4b2345558ec4879151360f25660ac4a55039448a04a80265d28749d8` |
| Real device / emulator | **Not tested.** `adb devices` was empty and no emulator package is installed. |
| Live Sarvam / API calls | **None made** while building, testing or linting. |
| Git | Source committed in the main repo; build outputs are local and ignored by `android/.gitignore`. |

---

## 1. What it does

- **Companion home screen** (`MainActivity`) with the app title, a short explanation of the
  overlay, live permission/bubble status pills, an inline message area, and plain-language
  privacy/boundary sections.
- **“Allow draw over other apps”** opens
  `Settings.ACTION_MANAGE_OVERLAY_PERMISSION` with `package:app.ekpal.companion` **only when
  tapped**. It never opens Settings by itself. If overlay permission is not granted, the
  Start button is disabled and the UI says “Allow draw over other apps first.”
- **“Start pause bubble”** double-checks `Settings.canDrawOverlays(this)` and only then
  starts `EkPalOverlayService` as a foreground service (`startForegroundService`).
  On Android 13+ it asks once for `POST_NOTIFICATIONS`; the bubble is allowed to run whether
  that is granted or denied.
- **“Stop bubble”** stops the service. **“Open Ek Pal in browser”** opens
  `https://ek-pal.vercel.app` in the default browser as a no-overlay fallback.
- **Floating bubble** — one 64dp marigold/ink pause mark, added with
  `WindowManager` + `TYPE_APPLICATION_OVERLAY` (Android 8.0+). It is non-focusable so it
  does not take keyboard focus from the app underneath. It can be dragged anywhere inside
  the usable screen area (clamped on every move, on rotation and on size changes) and
  carries a small **×** stop badge. Tapping the bubble opens or tucks away the panel;
  tapping the **×** stops the service and removes everything.
- **Compact pause panel** — a second `TYPE_APPLICATION_OVERLAY` window with a 72dp ink
  header and a WebView. It is width-limited (≤460dp), shows a loading state while the page
  loads, and an error state with **Try again** when the page cannot load.
  - Header controls: **“–”** collapses the panel to its header and **“+”** expands it;
    **“×”** closes the panel (the bubble stays); **Stop** stops the bubble and service.
  - Tapping the bubble while any part of the panel is visible hides it; tapping again
    reopens it. The WebView is kept in memory while hidden, so the PWA flow is expected to
    resume where it left off (verify on a real device).
  - Hardware **Back** is consumed by the panel and hides it while the panel has focus.
    Gesture back handling varies by Android version/OEM; the header **×** and the bubble
    toggle are the guaranteed ways to dismiss the panel.
- **WebView configuration** — JavaScript and DOM storage enabled (the PWA needs both),
  loaded at `https://ek-pal.vercel.app/`. No JavaScript bridge (`addJavascriptInterface` is
  not used).
  - Main-frame navigation inside the WebView is restricted to
    `https://ek-pal.vercel.app` (HTTPS; default port or 443). Other `http`/`https`/`mailto`/
    `tel` links are handed to an external app (normally the browser) only when tapped;
    other schemes are dropped.
  - File access, content access, geolocation, multiple windows, automatic JS pop-ups and
    mixed content are disabled. Safe Browsing is on. User-gesture requirement for media
    playback is on.
  - WebView page permission requests (microphone, camera, etc.) and geolocation prompts are
    explicitly **denied**. The companion declares no `RECORD_AUDIO`, so voice capture in the
    overlay is unavailable by design; the PWA's text flow is the Phase 1 path. The PWA source
    handles `NotAllowedError` from `getUserMedia` by showing its mic-denied state; this was
    checked by reading `components/pause-app.tsx`, **not** by running it in WebView.
- **Foreground notification** — a silent, low-importance ongoing notification on the
  `ekpal_overlay_status` channel (no sound, no vibration, hidden from the lock screen), with
  a **Stop** action and a content intent that reopens the companion. If notification
  permission is denied, Android hides this notification; the bubble, panel and the other
  stop paths continue to work and the home screen explains that.
- **Stop paths**: bubble **×** badge, panel **Stop**, notification **Stop** action, in-app
  **Stop bubble**, or removing Ek Pal Companion from Recents (`onTaskRemoved` → `stopSelf`).
  The service returns `START_NOT_STICKY`, so Android does not restart it after it is killed.
- **Cleanup** (`onDestroy`): hides the keyboard, removes the panel window, removes the bubble
  window, stops loading, detaches and destroys the WebView, unregisters the display listener,
  sets `isRunning = false`, and broadcasts a state refresh to the activity.

### Not implemented / deliberately out of scope for Phase 1

- **No AccessibilityService and no NotificationListenerService.** The companion never reads
  other apps' screens, accessibility nodes, notifications, keystrokes or clipboard, and
  never auto-taps anything in another app.
- **No contextual or automatic triggers.** Nothing pops up on its own: the bubble exists only
  after the user starts it, and the panel loads the PWA only after the user taps the bubble.
  There are no Quick Settings tiles, widgets, share targets, schedules or screen/transaction
  detection.
- **No payments or UPI integration of any kind.** No payment initiation, blocking, auto-pay,
  PSP/bank SDK, PIN/OTP handling, or imitation of payment controls. It is a pause page, not a
  payment app.
- **No `RECORD_AUDIO`, camera, location, contacts, SMS, package-query or accessibility
  permissions.** Microphone is intentionally unavailable in the overlay; text is the
  supported path. The standalone PWA in the browser keeps its normal voice support.
- **No analytics, ads, accounts, telemetry, crash reporting, push notifications, or cloud
  sync.** No WebView content is logged.
- **No AndroidX/Compose dependencies.** Plain platform views keep the build small and
  dependency-light. The shell UI copy is English-only; the PWA itself keeps its own
  four-language UI.
- **No release build, signing config, ProGuard/R8 rules or Play Store packaging.** This is a
  local, debug-signed APK.
- **No sharing of local storage with the PWA installed in Chrome.** See “Storage and privacy”
  below.

---

## 2. Permissions in the built APK

Verified with `aapt2 dump badging` on the final APK. These five and only these five
permissions are present:

| Permission | Type | Why |
|---|---|---|
| `android.permission.INTERNET` | Normal | Loads the existing Ek Pal PWA in the panel WebView. |
| `android.permission.SYSTEM_ALERT_WINDOW` | Special app access (“Display over other apps”) | Lets the user-granted bubble and pause panel appear above other apps. Requested by opening the system Settings screen from the in-app button only. |
| `android.permission.FOREGROUND_SERVICE` | Normal | The user-started service that owns the overlay must be a foreground service. |
| `android.permission.FOREGROUND_SERVICE_SPECIAL_USE` | Normal | Required on Android 14+ for the `specialUse` foreground service type declared on the service. |
| `android.permission.POST_NOTIFICATIONS` | Runtime on Android 13+ | Optional ongoing status notification with its Stop action. Denial does not stop the bubble. |

The merged manifest also declares the service as
`android:foregroundServiceType="specialUse"` with the required
`android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE` property, `android:exported="false"`, and only
`MainActivity` is exported (launcher intent filter). `allowBackup="false"`,
`fullBackupContent="false"`, `dataExtractionRules` excludes all domains, and
`usesCleartextTraffic="false"` are set.

A grep of the built APK's badging for `RECORD_AUDIO`, `BIND_ACCESSIBILITY`,
`BIND_NOTIFICATION_LISTENER`, `QUERY_ALL_PACKAGES`, `CAMERA`, `ACCESS_FINE_LOCATION` and
`READ_CONTACTS` returned none.

---

## 3. Implementation map

| Path under `android/` | Purpose |
|---|---|
| `app/src/main/java/app/ekpal/companion/MainActivity.kt` | Permission/privacy education, live status, overlay Settings button, Start/Stop controls, notification permission flow, Open Ek Pal fallback. Plain Android views and brand colours. |
| `app/src/main/java/app/ekpal/companion/EkPalOverlayService.kt` | Foreground service, notification/channel, draggable bubble, compact panel window, WebView + loading/error states, URL handoff, cleanup, state broadcasts. |
| `app/src/main/java/app/ekpal/companion/OverlayPolicy.kt` | Pure policy functions: HTTPS Ek Pal origin check, external-scheme allowlist, bubble clamping, panel mode transitions. Unit-tested. |
| `app/src/main/java/app/ekpal/companion/BubbleView.kt` | Custom-drawn marigold/ink pause mark used for the bubble and header brand mark. |
| `app/src/main/java/app/ekpal/companion/PanelRootLayout.kt` | Panel root that consumes hardware Back to hide the panel. |
| `app/src/main/java/app/ekpal/companion/ViewHelpers.kt` | Small `dp()`/rounded-background/ripple helpers. |
| `app/src/main/AndroidManifest.xml` | Five permissions, non-exported service with `specialUse` type and subtype property, backup/cleartext restrictions. |
| `app/src/main/res/` | Brand colours, strings (app name/notification), theme, adaptive/notification/stop icons, backup exclusion rules. |
| `app/src/test/java/app/ekpal/companion/OverlayPolicyTest.kt` | 8 pure JVM tests (no Android framework, no network, no live calls). |
| `app/build.gradle.kts`, `settings.gradle.kts`, `build.gradle.kts`, `gradle.properties` | Minimal Gradle/AGP setup (AGP 9.3.1 with built-in Kotlin, compile/target 37, min 26). |
| `gradlew`, `gradlew.bat`, `gradle/wrapper/` | Gradle 9.5.0 wrapper copied from an existing working local Android project. |
| `.gitignore` | Ignores `.gradle/`, `.kotlin/`, `.idea/`, `local.properties`, `build/`, `*.apk`, `*.aab`, `*.iml`, `captures/`, `.DS_Store`. |
| `local.properties` | **Local only, gitignored.** Contains `sdk.dir=/Users/devbulchandani/Library/Android/sdk`. Not part of source control. |

### Overlay windows at a glance

| Window | Type / flags | Behaviour |
|---|---|---|
| Bubble | `TYPE_APPLICATION_OVERLAY`, `FLAG_NOT_FOCUSABLE`, `FLAG_NOT_TOUCH_MODAL`, `FLAG_HARDWARE_ACCELERATED`, 64dp × 64dp, `PixelFormat.TRANSLUCENT` | Drawn only after Start. Tap toggles the panel; drag moves it; child **×** badge stops the service. Touches outside its bounds reach the app underneath. |
| Panel | `TYPE_APPLICATION_OVERLAY`, `FLAG_NOT_TOUCH_MODAL`, `FLAG_HARDWARE_ACCELERATED` (focusable so the WebView can receive keyboard input), width ≤460dp, height ≈72% of usable height (bounded), `SOFT_INPUT_ADJUST_RESIZE`, `PixelFormat.TRANSLUCENT` | Added only when the bubble is tapped. Header 72dp; web area below. Removed from WindowManager when closed; WebView kept alive for resume. Touches outside the panel reach the app underneath. |

Geometry uses `WindowManager.currentWindowMetrics` and `WindowInsets` on API 30+, with
`getRealSize` and framework status/navigation-bar dimensions on API 26–29. A
`DisplayManager.DisplayListener` in addition to `onConfigurationChanged` re-clamps the
bubble and re-centres an open panel after rotation/size/density changes.

---

## 4. Storage and privacy

- **The companion itself collects and transmits nothing.** There is no analytics SDK, no
  account, no server owned by this app and no logging of page content. The WebView has no
  native JavaScript bridge.
- **The pause page is the existing PWA.** The WebView loads `https://ek-pal.vercel.app` and
  lets the PWA make its normal same-origin requests (`/api/...`). When the user submits text
  or optional audio for a pause, that content goes to Ek Pal's servers exactly as it does
  from the website, and the PWA's existing handling (including Sarvam processing described
  in the root README) applies. The companion does not add any extra network requests. It
  loads nothing until the user taps the bubble; the service alone makes no network call.
- **Local data is separate.** The overlay's PWA data (for example its jar and habit memory)
  is stored on-device in the companion's private WebView storage (`localStorage`/DOM
  storage). It is **not shared** with the installed PWA in Chrome or another browser, and
  there is no sync between them in Phase 1. It is removed when the companion is uninstalled
  or its app storage is cleared.
- **No backup or device transfer.** `android:allowBackup="false"`,
  `android:fullBackupContent="false"` and `dataExtractionRules` excluding all domains keep
  this local data out of Android backup/transfer.
- **Navigation is contained.** Only HTTPS URLs on `ek-pal.vercel.app` render in the panel.
  External `http`/`https`/`mailto`/`tel` links open in another app (default browser/dialer)
  only on a tap; other schemes are dropped. There is no `intent://` handoff. `mailto:` and
  `tel:` are allowlisted for handoff only, not loaded in WebView.
- **Mic/camera/geolocation are denied in the WebView**, and the app does not declare
  `RECORD_AUDIO`. Voice capture is not part of the overlay Phase 1. The PWA code's
  `NotAllowedError` branch exists (read-only inspection), but WebView mic-denied rendering is
  still a device-test item.
- **Audio note:** because the hidden panel's WebView stays alive to preserve the pause flow,
  any TTS/audio already playing may continue after the panel is tucked away. Tap **Stop**
  (or the bubble's **×**) to end the service and destroy the WebView. This has not been
  tested on a device.
- **Cleartext is off** (`usesCleartextTraffic="false"`, mixed content blocked) and the only
  network origin loaded inside the app is HTTPS.
- **Debug build warning:** the debug APK is debuggable (normal for debug builds) and
  debug-signed with the local debug keystore. Do not distribute it as a production build.

---

## 5. Build requirements and commands

### Requirements

- macOS, Linux or Windows with a JDK compatible with AGP 9.3.1 / Gradle 9.5.0. This build
  was verified with **Java 24.0.1** (`/usr/bin/java`); Android Studio's bundled JDK 17+ is
  expected to work but was not tried here.
- Android SDK with **Platform `android-37.0` (compileSdk/targetSdk 37)** and
  **Build-Tools 36.0.0**. The local SDK at
  `/Users/devbulchandani/Library/Android/sdk` has these; `platform-tools` (`adb`) is needed
  only to install.
- **Gradle 9.5.0** via the included wrapper; **AGP 9.3.1** with built-in Kotlin. No separate
  Kotlin Gradle plugin is applied. No AndroidX/Compose artifacts are used.
- First build needs network access (or a warm Gradle cache) to resolve AGP and JUnit.
  Runtime dependencies of the app itself: only the Kotlin stdlib that AGP adds automatically.
  Test-only dependency: JUnit 4.13.2.
- A local `android/local.properties` with `sdk.dir=...`, or `ANDROID_HOME` set. The
  checked-in `.gitignore` already ignores `local.properties`.

### Exact build commands

From the repository root:

```bash
cd android

# Unit tests + debug APK (verified to pass)
./gradlew :app:testDebugUnitTest :app:assembleDebug

# Lint (verified to pass; 0 errors, 1 benign warning)
./gradlew :app:lintDebug
```

The APK is at:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

The wrapper is the standard Gradle 9.5.0 wrapper copied from an existing working local
project. In this agent's sandbox `~/.gradle` and `~/.android` were read-only, so the verified
runs used the same wrapper with writable temporary homes:

```bash
GRADLE_USER_HOME=/tmp/ekpal-gradle-home \
ANDROID_USER_HOME=/tmp/ekpal-android-home \
./gradlew --no-daemon --offline --console=plain \
  :app:testDebugUnitTest :app:assembleDebug :app:lintDebug
```

On a normal developer machine use the plain `./gradlew ...` commands above. Do not commit
`local.properties`, `.gradle/`, `app/build/` or the APK; `android/.gitignore` ignores them.

### What was verified locally

- `./gradlew :app:testDebugUnitTest :app:assembleDebug` — **BUILD SUCCESSFUL**.
- `./gradlew :app:lintDebug` — **BUILD SUCCESSFUL**, **0 errors, 1 warning**. The remaining
  warning is `ObsoleteSdkInt` for `res/mipmap-anydpi-v26` (suggesting `mipmap-anydpi`); the
  `-v26` folder is kept deliberately because AAPT failed to resolve the adaptive icons from
  an unqualified `mipmap-anydpi` folder in this build.
- 8 tests in `OverlayPolicyTest`, 0 failures, 0 errors, 0 skipped. Coverage: exact-host HTTPS
  allowlist; rejection of HTTP, lookalike hosts, `@`/user-info and other ports;
  external-scheme allowlist; bubble clamping with top/bottom insets, rotation and
  smaller-than-bubble screens; panel toggle/collapse/expand transitions. These are pure JVM
  tests: no network, no live API calls and no Android framework.
- `aapt2 dump badging` on the APK: package `app.ekpal.companion`, versionCode 1,
  versionName 0.1.0, minSdk 26, targetSdk 37, label “Ek Pal Companion”, exactly the five
  permissions in section 2, launcher activity `app.ekpal.companion.MainActivity`.
- `aapt2 dump xmltree` on the merged manifest: service exported=false,
  `foregroundServiceType=0x40000000` (`specialUse`), the `PROPERTY_SPECIAL_USE_FGS_SUBTYPE`
  property present, backup disabled, cleartext traffic disabled.
- `apksigner verify`: signature verifies with APK Signature Scheme v2 (debug key local to
  this build; not checked in).
- APK size **964,933 bytes**; SHA-256
  `b06b3e2e4b2345558ec4879151360f25660ac4a55039448a04a80265d28749d8`.

### What was NOT verified

**No real phone and no emulator were available to this agent.** Before starting:
`adb devices` printed only `List of devices attached` (no devices), and
`/Users/devbulchandani/Library/Android/sdk/emulator` does not exist. Therefore **none** of the
following has been observed at runtime:

- APK install/launch on a device, the rendered home-screen layout, system-bar/IME insets, or
  text wrapping at different font scales;
- the overlay Settings intent on any OEM skin, `Settings.canDrawOverlays` transitions, or the
  notification permission prompt/denial flow;
- actually adding/removing the bubble or panel windows, dragging, edge clamping on rotation,
  or the bubble **×** hit target;
- foreground-service start/stop, the status notification and its Stop action, or Recents-swipe
  cleanup on any Android version/OEM;
- WebView rendering of the live PWA in an overlay window, soft-keyboard input, scrolling,
  loading/error/retry states, external link handoff, audio behavior, or the mic-denied UI;
- the PWA's text/coach/wait/skip/pay flow inside the overlay, or any end-to-end live API call
  from it;
- accessibility (TalkBack) behaviour of the overlay controls or panel Back handling;
- whether a given OEM kills the foreground service or hides overlay windows under battery
  optimisation.

Treat Phase 1 as **compiled and statically checked, pending real-device acceptance** until
the checklist below is run.

---

## 6. Install and test on a real Android device

Use a test phone you control. Android 8.0 (API 26) or newer is required; Android 13+ is the
most important target because of the runtime notification permission. Prefer a stock
Pixel/AOSP-like device first, then one OEM skin if available.

### Install

1. On the phone: enable **Developer options → USB debugging**, connect USB, and approve the
   RSA prompt. Confirm:
   ```bash
   adb devices
   ```
2. From the repository root:
   ```bash
   adb install -r android/app/build/outputs/apk/debug/app-debug.apk
   ```
   Alternatively, copy `app-debug.apk` to the phone (e.g. Downloads), open it in Files, and
   allow “Install unknown apps” for the file manager when prompted.
3. Open the **Ek Pal Companion** launcher icon.

### Acceptance checklist (expected behaviour; not yet run by the agent)

1. **Home screen** — title “Ek Pal Companion”, both permission pills and both bubble/stop
   buttons visible; no crash or scroll/inset overlap.
2. **Overlay denied** — tap “Allow draw over other apps”, then back out without enabling.
   Status must be **NOT ALLOWED**; “Start pause bubble” must be disabled with the hint
   “Allow draw over other apps first.” No overlay should appear.
3. **Overlay granted** — tap “Allow draw over other apps” again, enable **Display over other
   apps** for Ek Pal Companion, return. Status becomes **ALLOWED**; Start enables.
   (Some OEMs label this “Appear on top” or “Display pop-up windows while running in the
   background”.)
4. **Start + notification allowed** — tap “Start pause bubble” and allow notifications on
   Android 13+. Check: bubble appears, status pill becomes **ON**, a silent ongoing
   notification “Ek Pal pause bubble is on” appears with **Stop**.
5. **Start + notification denied** — fresh-install or revoke notification permission, then
   Start again. Expected: bubble still appears and works; status notification is absent;
   the in-app notification card explains the degraded mode and has a button to request or
   open settings. (Android may still show a notice in the Task Manager; that is expected.)
6. **Bubble over another app** — open a harmless app (e.g. a notes/maps app, not a payment
   screen for first tests). The bubble should sit above it. **Drag** it to all edges/corners;
   it must stay fully on-screen. Rotate the phone while it is visible; it must remain
   reachable. Tap it without moving; the panel should open. A tap on the bubble's **×**
   should remove the bubble and stop the service.
7. **Panel loads** — first bubble tap loads `https://ek-pal.vercel.app/`. Check the loading
   state, then the PWA home screen in the compact panel. Confirm the header shows “Ek Pal”,
   **–**, **×**, **Stop**.
8. **Text-first pause flow** — type a small example in the panel, e.g. a nominal “Swiggy
   ₹480” only if you are willing to send a live request (it may call Sarvam and consume
   credits). Confirm the keyboard opens for the text field, typed text is visible, and the
   PWA's normal text pause/coach/timer/jar flow works inside the overlay. Close the panel
   before the underlying app's payment controls; do not use it to make a real payment.
9. **Mic graceful denial** — tap the PWA mic button if present. The WebView should deny
   without an Android RECORD_AUDIO prompt; the PWA should show its mic-denied state and
   keep the text input usable. No audio is recorded by the companion.
10. **Panel controls** — tap the bubble again: panel hides, bubble remains. Tap the bubble
    again: panel returns (expected to retain PWA state; no reload). Header **–** reduces the
    panel to its header; **+** expands it. Header **×** removes the panel only. **Stop**
    removes the panel, bubble and notification and turns the in-app status **OFF**.
11. **Other stop paths** — repeat Start, then stop via (a) in-app “Stop bubble”, (b) the
    notification's Stop action, (c) bubble **×**, (d) swiping Ek Pal Companion from Recents.
    After each: no bubble, no panel, no notification; `adb shell dumpsys activity services
    app.ekpal.companion | grep -i EkPalOverlayService` should show nothing.
12. **Revoke while running** — with the bubble visible, turn off Display over other apps in
    system Settings, then reopen Ek Pal Companion. Expected: service stops and a banner says
    “Draw over other apps was turned off, so the pause bubble was stopped.” Start stays
    disabled. (Whether Android removes the bubble immediately on revoke is OS-dependent.)
13. **Offline/error state** — enable airplane mode, then tap the bubble. Expected: error
    state “Ek Pal couldn't load” with **Try again**; bubble/panel remain closable. Re-enable
    network and tap **Try again**; the PWA should load.
14. **Open in browser fallback** — from the home screen tap “Open Ek Pal in browser”; the
    default browser should open the PWA. No overlay permission is needed for this.
15. **Cleanup** — stop, then uninstall: `adb uninstall app.ekpal.companion`. Confirm no
    overlay or notification remains.

Optional read-only manifest check on the built APK:

```bash
"$HOME/Library/Android/sdk/build-tools/36.0.0/aapt2" dump badging \
  android/app/build/outputs/apk/debug/app-debug.apk | grep -E '^(package:|minSdkVersion|targetSdkVersion|uses-permission|application-label)'
```

---

## 7. Caveats and known limitations

- **Real-device behaviour is unverified** (see above). This is the main open item for
  Phase 1; do not describe the overlay as working on a phone until the checklist passes.
- **WebView storage is isolated from the installed PWA/browser.** Jar, memory and settings in
  the overlay start from defaults and stay in the companion's sandbox; there is no sync.
  The overlay loads whatever is currently live at `https://ek-pal.vercel.app`; a pending or
  broken production deploy shows up as the PWA's own UI or the error state with retry.
- **Voice is intentionally off in the overlay.** The PWA's mic button gets a denied
  permission request; text input is the supported overlay path. This depends on the PWA's
  existing mic-denied UI, which was inspected in source but not run in WebView.
- **Keyboard/IME in a focusable overlay window** is the highest-risk untested area. The
  panel uses `FLAG_NOT_TOUCH_MODAL` without `FLAG_NOT_FOCUSABLE`, `SOFT_INPUT_ADJUST_RESIZE`,
  and `SOFT_INPUT_STATE_UNSPECIFIED`. Some Android versions/OEMs may cover part of the panel
  with the keyboard or not resize overlay windows; check text visibility on the target
  phone. The panel is deliberately narrow and positioned in the upper-middle of the usable
  area to reduce overlap; it does not currently have its own drag handle.
- **Audio may continue after tucking the panel away** because the WebView stays alive to
  preserve state. Stop the service to destroy it. TTS/audio playback inside the WebView has
  not been device-tested.
- **Back:** hardware Back is consumed by the panel root while focused. Gesture/predictive
  Back is dispatched by the system and may operate on the app underneath instead of the
  overlay; the header **×**, bubble toggle and notification Stop remain available.
- **OEM background management** (Xiaomi/HyperOS, OPPO/ColorOS, vivo, Samsung, etc.) may kill
  foreground services or block overlays unless the user allows background activity. This
  app does not request battery-optimisation exemption; that is deliberate Phase 1
  minimalism. Test on the devices you intend to support.
- **Task removal** stops the service by design (`onTaskRemoved`). If an OEM does not deliver
  that callback, the bubble/notification Stop paths still apply.
- **No localisation or dark theme** for the companion shell; its copy is English-only. The
  PWA inside the WebView keeps its own languages and theme. Very large font scales hide the
  panel subtitle; the home screen scrolls.
- **Min SDK 26 (Android 8.0)** and target/compile SDK 37. API 37 is new; future Android
  releases may change foreground-service or overlay rules. Only API 26–37 code paths were
  compiled; none were run on a device.
- **Debug build**: debuggable and debug-signed. No release configuration, minification,
  reproducible-build setup or Play packaging. The debug keystore is generated locally and
  is not included.
- **Lint warning**: `ObsoleteSdkInt` for `mipmap-anydpi-v26` is intentionally left; moving
  adaptive icons to unqualified `mipmap-anydpi` made AAPT fail to find the launcher icons
  during this build.

---

## 8. Privacy and Google Play policy caveats

These are engineering notes, not legal advice. Re-check current Google Play policy and
Android documentation before any distribution.

- **`SYSTEM_ALERT_WINDOW` is a sensitive special access.** Play scrutinises apps that draw
  over other apps. A release would need a clear core-purpose justification, truthful
  disclosure, a privacy policy, and likely a policy review/declaration. This Phase 1 APK is
  **sideload/debug only** and is not Play-ready.
- **`specialUse` foreground service type** requires a use-case declaration in Google Play
  Console. The manifest includes the required `PROPERTY_SPECIAL_USE_FGS_SUBTYPE` property
  explaining the user-invoked pause bubble. Google may reject a `specialUse` declaration
  that it considers covered by another foreground-service type or not justified; obtain
  policy guidance before release.
- **WebView wrapper of your own PWA.** Play's spam/minimum-functionality and web-content
  policies can apply to apps that mainly wrap a website. The companion adds native overlay
  behaviour, but a release review would still assess whether the app provides sufficient
  native value and safe browsing. Keep the system WebView updated; do not enable file
  access or add a JS bridge.
- **No accessibility or notification-listener APIs are used.** That is deliberate: those
  APIs are high-risk for this use case and were not approved for Phase 2. Do not add them,
  screen scraping, notification reading or contextual auto-triggers without explicit user
  approval, a fresh privacy review and Play policy review.
- **Runtime permission timing:** overlay permission is requested only by an explicit button
  that opens system Settings; notification permission is requested after the user taps
  Start (or the in-app Allow notifications button), not at launch. Keep it that way if the
  UI is redesigned.
- **Data Safety / privacy policy:** the companion collects no data itself and has no
  analytics, ads or accounts. However, using the pause page sends the user's inputs to Ek
  Pal's servers (and Sarvam processing per the PWA's design), and the WebView stores local
  data on-device. Any Play listing must describe that accurately and point to the Ek Pal
  privacy policy; the existing PWA policies/notices still apply to the web content.
- **Financial-services positioning:** the app is a pause/education companion, not a payment
  app or financial advisor. It does not link to a PSP, initiate or block payments, or claim
  real savings. Keep marketing copy honest: the jar is virtual; the bubble is user-invoked;
  it never sees a payment screen or transaction.
- **Distribution:** only share debug builds with testers you trust (they are debug-signed
  and debuggable). Use an internal testing track or direct install for Phase 1; do not
  publish to production Play without release signing, policy declarations and real-device
  QA. If the app later adds any contextual screen/notification detection, that is a new
  Phase 2 decision requiring explicit approval and policy review.

---

## 9. Suggested next steps

1. Run the acceptance checklist on at least one stock Android 13+ phone and one Android
   14/15 device; record pass/fail per item.
2. Fix whatever the device reveals, especially IME handling, panel focusing/touch
   pass-through, rotation, notification-stop behaviour and the overlay-permission intent on
   OEM skins.
3. Only then decide whether a release track (signing, Play Console `specialUse` declaration,
   privacy policy, Data Safety form) is worth pursuing for Phase 1. Do not start Phase 2
   (AccessibilityService / NotificationListenerService / contextual triggers) without
   separate explicit user approval and policy review.
