package app.ekpal.companion

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.app.NotificationManager
import android.content.ActivityNotFoundException
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView

/**
 * Companion home screen: explains the one special permission, shows live permission and
 * bubble status, and lets the user explicitly start or stop the Phase 1 pause bubble.
 * It never opens system settings by itself; the user must tap a button first.
 */
@SuppressLint("SetTextI18n") // Phase 1 UI copy is English-only and lives beside the views.
class MainActivity : Activity() {

    companion object {
        private const val REQUEST_NOTIFICATIONS = 5201
        private const val KEY_NOTIF_REQUESTED = "notif_permission_requested"
        private const val KEY_MESSAGE = "inline_message"
    }

    private lateinit var contentColumn: LinearLayout
    private lateinit var overlayPill: TextView
    private lateinit var overlayButton: Button
    private lateinit var notifPill: TextView
    private lateinit var notifDetail: TextView
    private lateinit var notifButton: Button
    private lateinit var bubblePill: TextView
    private lateinit var bubbleDetail: TextView
    private lateinit var messageView: TextView
    private lateinit var startButton: Button
    private lateinit var startHint: TextView
    private lateinit var stopButton: Button
    private lateinit var openButton: Button

    private var notificationPermissionRequested: Boolean = false
    private var messageText: String? = null
    private var stateReceiverRegistered: Boolean = false

