package app.ekpal.companion

import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.content.res.ColorStateList
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.Point
import android.graphics.Rect
import android.graphics.Typeface
import android.hardware.display.DisplayManager
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.text.TextUtils
import android.util.TypedValue
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.ViewConfiguration
import android.view.ViewGroup
import android.view.WindowInsets
import android.view.WindowManager
import android.view.inputmethod.InputMethodManager
import android.webkit.GeolocationPermissions
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import kotlin.math.hypot
import kotlin.math.roundToInt

/**
 * Foreground service that owns the opt-in Phase 1 overlay.
 *
 * The service is started only from a button in MainActivity after the user has granted
 * "Draw over other apps". It shows one draggable Ek Pal bubble. A compact WebView panel
 * loads the existing PWA only after the user taps the bubble. It never reads, observes or
 * interacts with other apps' content, and it is stopped by the bubble's close badge, the
 * panel's Stop button, the notification's Stop action, the in-app Stop button, or when
 * the user swipes the companion out of Recents.
 */
@SuppressLint("SetTextI18n") // Phase 1 overlay copy is English-only and lives beside the views.
class EkPalOverlayService : Service() {

    companion object {
        const val ACTION_START = "app.ekpal.companion.action.START_OVERLAY"
        const val ACTION_STOP = "app.ekpal.companion.action.STOP_OVERLAY"
        const val ACTION_STATE_CHANGED = "app.ekpal.companion.action.OVERLAY_STATE_CHANGED"

        /** Read by MainActivity to render the current state. */
        @Volatile
        var isRunning: Boolean = false
            private set

        /** A short, user-facing startup failure message, consumed once by MainActivity. */
        @Volatile
        var lastError: String? = null

        private const val CHANNEL_ID = "ekpal_overlay_status"
        private const val NOTIFICATION_ID = 4107
        private const val REQUEST_OPEN_APP = 4108
        private const val REQUEST_STOP_OVERLAY = 4109

        private const val BUBBLE_DP = 64
        private const val BUBBLE_BADGE_DP = 28
        private const val BUBBLE_MARGIN_DP = 6
        private const val HEADER_HEIGHT_DP = 72
        private const val PANEL_MAX_WIDTH_DP = 460
        private const val PANEL_SIDE_MARGIN_DP = 12
        private const val PANEL_VERTICAL_MARGIN_DP = 10

        /** Called only from a foreground Activity button after Settings.canDrawOverlays is true. */
        fun start(context: Context) {
            lastError = null
            val intent = Intent(context, EkPalOverlayService::class.java).setAction(ACTION_START)
            context.startForegroundService(intent)
        }

        /** Stops the service; onDestroy removes the bubble, panel, WebView and notification. */
        fun stop(context: Context) {
            context.stopService(Intent(context, EkPalOverlayService::class.java))
        }
    }

    private data class EdgeInsets(val left: Int, val top: Int, val right: Int, val bottom: Int)

    private lateinit var windowManager: WindowManager
    private val mainHandler = Handler(Looper.getMainLooper())

    private var bubbleView: FrameLayout? = null
    private var bubbleMain: BubbleView? = null
    private var bubbleParams: WindowManager.LayoutParams? = null

    private var panelRoot: PanelRootLayout? = null
    private var panelParams: WindowManager.LayoutParams? = null
    private var webContainer: FrameLayout? = null
    private var webView: WebView? = null
    private var loadingView: View? = null
    private var errorView: View? = null
    private var errorDetail: TextView? = null
    private var collapseButton: TextView? = null

    private var panelMode: PanelMode = PanelMode.HIDDEN
    private var overlayShown: Boolean = false
    private var foregroundStarted: Boolean = false
    private var webViewLoadedOnce: Boolean = false

    private var bubbleSizePx: Int = 0
    private var headerHeightPx: Int = 0
    private var panelWidthPx: Int = 0
    private var panelFullHeightPx: Int = 0
    private var panelCollapsedHeightPx: Int = 0
    private var panelTopY: Int = 0
    private var panelXOffsetPx: Int = 0

