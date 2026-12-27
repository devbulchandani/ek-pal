package app.ekpal.companion

import java.net.URI

/** The only origin the overlay WebView is allowed to render itself. */
internal const val EK_PAL_URL = "https://ek-pal.vercel.app/"
internal const val EK_PAL_HOST = "ek-pal.vercel.app"

private val EXTERNAL_SCHEMES = setOf("http", "https", "mailto", "tel")

internal data class BubblePosition(val x: Int, val y: Int)

internal enum class PanelMode { HIDDEN, FULL, HEADER }

/**
 * True only for https URLs on the exact Ek Pal host (default or explicit https port).
 * Everything else is handed to the system browser or dropped; the WebView itself is
 * never navigated to another origin.
 */
internal fun isEkPalUrl(url: String?): Boolean {
    if (url.isNullOrBlank()) return false
    return try {
        val uri = URI(url.trim())
        uri.scheme.equals("https", ignoreCase = true) &&
            uri.host.equals(EK_PAL_HOST, ignoreCase = true) &&
            uri.userInfo == null &&
            (uri.port == -1 || uri.port == 443)
    } catch (e: Exception) {
        false
    }
}

/** Schemes the companion is willing to pass to an external app on a user tap. */
internal fun isAllowedExternalScheme(scheme: String?): Boolean {
    if (scheme.isNullOrBlank()) return false
    return scheme.lowercase() in EXTERNAL_SCHEMES
}

/**
 * Keeps the whole bubble inside the usable screen area, including when the user drags
 * past an edge or the device rotates. Works safely on screens smaller than the bubble.
 */
internal fun clampBubble(
    x: Int,
    y: Int,
    screenWidth: Int,
    screenHeight: Int,
    bubbleSize: Int,
    margin: Int,
    topInset: Int,
    bottomInset: Int
): BubblePosition {
    val minX = margin
    val maxX = (screenWidth - bubbleSize - margin).coerceAtLeast(minX)
    val minY = topInset + margin
    val maxY = (screenHeight - bottomInset - bubbleSize - margin).coerceAtLeast(minY)
    return BubblePosition(x.coerceIn(minX, maxX), y.coerceIn(minY, maxY))
}

/** Tapping the bubble opens the full panel; tapping it again tucks the panel away. */
internal fun panelModeAfterBubbleTap(current: PanelMode): PanelMode =
    if (current == PanelMode.HIDDEN) PanelMode.FULL else PanelMode.HIDDEN

/** The header chevron swaps between the full panel and the slim header-only strip. */
internal fun panelModeAfterHeaderToggle(current: PanelMode): PanelMode = when (current) {
    PanelMode.FULL -> PanelMode.HEADER
    PanelMode.HEADER -> PanelMode.FULL
    PanelMode.HIDDEN -> PanelMode.HIDDEN
}