    private val stateReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            refreshUi()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        notificationPermissionRequested =
            savedInstanceState?.getBoolean(KEY_NOTIF_REQUESTED) ?: false
        messageText = savedInstanceState?.getString(KEY_MESSAGE)
        configureWindow()
        setContentView(buildContentView())
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        outState.putBoolean(KEY_NOTIF_REQUESTED, notificationPermissionRequested)
        outState.putString(KEY_MESSAGE, messageText)
    }

    // On API 33+ the receiver is explicitly NOT_EXPORTED. On API 26-32 that flag overload
    // does not exist; this receiver only triggers a UI refresh from in-process static state
    // and the broadcast is package-scoped with no extras, so a spoofed broadcast is harmless.
    @SuppressLint("UnspecifiedRegisterReceiverFlag")
    override fun onStart() {
        super.onStart()
        if (!stateReceiverRegistered) {
            val filter = IntentFilter(EkPalOverlayService.ACTION_STATE_CHANGED)
            if (Build.VERSION.SDK_INT >= 33) {
                registerReceiver(stateReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
            } else {
                registerReceiver(stateReceiver, filter)
            }
            stateReceiverRegistered = true
        }
    }

    override fun onStop() {
        if (stateReceiverRegistered) {
            unregisterReceiver(stateReceiver)
            stateReceiverRegistered = false
        }
        super.onStop()
    }

    override fun onResume() {
        super.onResume()
        // If the user revoked Draw over other apps while the bubble was running, remove
        // the service and say so, rather than leaving a dead or hidden-looking overlay.
        if (EkPalOverlayService.isRunning && !Settings.canDrawOverlays(this)) {
            EkPalOverlayService.stop(this)
            showMessage("Draw over other apps was turned off, so the pause bubble was stopped.")
        }
        refreshUi()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        refreshUi()
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == REQUEST_NOTIFICATIONS) {
            // Notification permission is optional; the service keeps running either way.
            refreshUi()
        }
    }

    // ---------------------------------------------------------------------------------
    // Window and system bars
    // ---------------------------------------------------------------------------------

    private fun configureWindow() {
        if (Build.VERSION.SDK_INT >= 30) {
            window.setDecorFitsSystemWindows(false)
            window.statusBarColor = Color.TRANSPARENT
            window.navigationBarColor = Color.TRANSPARENT
            val lightBars = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS or
                WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
            window.insetsController?.setSystemBarsAppearance(lightBars, lightBars)
        } else {
            @Suppress("DEPRECATION")
            window.decorView.systemUiVisibility =
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE or
                View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN or
                View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION or
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR or
                View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
            @Suppress("DEPRECATION")
            window.statusBarColor = Color.TRANSPARENT
            @Suppress("DEPRECATION")
            window.navigationBarColor = Color.TRANSPARENT
        }
        if (Build.VERSION.SDK_INT >= 29) {
            window.isStatusBarContrastEnforced = false
            window.isNavigationBarContrastEnforced = false
        }
        window.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE)
    }

    // ---------------------------------------------------------------------------------
    // Permission and state actions
    // ---------------------------------------------------------------------------------

    private fun hasNotificationPermission(): Boolean =
        if (Build.VERSION.SDK_INT >= 33) {
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) ==
                PackageManager.PERMISSION_GRANTED
        } else {
            true
        }

    private fun notificationsAreEnabled(): Boolean {
        if (!hasNotificationPermission()) return false
        val manager = getSystemService(NotificationManager::class.java)
        return manager.areNotificationsEnabled()
    }

    private fun canAskForNotificationPermission(): Boolean {
        if (Build.VERSION.SDK_INT < 33 || hasNotificationPermission()) return false
        return !notificationPermissionRequested ||
            shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS)
    }

    private fun requestNotificationPermission() {
        if (Build.VERSION.SDK_INT < 33) return
        notificationPermissionRequested = true
        requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), REQUEST_NOTIFICATIONS)
    }

    private fun openOverlaySettings() {
        clearMessage()
        val packageUri = Uri.parse("package:$packageName")
        try {
            startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, packageUri))
        } catch (e: ActivityNotFoundException) {
            try {
                startActivity(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION))
            } catch (e2: ActivityNotFoundException) {
                showMessage(
                    "This device doesn't expose the Draw over other apps screen here. Open Android " +
                        "Settings > Apps > Special app access > Display over other apps, then allow Ek Pal Companion."
                )
                refreshUi()
            }
        }
    }

    private fun openNotificationSettings() {
        try {
            startActivity(
                Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                    .putExtra(Settings.EXTRA_APP_PACKAGE, packageName)
            )
        } catch (e: ActivityNotFoundException) {
            try {
                startActivity(
                    Intent(
                        Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                        Uri.parse("package:$packageName")
                    )
                )
            } catch (e2: ActivityNotFoundException) {
                showMessage(
                    "Android notification settings aren't available here. Notifications are " +
                        "optional; the bubble still works without the status notification."
                )
                refreshUi()
            }
        }
    }

    private fun onOverlayButtonClicked() {
        openOverlaySettings()
    }

    private fun onNotificationButtonClicked() {
        if (canAskForNotificationPermission()) {
            requestNotificationPermission()
        } else {
            openNotificationSettings()
        }
    }

    private fun onStartClicked() {
        if (EkPalOverlayService.isRunning) {
            refreshUi()
            return
        }
        if (!Settings.canDrawOverlays(this)) {
            showMessage("Allow draw over other apps first, then tap Start pause bubble.")
            refreshUi()
            return
        }
        clearMessage()
        try {
            EkPalOverlayService.start(this)
        } catch (e: RuntimeException) {
            // Includes ForegroundServiceStartNotAllowedException on Android 12+.
            showMessage(
                "Android couldn't start the pause bubble right now. Bring Ek Pal Companion " +
                    "to the foreground and try again."
            )
            refreshUi()
            return
        }
        // The service is allowed to run without notification permission. Ask once on
        // Android 13+ so the ongoing status notification (with its Stop action) can show.
        if (Build.VERSION.SDK_INT >= 33 && !hasNotificationPermission() &&
            !notificationPermissionRequested
        ) {
            requestNotificationPermission()
        }
        refreshUi()
        window.decorView.postDelayed({ refreshUi() }, 300)
    }

    private fun onStopClicked() {
        clearMessage()
        EkPalOverlayService.stop(this)
        refreshUi()
        window.decorView.postDelayed({ refreshUi() }, 300)
    }

    private fun onOpenEkPalClicked() {
        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(EK_PAL_URL)).apply {
            addCategory(Intent.CATEGORY_BROWSABLE)
        }
        try {
            startActivity(intent)
        } catch (e: ActivityNotFoundException) {
            showMessage(
                "No browser is available to open Ek Pal. You can still use the pause page " +
                    "from the bubble when it's on."
            )
            refreshUi()
        }
    }

    private fun showMessage(text: String) {
        messageText = text
        if (::messageView.isInitialized) {
            messageView.text = text
            messageView.visibility = View.VISIBLE
        }
    }

    private fun clearMessage() {
        messageText = null
        if (::messageView.isInitialized) {
            messageView.text = ""
            messageView.visibility = View.GONE
        }
    }

    // ---------------------------------------------------------------------------------
    // UI refresh
    // ---------------------------------------------------------------------------------

    private fun applyPill(pill: TextView, isOn: Boolean, onText: String, offText: String) {
        pill.text = if (isOn) onText else offText
        pill.background = roundedBackground(
            getColor(if (isOn) R.color.leaf else R.color.rose),
            dp(20f)
        )
        pill.setTextColor(if (isOn) Color.WHITE else getColor(R.color.ink))
    }

    private fun styleButton(button: Button, primary: Boolean) {
        val ink = getColor(R.color.ink)
        val fill = getColor(if (primary) R.color.marigold else R.color.paper_light)
        button.setTextColor(ink)
        button.background = rippleBackground(
            roundedBackground(fill, dp(14f), dp(2), ink),
            0x221B1B45
        )
        button.setPadding(dp(16), dp(12), dp(16), dp(12))
    }

    private fun refreshUi() {
        EkPalOverlayService.lastError?.let { error ->
            showMessage(error)
            EkPalOverlayService.lastError = null
        }

        val overlayAllowed = Settings.canDrawOverlays(this)
        val running = EkPalOverlayService.isRunning
        val notificationsOn = notificationsAreEnabled()
        val runtimeNotificationGranted = hasNotificationPermission()

        // --- Draw over other apps ---
        applyPill(overlayPill, overlayAllowed, "ALLOWED", "NOT ALLOWED")
        overlayButton.text =
            if (overlayAllowed) "Change permission in Settings" else "Allow draw over other apps"
        styleButton(overlayButton, primary = !overlayAllowed)

        // --- Status notification ---
        applyPill(notifPill, notificationsOn, "ON", "OFF")
        when {
            notificationsOn -> {
                notifDetail.text =
                    "On. While the bubble is on, Android shows one ongoing, silent status " +
                        "notification with a Stop action. The bubble's × and the in-app " +
                        "Stop bubble button work regardless."
                notifButton.visibility = View.GONE
            }

            Build.VERSION.SDK_INT >= 33 && !runtimeNotificationGranted -> {
                notifDetail.text =
                    "Optional. Notifications are off, so Android hides the status notification " +
                        "and its Stop action. The bubble still works: stop it from the bubble's ×, " +
                        "the panel's Stop button, or Stop bubble below."
                notifButton.visibility = View.VISIBLE
                notifButton.text =
                    if (canAskForNotificationPermission()) "Allow notifications"
                    else "Open notification settings"
                styleButton(notifButton, primary = false)
            }

            else -> {
                notifDetail.text =
                    "Optional. Notifications are off in system settings, so Android hides the " +
                        "status notification and its Stop action. The bubble still works: stop it " +
                        "from the bubble's ×, the panel's Stop button, or Stop bubble below."
                notifButton.visibility = View.VISIBLE
                notifButton.text = "Open notification settings"
                styleButton(notifButton, primary = false)
            }
        }

        // --- Pause bubble ---
        applyPill(bubblePill, running, "ON", "OFF")
        bubbleDetail.text = when {
            running ->
                "Your pause bubble is on screen now. Tap it to open or hide Ek Pal, drag it " +
                    "to move it, or tap the small × on the bubble to stop it."

            overlayAllowed ->
                "Ready when you are. Start the bubble, then use any app as usual. Nothing " +
                    "appears over other apps until you tap Start pause bubble."

            else ->
                "Not on screen. Allow draw over other apps first; Start pause bubble stays " +
                    "off until you do."
        }

        val startEnabled = overlayAllowed && !running
        startButton.isEnabled = startEnabled
        startButton.alpha = if (startEnabled) 1f else 0.42f
        styleButton(startButton, primary = true)
        startButton.text = "Start pause bubble"
        startHint.text = when {
            !overlayAllowed -> "Allow draw over other apps first."
            running ->
                "Bubble is already on. Stop it from the bubble's ×, the notification's Stop " +
                    "action, or Stop bubble below."

            else ->
                "Starts a foreground service with one silent status notification. The pause " +
                    "page loads only when you tap the bubble."
        }

        stopButton.isEnabled = running
        stopButton.alpha = if (running) 1f else 0.42f
        styleButton(stopButton, primary = false)

        // --- Inline message ---
        val message = messageText
        if (message != null) {
            messageView.text = message
            messageView.visibility = View.VISIBLE
        } else {
            messageView.text = ""
            messageView.visibility = View.GONE
        }
    }

    // ---------------------------------------------------------------------------------
    // Programmatic UI (plain Android views, no AndroidX/Compose dependency)
    // ---------------------------------------------------------------------------------

    private fun buildContentView(): ScrollView {
        val paper = getColor(R.color.paper)
        val scroll = ScrollView(this).apply {
            setBackgroundColor(paper)
            isFillViewport = true
            clipToPadding = false
            isVerticalScrollBarEnabled = false
            overScrollMode = View.OVER_SCROLL_IF_CONTENT_SCROLLS
        }

        val column = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
        }
        contentColumn = column
        scroll.addView(
            column,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.WRAP_CONTENT
            )
        )

        val baseSide = dp(20)
        val baseTop = dp(16)
        val baseBottom = dp(28)
        scroll.setOnApplyWindowInsetsListener { view, insets ->
            val left: Int
            val top: Int
            val right: Int
            val bottom: Int
            if (Build.VERSION.SDK_INT >= 30) {
                val bars = insets.getInsets(
                    WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout()
                )
                val ime = insets.getInsets(WindowInsets.Type.ime())
                left = bars.left
                top = bars.top
                right = bars.right
                bottom = maxOf(bars.bottom, ime.bottom)
            } else {
                @Suppress("DEPRECATION")
                left = insets.systemWindowInsetLeft
                @Suppress("DEPRECATION")
                top = insets.systemWindowInsetTop
                @Suppress("DEPRECATION")
                right = insets.systemWindowInsetRight
                @Suppress("DEPRECATION")
                bottom = insets.systemWindowInsetBottom
            }
            // Centre a ~560dp column on tablets while keeping phones edge-to-edge inside
            // the system-bar insets.
            val extraSide = ((resources.displayMetrics.widthPixels - dp(560)) / 2).coerceAtLeast(0)
            view.setPadding(
                left + baseSide + extraSide,
                top + baseTop,
                right + baseSide + extraSide,
                bottom + baseBottom
            )
            insets
        }
        scroll.requestApplyInsets()

        addToColumn(buildBrandRow(), 0)
        addToColumn(buildHeroCard(), 16)
        addToColumn(makeSectionLabel("SETUP & PERMISSIONS"), 24, 8)
        addToColumn(buildPermissionsCard(), 0)
        addToColumn(makeSectionLabel("PAUSE BUBBLE"), 24, 8)
        addToColumn(buildBubbleCard(), 0)
        addToColumn(makeSectionLabel("WHAT IT DOES — AND NEVER DOES"), 24, 8)
        addToColumn(buildBoundariesCard(), 0)
        addToColumn(makeSectionLabel("PRIVACY & LIMITS"), 24, 8)
        addToColumn(buildPrivacyCard(), 0)
        addToColumn(buildFooter(), 24)
        return scroll
    }

    private fun addToColumn(view: View, topMarginDp: Int, bottomMarginDp: Int = 0) {
        contentColumn.addView(
            view,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply {
                topMargin = dp(topMarginDp)
                bottomMargin = dp(bottomMarginDp)
            }
        )
    }

    private fun buildBrandRow(): View {
        val row = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        val mark = BubbleView(this)
        row.addView(mark, LinearLayout.LayoutParams(dp(46), dp(46)))

        val titles = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        titles.addView(
            TextView(this).apply {
                text = "Ek Pal Companion"
                setTextColor(getColor(R.color.ink))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 26f)
                typeface = Typeface.create("serif", Typeface.BOLD)
                includeFontPadding = false
                setLineSpacing(0f, 1.05f)
            },
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        )
        titles.addView(
            TextView(this).apply {
                text = "एक पल · pause before you pay"
                setTextColor(getColor(R.color.ink_muted))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
                typeface = Typeface.create("sans-serif", Typeface.NORMAL)
                includeFontPadding = false
                setPadding(0, dp(4), 0, 0)
            },
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        )
        row.addView(
            titles,
            LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
                .apply { marginStart = dp(12) }
        )
        return row
    }

    private fun buildHeroCard(): View {
        val card = makeCard()
        card.addView(makeEyebrow("PHASE 1 · USER-INVOKED OVERLAY"))
        card.addView(
            makeDisplayHeading("A pause above your apps — only when you ask.", topDp = 8)
        )
        card.addView(
            makeBody(
                "Tap the Ek Pal bubble to open the same pause page over the app you're using. " +
                    "Ek Pal never reads, records or taps anything in that app.",
                topDp = 10,
                sizeSp = 15f
            )
        )
        card.addView(
            TextView(this).apply {
                text = "Tap: open or hide   ·   Drag: move   ·   ×: stop"
                setTextColor(getColor(R.color.ink))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
                typeface = Typeface.create("sans-serif", Typeface.BOLD)
                gravity = Gravity.CENTER
                includeFontPadding = false
                setLineSpacing(0f, 1.2f)
                setPadding(dp(10), dp(9), dp(10), dp(9))
                background = roundedBackground(getColor(R.color.rose), dp(12f))
            },
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = dp(14) }
        )
        return card
    }

    private fun buildPermissionsCard(): View {
        val card = makeCard()

        // Draw over other apps
        val overlayHeader = makeRow()
        overlayHeader.addView(
            makeTitle("Draw over other apps"),
            LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        )
        overlayPill = makeStatusPill()
        overlayHeader.addView(
            overlayPill,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { marginStart = dp(8) }
        )
        card.addView(
            overlayHeader,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        )
        card.addView(
            makeBody(
                "Needed for the bubble. Android calls it \"Display over other apps\". This is " +
                    "the only special access the app uses — no Accessibility, notification-" +
                    "listening or screen-reading access is requested.",
                topDp = 8,
                sizeSp = 14f
            )
        )
        overlayButton = makeButton("Allow draw over other apps")
        overlayButton.setOnClickListener { onOverlayButtonClicked() }
        card.addView(overlayButton, fullWidthTop(dp(12)))

        addDivider(card, topDp = 16, bottomDp = 16)

        // Notifications
        val notifHeader = makeRow()
        notifHeader.addView(
            makeTitle("Status notification"),
            LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        )
        notifPill = makeStatusPill()
        notifHeader.addView(
            notifPill,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { marginStart = dp(8) }
        )
        card.addView(
            notifHeader,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        )
        notifDetail = makeBody("", topDp = 8, sizeSp = 14f)
        card.addView(
            notifDetail,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        )
        notifButton = makeButton("Allow notifications")
        notifButton.setOnClickListener { onNotificationButtonClicked() }
        card.addView(notifButton, fullWidthTop(dp(12)))
        return card
    }

    private fun buildBubbleCard(): View {
        val card = makeCard()
        val header = makeRow()
        header.addView(
            makeTitle("Pause bubble"),
            LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        )
        bubblePill = makeStatusPill()
        header.addView(
            bubblePill,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { marginStart = dp(8) }
        )
        card.addView(
            header,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        )
        bubbleDetail = makeBody("", topDp = 8, sizeSp = 14f)
        card.addView(
            bubbleDetail,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        )

        messageView = TextView(this).apply {
            setTextColor(getColor(R.color.ink))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
            typeface = Typeface.create("sans-serif", Typeface.BOLD)
            includeFontPadding = false
            setLineSpacing(0f, 1.2f)
            setPadding(dp(12), dp(10), dp(12), dp(10))
            background = roundedBackground(getColor(R.color.rose), dp(12f))
            visibility = View.GONE
        }
        card.addView(messageView, fullWidthTop(dp(12)))

        startButton = makeButton("Start pause bubble")
        startButton.setOnClickListener { onStartClicked() }
        card.addView(startButton, fullWidthTop(dp(14)))

        startHint = TextView(this).apply {
            setTextColor(getColor(R.color.ink_muted))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
            typeface = Typeface.create("sans-serif", Typeface.NORMAL)
            includeFontPadding = false
            setLineSpacing(0f, 1.22f)
        }
        card.addView(
            startHint,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = dp(8) }
        )

        stopButton = makeButton("Stop bubble")
        stopButton.setOnClickListener { onStopClicked() }
        card.addView(stopButton, fullWidthTop(dp(12)))

        openButton = makeButton("Open Ek Pal in browser")
        openButton.contentDescription = "Open the Ek Pal PWA in your default browser"
        styleTextButton(openButton)
        openButton.setOnClickListener { onOpenEkPalClicked() }
        card.addView(openButton, fullWidthTop(dp(10)))

        card.addView(
            TextView(this).apply {
                text = "Works without overlay permission. Opens the full PWA in your default browser."
                setTextColor(getColor(R.color.ink_muted))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f)
                typeface = Typeface.create("sans-serif", Typeface.NORMAL)
                includeFontPadding = false
                setLineSpacing(0f, 1.2f)
            },
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = dp(4) }
        )
        return card
    }

    private fun buildBoundariesCard(): View {
        val card = makeCard()
        card.addView(makeSubheading("It can", getColor(R.color.leaf)))
        addBullet(
            card,
            "✓",
            "Show one small, draggable Ek Pal bubble after you tap Start pause bubble.",
            getColor(R.color.leaf)
        )
        addBullet(
            card,
            "✓",
            "Open the existing Ek Pal pause page over the current app only when you tap the bubble.",
            getColor(R.color.leaf)
        )
        addBullet(
            card,
            "✓",
            "Disappear as soon as you tap the bubble's ×, Stop bubble, the notification's Stop " +
                "action, or close Ek Pal Companion from Recents.",
            getColor(R.color.leaf)
        )

        addDivider(card, topDp = 14, bottomDp = 14)

        card.addView(makeSubheading("It never", getColor(R.color.brick)))
        addBullet(
            card,
            "×",
            "Reads screens, notifications, keystrokes or clipboard content. There is no " +
                "AccessibilityService and no NotificationListenerService.",
            getColor(R.color.brick)
        )
        addBullet(
            card,
            "×",
            "Appears on its own. The bubble shows only after you tap Start, and the pause " +
                "panel opens only when you tap the bubble.",
            getColor(R.color.brick)
        )
        addBullet(
            card,
            "×",
            "Touches UPI, payments, PINs, OTPs or bank credentials. It cannot pay, block, " +
                "alter or imitate a payment control.",
            getColor(R.color.brick)
        )
        addBullet(
            card,
            "×",
            "Adds analytics, accounts, ads or cloud sync. The companion itself collects nothing.",
            getColor(R.color.brick)
        )
        return card
    }

    private fun buildPrivacyCard(): View {
        val card = makeCard()
        addPrivacyItem(
            card,
            "Where the pause page comes from",
            "The panel is a WebView that loads https://ek-pal.vercel.app, the same PWA. When " +
                "you use it, the usual Ek Pal requests — including text or optional audio you " +
                "submit for a pause — go to Ek Pal's servers, just as they do in a browser. " +
                "The companion adds no tracking and has no JavaScript bridge into native code.",
            first = true
        )
        addPrivacyItem(
            card,
            "Local data is separate",
            "The overlay's Ek Pal data (such as its jar and memory) lives on this device in " +
                "the companion's private WebView storage. It is not shared with the PWA in " +
                "your browser, and it is removed if you uninstall the companion or clear its " +
                "app storage."
        )
        addPrivacyItem(
            card,
            "Text-first, mic off",
            "The companion does not request RECORD_AUDIO. Microphone requests inside the " +
                "pause panel are denied, so voice capture is unavailable there; the text pause " +
                "flow still works."
        )
        addPrivacyItem(
            card,
            "Notifications are optional",
            "If you deny notification permission, the bubble still runs; Android simply hides " +
                "the ongoing status notification. The bubble and panel stay visible and " +
                "stoppable from the bubble's ×, the panel, or this app."
        )
        addPrivacyItem(
            card,
            "Links stay contained",
            "Only https://ek-pal.vercel.app loads inside the panel. Other links open in your " +
                "default browser only when you tap them. File and content access are disabled, " +
                "mixed content is blocked and geolocation is off."
        )
        addPrivacyItem(
            card,
            "Local debug build",
            "This is a Phase 1 debug build (0.1.0), not a Play Store release. Overlay " +
                "behaviour and keyboard handling vary by Android version and OEM; see " +
                "android/README.md for the real-device checks that are still pending."
        )
        return card
    }

    private fun buildFooter(): View =
        TextView(this).apply {
            text = "Ek Pal is a pause, not a payment app.\n" +
                "Jar is virtual. Voice is optional and AI-generated.\n" +
                "Companion 0.1.0 · Phase 1 · local debug build"
            gravity = Gravity.CENTER
            setTextColor(getColor(R.color.ink_muted))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            typeface = Typeface.create("sans-serif", Typeface.NORMAL)
            includeFontPadding = false
            setLineSpacing(0f, 1.35f)
        }

    // ---------------------------------------------------------------------------------
    // Small view builders
    // ---------------------------------------------------------------------------------

    private fun makeCard(): LinearLayout = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        background = roundedBackground(
            getColor(R.color.paper_light),
            dp(18f),
            dp(2),
            getColor(R.color.ink)
        )
        setPadding(dp(16), dp(16), dp(16), dp(16))
        elevation = dp(2f)
        clipToOutline = false
    }

    private fun makeRow(): LinearLayout = LinearLayout(this).apply {
        orientation = LinearLayout.HORIZONTAL
        gravity = Gravity.CENTER_VERTICAL
    }

    private fun makeSectionLabel(text: String): TextView = TextView(this).apply {
        this.text = text
        setTextColor(getColor(R.color.ink_muted))
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f)
        typeface = Typeface.create("sans-serif", Typeface.BOLD)
        letterSpacing = 0.1f
        includeFontPadding = false
    }

    private fun makeEyebrow(text: String): TextView = TextView(this).apply {
        this.text = text
        setTextColor(getColor(R.color.leaf))
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
        typeface = Typeface.create("sans-serif", Typeface.BOLD)
        letterSpacing = 0.1f
        includeFontPadding = false
    }

    private fun makeDisplayHeading(text: String, topDp: Int = 0): TextView = TextView(this).apply {
        this.text = text
        setTextColor(getColor(R.color.ink))
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 23f)
        typeface = Typeface.create("serif", Typeface.BOLD)
        includeFontPadding = false
        setLineSpacing(0f, 1.08f)
        layoutParams = wrapTop(topDp)
    }

    private fun makeTitle(text: String): TextView = TextView(this).apply {
        this.text = text
        setTextColor(getColor(R.color.ink))
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 16.5f)
        typeface = Typeface.create("sans-serif", Typeface.BOLD)
        includeFontPadding = false
        setLineSpacing(0f, 1.15f)
    }

    private fun makeSubheading(text: String, color: Int): TextView = TextView(this).apply {
        this.text = text
        setTextColor(color)
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
        typeface = Typeface.create("sans-serif", Typeface.BOLD)
        includeFontPadding = false
    }

    private fun makeBody(
        text: String,
        topDp: Int = 0,
        sizeSp: Float = 14f,
        color: Int = getColor(R.color.ink_soft)
    ): TextView = TextView(this).apply {
        this.text = text
        setTextColor(color)
        setTextSize(TypedValue.COMPLEX_UNIT_SP, sizeSp)
        typeface = Typeface.create("sans-serif", Typeface.NORMAL)
        includeFontPadding = false
        setLineSpacing(0f, 1.22f)
        layoutParams = wrapTop(topDp)
    }

    private fun makeStatusPill(): TextView = TextView(this).apply {
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 10.5f)
        typeface = Typeface.create("sans-serif", Typeface.BOLD)
        letterSpacing = 0.06f
        gravity = Gravity.CENTER
        includeFontPadding = false
        setPadding(dp(9), dp(5), dp(9), dp(5))
        maxLines = 1
    }

    private fun makeButton(label: String): Button = Button(this).apply {
        text = label
        isAllCaps = false
        setTextSize(TypedValue.COMPLEX_UNIT_SP, 15.5f)
        typeface = Typeface.create("sans-serif", Typeface.BOLD)
        gravity = Gravity.CENTER
        includeFontPadding = false
        stateListAnimator = null
        minimumHeight = dp(52)
        setPadding(dp(16), dp(12), dp(16), dp(12))
        isClickable = true
        isFocusable = true
    }

    private fun styleTextButton(button: Button) {
        button.setTextColor(getColor(R.color.leaf))
        button.background = rippleBackground(
            roundedBackground(Color.TRANSPARENT, dp(14f)),
            0x222D7A5B
        )
        button.minimumHeight = dp(46)
    }

    private fun wrapTop(topDp: Int): LinearLayout.LayoutParams =
        LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = dp(topDp) }

    private fun fullWidthTop(topDp: Int): LinearLayout.LayoutParams =
        LinearLayout.LayoutParams(
            LinearLayout.LayoutParams.MATCH_PARENT,
            LinearLayout.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = dp(topDp) }

    private fun addDivider(card: LinearLayout, topDp: Int, bottomDp: Int) {
        card.addView(
            View(this).apply { setBackgroundColor(getColor(R.color.divider)) },
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(1)
            ).apply {
                topMargin = dp(topDp)
                bottomMargin = dp(bottomDp)
            }
        )
    }

    private fun addBullet(card: LinearLayout, marker: String, text: String, markerColor: Int) {
        val row = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.TOP
        }
        row.addView(
            TextView(this).apply {
                this.text = marker
                setTextColor(markerColor)
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
                typeface = Typeface.create("sans-serif", Typeface.BOLD)
                includeFontPadding = false
            },
            LinearLayout.LayoutParams(dp(20), LinearLayout.LayoutParams.WRAP_CONTENT)
        )
        row.addView(
            TextView(this).apply {
                this.text = text
                setTextColor(getColor(R.color.ink_soft))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
                typeface = Typeface.create("sans-serif", Typeface.NORMAL)
                includeFontPadding = false
                setLineSpacing(0f, 1.22f)
            },
            LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        )
        card.addView(
            row,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            ).apply { topMargin = dp(9) }
        )
    }

    private fun addPrivacyItem(
        card: LinearLayout,
        heading: String,
        body: String,
        first: Boolean = false
    ) {
        card.addView(
            TextView(this).apply {
                text = heading
                setTextColor(getColor(R.color.ink))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
                typeface = Typeface.create("sans-serif", Typeface.BOLD)
                includeFontPadding = false
            },
            wrapTop(if (first) 0 else 12)
        )
        card.addView(
            TextView(this).apply {
                text = body
                setTextColor(getColor(R.color.ink_soft))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
                typeface = Typeface.create("sans-serif", Typeface.NORMAL)
                includeFontPadding = false
                setLineSpacing(0f, 1.22f)
            },
            wrapTop(4)
        )
    }
}