    private val displayListener = object : DisplayManager.DisplayListener {
        override fun onDisplayAdded(displayId: Int) = Unit
        override fun onDisplayRemoved(displayId: Int) = Unit
        override fun onDisplayChanged(displayId: Int) {
            // Rotation/size/density changes can also arrive here when the service's
            // onConfigurationChanged callback is not delivered by an OEM build.
            mainHandler.post { relayoutForScreenChange() }
        }
    }

    override fun onCreate() {
        super.onCreate()
        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
        bubbleSizePx = dp(BUBBLE_DP)
        headerHeightPx = dp(HEADER_HEIGHT_DP)
        getSystemService(DisplayManager::class.java).registerDisplayListener(displayListener, mainHandler)
        isRunning = true
        ensureNotificationChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            stopSelf()
            return START_NOT_STICKY
        }

        // Must happen promptly after startForegroundService(), even if the permission
        // below turns out to have been revoked. Then stop cleanly.
        if (!foregroundStarted) {
            startForegroundCompat()
            foregroundStarted = true
        }

        if (!Settings.canDrawOverlays(this)) {
            lastError = "Draw over other apps is not allowed, so the pause bubble was not started."
            stopSelf()
            return START_NOT_STICKY
        }

        if (!overlayShown) {
            try {
                showBubble()
            } catch (e: RuntimeException) {
                lastError = "Android did not let the pause bubble appear. Check Draw over other apps and try again."
                stopSelf()
                return START_NOT_STICKY
            }
        }

        lastError = null
        broadcastState()
        return START_NOT_STICKY
    }

    override fun onBind(intent: Intent?): android.os.IBinder? = null

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        relayoutForScreenChange()
    }

    /** Keeps the bubble and an open panel on-screen after rotation, resizing or density changes. */
    private fun relayoutForScreenChange() {
        if (!overlayShown) return
        bubbleParams?.let { params ->
            val bounds = currentBounds()
            val insets = currentInsets()
            val position = clampBubble(
                params.x,
                params.y,
                bounds.width(),
                bounds.height(),
                bubbleSizePx,
                dp(BUBBLE_MARGIN_DP),
                insets.top,
                insets.bottom
            )
            params.x = position.x
            params.y = position.y
            bubbleView?.let { safeUpdate(it, params) }
        }
        if (panelMode != PanelMode.HIDDEN && panelRoot?.parent != null) {
            computePanelGeometry()
            panelParams?.let { params ->
                params.width = panelWidthPx
                params.height = currentPanelHeight()
                params.x = panelXOffsetPx
                params.y = panelTopY
                panelRoot?.let { safeUpdate(it, params) }
            }
        }
    }

    override fun onTaskRemoved(rootIntent: Intent?) {
        // No orphaned bubble: swiping Ek Pal Companion out of Recents stops the service.
        stopSelf()
        super.onTaskRemoved(rootIntent)
    }

    override fun onDestroy() {
        mainHandler.removeCallbacksAndMessages(null)
        try {
            getSystemService(DisplayManager::class.java).unregisterDisplayListener(displayListener)
        } catch (e: RuntimeException) {
            // The listener was never registered; nothing to remove.
        }
        hideKeyboard()
        detachPanel()
        panelMode = PanelMode.HIDDEN

        bubbleMain?.setOnTouchListener(null)
        bubbleMain?.setOnClickListener(null)
        if (overlayShown) {
            bubbleView?.let { view ->
                try {
                    windowManager.removeViewImmediate(view)
                } catch (e: RuntimeException) {
                    // Already removed by the system (for example, permission revoked).
                }
            }
        }
        overlayShown = false
        bubbleView = null
        bubbleMain = null
        bubbleParams = null

        webView?.let { view ->
            try {
                view.stopLoading()
                (view.parent as? ViewGroup)?.removeView(view)
                view.destroy()
            } catch (e: RuntimeException) {
                // Best-effort cleanup; the process is losing this WebView anyway.
            }
        }
        webView = null
        webContainer = null
        loadingView = null
        errorView = null
        errorDetail = null
        collapseButton = null
        panelRoot = null
        panelParams = null

        isRunning = false
        broadcastState()
        super.onDestroy()
    }

    // ---------------------------------------------------------------------------------
    // Foreground notification
    // ---------------------------------------------------------------------------------

    private fun ensureNotificationChannel() {
        val manager = getSystemService(NotificationManager::class.java)
        if (manager.getNotificationChannel(CHANNEL_ID) != null) return
        val channel = NotificationChannel(
            CHANNEL_ID,
            getString(R.string.notification_channel_name),
            NotificationManager.IMPORTANCE_LOW
        ).apply {
            description = getString(R.string.notification_channel_description)
            setShowBadge(false)
            lockscreenVisibility = Notification.VISIBILITY_SECRET
            enableVibration(false)
            setSound(null, null)
        }
        manager.createNotificationChannel(channel)
    }

    private fun buildNotification(): Notification {
        val stopIntent = Intent(this, EkPalOverlayService::class.java).setAction(ACTION_STOP)
        val stopPending = PendingIntent.getService(
            this,
            REQUEST_STOP_OVERLAY,
            stopIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val openIntent = Intent(this, MainActivity::class.java).addFlags(
            Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
        )
        val openPending = PendingIntent.getActivity(
            this,
            REQUEST_OPEN_APP,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val builder = Notification.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_pause)
            .setContentTitle(getString(R.string.notification_title))
            .setContentText(getString(R.string.notification_text))
            .setContentIntent(openPending)
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            .setCategory(Notification.CATEGORY_SERVICE)
            .setVisibility(Notification.VISIBILITY_SECRET)
            .setColor(getColor(R.color.paper))
            .addAction(
                Notification.Action.Builder(
                    R.drawable.ic_stop,
                    getString(R.string.stop_action),
                    stopPending
                ).build()
            )
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            builder.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE)
        }
        return builder.build()
    }

    private fun startForegroundCompat() {
        val notification = buildNotification()
        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
            )
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
    }

    private fun broadcastState() {
        try {
            sendBroadcast(Intent(ACTION_STATE_CHANGED).setPackage(packageName))
        } catch (e: RuntimeException) {
            // A state refresh is best-effort; MainActivity also reads state in onResume().
        }
    }

    // ---------------------------------------------------------------------------------
    // Screen geometry
    // ---------------------------------------------------------------------------------

    private fun currentBounds(): Rect {
        return if (Build.VERSION.SDK_INT >= 30) {
            windowManager.currentWindowMetrics.bounds
        } else {
            val point = Point()
            @Suppress("DEPRECATION")
            windowManager.defaultDisplay.getRealSize(point)
            Rect(0, 0, point.x, point.y)
        }
    }

    private fun currentInsets(): EdgeInsets {
        return if (Build.VERSION.SDK_INT >= 30) {
            val insets = windowManager.currentWindowMetrics.windowInsets.getInsetsIgnoringVisibility(
                WindowInsets.Type.systemBars() or WindowInsets.Type.displayCutout()
            )
            EdgeInsets(insets.left, insets.top, insets.right, insets.bottom)
        } else {
            EdgeInsets(0, systemDimen("status_bar_height"), 0, systemDimen("navigation_bar_height"))
        }
    }

    // Framework dimension names (status_bar_height / navigation_bar_height) are only
    // available through getIdentifier() on API 26-29; API 30+ uses WindowInsets instead.
    @SuppressLint("DiscouragedApi")
    private fun systemDimen(name: String): Int {
        val id = resources.getIdentifier(name, "dimen", "android")
        return if (id > 0) resources.getDimensionPixelSize(id) else 0
    }

    private fun safeUpdate(view: View, params: WindowManager.LayoutParams) {
        try {
            windowManager.updateViewLayout(view, params)
        } catch (e: IllegalArgumentException) {
            // The system already detached this view; nothing to update.
        } catch (e: SecurityException) {
            lastError = "Overlay permission changed, so the pause bubble was stopped."
            stopSelf()
        }
    }

    // ---------------------------------------------------------------------------------
    // Floating bubble
    // ---------------------------------------------------------------------------------

    private fun showBubble() {
        val bounds = currentBounds()
        val insets = currentInsets()
        val size = bubbleSizePx
        val paper = getColor(R.color.paper_light)
        val ink = getColor(R.color.ink)

        val root = FrameLayout(this).apply {
            setBackgroundColor(Color.TRANSPARENT)
        }
        val mark = BubbleView(this).apply {
            contentDescription =
                "Ek Pal pause bubble. Tap to open or hide the pause panel. Drag to move it."
            isClickable = true
            isFocusable = true
        }
        root.addView(mark, FrameLayout.LayoutParams(size, size))

        val badgeSize = dp(BUBBLE_BADGE_DP)
        val badge = TextView(this).apply {
            text = "×"
            contentDescription = "Stop the Ek Pal pause bubble"
            setTextColor(paper)
            setTextSize(TypedValue.COMPLEX_UNIT_DIP, 17f)
            typeface = Typeface.create("sans-serif", Typeface.BOLD)
            gravity = Gravity.CENTER
            includeFontPadding = false
            background = roundedBackground(
                ink,
                badgeSize / 2f,
                dp(1.5f).toInt().coerceAtLeast(1),
                getColor(R.color.paper)
            )
            isClickable = true
            isFocusable = true
            setOnClickListener {
                lastError = null
                stopSelf()
            }
        }
        root.addView(
            badge,
            FrameLayout.LayoutParams(badgeSize, badgeSize, Gravity.TOP or Gravity.END)
        )

        mark.setOnClickListener { togglePanel() }
        attachBubbleTouch(mark)

        val params = WindowManager.LayoutParams(
            size,
            size,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or
                WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            title = "Ek Pal pause bubble"
        }

        val usableHeight = bounds.height() - insets.top - insets.bottom - size
        val initialX = bounds.width() - size - dp(8)
        val initialY = insets.top + (usableHeight * 0.56f).roundToInt()
        val position = clampBubble(
            initialX,
            initialY,
            bounds.width(),
            bounds.height(),
            size,
            dp(BUBBLE_MARGIN_DP),
            insets.top,
            insets.bottom
        )
        params.x = position.x
        params.y = position.y

        bubbleView = root
        bubbleMain = mark
        bubbleParams = params
        windowManager.addView(root, params)
        overlayShown = true
    }

    @SuppressLint("ClickableViewAccessibility")
    private fun attachBubbleTouch(mark: BubbleView) {
        val touchSlop = ViewConfiguration.get(this).scaledTouchSlop
        var downRawX = 0f
        var downRawY = 0f
        var startX = 0
        var startY = 0
        var dragging = false

        mark.setOnTouchListener { view, event ->
            val params = bubbleParams ?: return@setOnTouchListener false
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    downRawX = event.rawX
                    downRawY = event.rawY
                    startX = params.x
                    startY = params.y
                    dragging = false
                    view.isPressed = true
                    true
                }

                MotionEvent.ACTION_MOVE -> {
                    val dx = event.rawX - downRawX
                    val dy = event.rawY - downRawY
                    if (!dragging && hypot(dx.toDouble(), dy.toDouble()) > touchSlop) {
                        dragging = true
                        view.isPressed = false
                    }
                    if (dragging) {
                        val bounds = currentBounds()
                        val insets = currentInsets()
                        val position = clampBubble(
                            (startX + dx).roundToInt(),
                            (startY + dy).roundToInt(),
                            bounds.width(),
                            bounds.height(),
                            bubbleSizePx,
                            dp(BUBBLE_MARGIN_DP),
                            insets.top,
                            insets.bottom
                        )
                        params.x = position.x
                        params.y = position.y
                        bubbleView?.let { safeUpdate(it, params) }
                    }
                    true
                }

                MotionEvent.ACTION_UP -> {
                    view.isPressed = false
                    if (!dragging) view.performClick()
                    true
                }

                MotionEvent.ACTION_CANCEL -> {
                    view.isPressed = false
                    true
                }

                else -> false
            }
        }
    }

    // ---------------------------------------------------------------------------------
    // Panel window and WebView
    // ---------------------------------------------------------------------------------

    private fun togglePanel() {
        setPanelMode(panelModeAfterBubbleTap(panelMode))
    }

    private fun hidePanel() {
        setPanelMode(PanelMode.HIDDEN)
    }

    private fun computePanelGeometry() {
        val bounds = currentBounds()
        val insets = currentInsets()
        val sideMargin = dp(PANEL_SIDE_MARGIN_DP)
        val verticalMargin = dp(PANEL_VERTICAL_MARGIN_DP)

        val availableWidth =
            (bounds.width() - insets.left - insets.right - 2 * sideMargin).coerceAtLeast(dp(200))
        panelWidthPx = minOf(availableWidth, dp(PANEL_MAX_WIDTH_DP))

        val availableHeight =
            (bounds.height() - insets.top - insets.bottom - 2 * verticalMargin)
                .coerceAtLeast(dp(120))
        val maxFull = maxOf(availableHeight - dp(4), minOf(availableHeight, dp(160)))
        val preferred = (availableHeight * 0.72f).roundToInt()
        val minFull = minOf(dp(320), maxFull)
        panelFullHeightPx = preferred.coerceIn(minFull, maxFull)
        panelCollapsedHeightPx = minOf(headerHeightPx, maxFull)
        panelXOffsetPx = (insets.left - insets.right) / 2

        val usableTop = insets.top + verticalMargin
        panelTopY = usableTop + ((availableHeight - panelFullHeightPx) / 2).coerceAtLeast(0)
    }

    private fun currentPanelHeight(): Int =
        if (panelMode == PanelMode.HEADER) panelCollapsedHeightPx else panelFullHeightPx

    private fun setPanelMode(newMode: PanelMode) {
        if (newMode == panelMode) return
        panelMode = newMode

        if (newMode == PanelMode.HIDDEN) {
            hideKeyboard()
            webView?.clearFocus()
            detachPanel()
            return
        }

        val root = ensurePanel()
        computePanelGeometry()
        if (newMode == PanelMode.FULL) {
            ensureWebView()
        }
        webContainer?.visibility = if (newMode == PanelMode.FULL) View.VISIBLE else View.GONE
        updateCollapseButton()

        val existingParams = panelParams
        if (root.parent == null) {
            attachPanel(root)
            if (panelMode == PanelMode.HIDDEN) return
        } else if (existingParams != null) {
            existingParams.width = panelWidthPx
            existingParams.height = currentPanelHeight()
            existingParams.x = panelXOffsetPx
            existingParams.y = panelTopY
            safeUpdate(root, existingParams)
        }

        if (panelMode == PanelMode.FULL && webViewLoadedOnce.not()) {
            loadPwa()
        }
    }

    private fun attachPanel(root: PanelRootLayout) {
        val params = WindowManager.LayoutParams(
            panelWidthPx,
            currentPanelHeight(),
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            // Focusable so the WebView can receive keyboard input. NOT_TOUCH_MODAL lets
            // taps outside the compact panel continue to reach the app underneath.
            WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or
                WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.CENTER_HORIZONTAL
            x = panelXOffsetPx
            y = panelTopY
            softInputMode = WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE or
                WindowManager.LayoutParams.SOFT_INPUT_STATE_UNSPECIFIED
            title = "Ek Pal pause panel"
        }
        try {
            windowManager.addView(root, params)
            panelParams = params
        } catch (e: SecurityException) {
            panelMode = PanelMode.HIDDEN
            lastError = "Android did not let the pause panel appear. Check Draw over other apps and try again."
            stopSelf()
        } catch (e: RuntimeException) {
            panelMode = PanelMode.HIDDEN
            lastError = "The pause panel could not be shown. Tap the bubble to try again."
            broadcastState()
        }
    }

    private fun detachPanel() {
        val root = panelRoot ?: return
        if (root.parent != null) {
            try {
                windowManager.removeViewImmediate(root)
            } catch (e: RuntimeException) {
                // Already detached; nothing else to clean up here.
            }
        }
        panelParams = null
    }

    private fun updateCollapseButton() {
        val button = collapseButton ?: return
        if (panelMode == PanelMode.HEADER) {
            button.text = "+"
            button.contentDescription = "Expand the Ek Pal pause panel"
        } else {
            button.text = "–"
            button.contentDescription = "Collapse the Ek Pal pause panel to its header"
        }
    }

    private fun hideKeyboard() {
        val token = panelRoot?.windowToken ?: return
        try {
            val imm = getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager
            imm.hideSoftInputFromWindow(token, 0)
        } catch (e: RuntimeException) {
            // No keyboard is attached; nothing to hide.
        }
    }

    private fun ensurePanel(): PanelRootLayout {
        panelRoot?.let { return it }
        val paperLight = getColor(R.color.paper_light)
        val ink = getColor(R.color.ink)

        val root = PanelRootLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = roundedBackground(
                paperLight,
                dp(20f),
                dp(2),
                ink
            )
            clipToOutline = true
            isClickable = true
            onBackPressed = { hidePanel() }
        }

        root.addView(
            buildHeader(),
            LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, headerHeightPx)
        )

        val container = FrameLayout(this).apply {
            setBackgroundColor(paperLight)
        }
        root.addView(
            container,
            LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f)
        )
        webContainer = container

        val loading = buildLoadingView()
        container.addView(
            loading,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )
        loadingView = loading

        val error = buildErrorView()
        container.addView(
            error.first,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )
        errorView = error.first
        errorDetail = error.second
        error.first.visibility = View.GONE

        panelRoot = root
        return root
    }

    private fun buildHeader(): LinearLayout {
        val ink = getColor(R.color.ink)
        val paper = getColor(R.color.paper)
        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            background = roundedBackground(ink, dp(20f), topOnly = true)
            setPadding(dp(12), 0, dp(8), 0)
            isClickable = true
        }

        val mark = BubbleView(this)
        header.addView(
            mark,
            LinearLayout.LayoutParams(dp(28), dp(28)).apply { marginEnd = dp(8) }
        )

        val titleColumn = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_VERTICAL
        }
        titleColumn.addView(
            TextView(this).apply {
                text = "Ek Pal"
                setTextColor(paper)
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f)
                typeface = Typeface.create("serif", Typeface.BOLD)
                includeFontPadding = false
                maxLines = 1
                ellipsize = TextUtils.TruncateAt.END
            },
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        )
        // Keep the 72dp header usable at very large font scales by dropping the subtitle.
        if (resources.configuration.fontScale <= 1.35f) {
            titleColumn.addView(
                TextView(this).apply {
                    text = "Pause before you pay"
                    setTextColor(0xFFD7D3EA.toInt())
                    setTextSize(TypedValue.COMPLEX_UNIT_SP, 11f)
                    typeface = Typeface.create("sans-serif", Typeface.NORMAL)
                    includeFontPadding = false
                    maxLines = 1
                    ellipsize = TextUtils.TruncateAt.END
                    setPadding(0, dp(3), 0, 0)
                },
                LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                )
            )
        }
        header.addView(
            titleColumn,
            LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        )

        val collapse = makeHeaderIconButton("–", "Collapse the Ek Pal pause panel to its header")
        collapse.setOnClickListener {
            setPanelMode(panelModeAfterHeaderToggle(panelMode))
        }
        header.addView(
            collapse,
            LinearLayout.LayoutParams(dp(48), dp(48)).apply { marginStart = dp(2) }
        )
        collapseButton = collapse

        val close = makeHeaderIconButton("×", "Close the pause panel. The bubble stays on screen.")
        close.setOnClickListener { hidePanel() }
        header.addView(close, LinearLayout.LayoutParams(dp(48), dp(48)))

        val stop = TextView(this).apply {
            text = "Stop"
            contentDescription = "Stop the pause bubble and remove it"
            setTextColor(ink)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13f)
            typeface = Typeface.create("sans-serif", Typeface.BOLD)
            gravity = Gravity.CENTER
            includeFontPadding = false
            background = rippleBackground(
                roundedBackground(getColor(R.color.marigold), dp(24f)),
                0x331B1B45
            )
            isClickable = true
            isFocusable = true
            minimumWidth = dp(58)
            setPadding(dp(12), 0, dp(12), 0)
            setOnClickListener {
                lastError = null
                stopSelf()
            }
        }
        header.addView(
            stop,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                dp(48)
            ).apply { marginStart = dp(2) }
        )
        return header
    }

    private fun makeHeaderIconButton(symbol: String, description: String): TextView =
        TextView(this).apply {
            text = symbol
            contentDescription = description
            setTextColor(getColor(R.color.paper))
            // Glyphs use dp rather than sp so the 48dp icon targets stay tappable at any font scale.
            setTextSize(TypedValue.COMPLEX_UNIT_DIP, 24f)
            typeface = Typeface.create("sans-serif", Typeface.BOLD)
            gravity = Gravity.CENTER
            includeFontPadding = false
            background = rippleBackground(roundedBackground(Color.TRANSPARENT, dp(14f)), 0x33FFFFFF)
            isClickable = true
            isFocusable = true
        }

    private fun buildLoadingView(): View {
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(getColor(R.color.paper_light))
            setPadding(dp(24), dp(24), dp(24), dp(24))
            isClickable = true
        }
        val spinner = ProgressBar(this).apply {
            isIndeterminate = true
            indeterminateTintList = ColorStateList.valueOf(getColor(R.color.leaf))
        }
        box.addView(spinner, LinearLayout.LayoutParams(dp(34), dp(34)))
        box.addView(
            TextView(this).apply {
                text = "Opening Ek Pal…"
                setTextColor(getColor(R.color.ink_soft))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
                typeface = Typeface.create("sans-serif", Typeface.NORMAL)
                gravity = Gravity.CENTER
                includeFontPadding = false
                setPadding(0, dp(12), 0, 0)
            },
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        )
        return box
    }

    private fun buildErrorView(): Pair<View, TextView> {
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(getColor(R.color.paper_light))
            setPadding(dp(24), dp(20), dp(24), dp(20))
            isClickable = true
        }
        box.addView(
            TextView(this).apply {
                text = "Ek Pal couldn't load"
                setTextColor(getColor(R.color.ink))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 19f)
                typeface = Typeface.create("serif", Typeface.BOLD)
                gravity = Gravity.CENTER
                includeFontPadding = false
            },
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        )
        val detail = TextView(this).apply {
            text = "Check your internet connection and try again. The pause page needs the web to load."
            setTextColor(getColor(R.color.ink_soft))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f)
            typeface = Typeface.create("sans-serif", Typeface.NORMAL)
            gravity = Gravity.CENTER
            includeFontPadding = false
            setLineSpacing(0f, 1.2f)
            setPadding(0, dp(8), 0, dp(14))
        }
        box.addView(
            detail,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        )
        val retry = Button(this).apply {
            text = "Try again"
            isAllCaps = false
            setTextColor(getColor(R.color.ink))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
            typeface = Typeface.create("sans-serif", Typeface.BOLD)
            gravity = Gravity.CENTER
            includeFontPadding = false
            stateListAnimator = null
            minimumHeight = dp(46)
            setPadding(dp(20), dp(10), dp(20), dp(10))
            background = rippleBackground(
                roundedBackground(
                    getColor(R.color.marigold),
                    dp(14f),
                    dp(2),
                    getColor(R.color.ink)
                ),
                0x221B1B45
            )
            setOnClickListener { loadPwa() }
        }
        box.addView(
            retry,
            LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
            )
        )
        return Pair(box, detail)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun ensureWebView() {
        if (webView != null) return
        val container = webContainer ?: return
        val view = WebView(this)
        view.setBackgroundColor(getColor(R.color.paper_light))

        val settings = view.settings
        settings.javaScriptEnabled = true // The existing Next.js PWA needs JavaScript.
        settings.domStorageEnabled = true // The PWA keeps its local ledger in localStorage.
        settings.databaseEnabled = false
        settings.allowFileAccess = false
        settings.allowContentAccess = false
        settings.javaScriptCanOpenWindowsAutomatically = false
        settings.setSupportMultipleWindows(false)
        settings.setGeolocationEnabled(false)
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        settings.safeBrowsingEnabled = true
        settings.mediaPlaybackRequiresUserGesture = true
        settings.loadsImagesAutomatically = true
        settings.cacheMode = WebSettings.LOAD_DEFAULT

        view.isFocusable = true
        view.isFocusableInTouchMode = true

        view.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                val url = request.url.toString()
                if (isEkPalUrl(url)) return false
                openExternally(request.url)
                return true
            }

            override fun onPageStarted(view: WebView, url: String, favicon: Bitmap?) {
                if (isEkPalUrl(url)) showLoading()
            }

            override fun onPageFinished(view: WebView, url: String) {
                if (isEkPalUrl(url)) hideLoading()
            }

            override fun onReceivedError(
                view: WebView,
                request: WebResourceRequest,
                error: WebResourceError
            ) {
                if (request.isForMainFrame) {
                    showError(
                        "Check your internet connection and try again. The pause page needs the web to load."
                    )
                }
            }

            override fun onReceivedHttpError(
                view: WebView,
                request: WebResourceRequest,
                errorResponse: WebResourceResponse
            ) {
                if (request.isForMainFrame && errorResponse.statusCode >= 400) {
                    showError(
                        "Ek Pal returned an error (HTTP ${errorResponse.statusCode}). Check your connection and try again."
                    )
                }
            }
        }

        view.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest) {
                // Phase 1 is text-first: the companion never declares RECORD_AUDIO, so
                // microphone and any other page permission requests are explicitly denied.
                request.deny()
            }

            override fun onGeolocationPermissionsShowPrompt(
                origin: String,
                callback: GeolocationPermissions.Callback
            ) {
                callback.invoke(origin, false, false)
            }
        }

        // No addJavascriptInterface / JS bridge: web content cannot call native code.
        container.addView(
            view,
            0,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )
        loadingView?.bringToFront()
        errorView?.bringToFront()
        webView = view
        webViewLoadedOnce = false
    }

    private fun loadPwa() {
        val view = webView ?: return
        webViewLoadedOnce = true
        showLoading()
        view.loadUrl(EK_PAL_URL)
    }

    private fun showLoading() {
        loadingView?.visibility = View.VISIBLE
        errorView?.visibility = View.GONE
    }

    private fun hideLoading() {
        loadingView?.visibility = View.GONE
    }

    private fun showError(message: String) {
        loadingView?.visibility = View.GONE
        errorDetail?.text = message
        errorView?.visibility = View.VISIBLE
    }

    private fun openExternally(uri: Uri) {
        if (!isAllowedExternalScheme(uri.scheme)) return
        val intent = Intent(Intent.ACTION_VIEW, uri).apply {
            addCategory(Intent.CATEGORY_BROWSABLE)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        try {
            startActivity(intent)
        } catch (e: RuntimeException) {
            // No browser or handler is installed; drop the user's tap safely.
        }
    }
}
