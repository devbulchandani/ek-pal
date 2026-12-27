package app.ekpal.companion

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class OverlayPolicyTest {

    @Test
    fun acceptsOnlyHttpsEkPalOriginInTheOverlayWebView() {
        assertTrue(isEkPalUrl("https://ek-pal.vercel.app"))
        assertTrue(isEkPalUrl("https://ek-pal.vercel.app/"))
        assertTrue(isEkPalUrl("https://ek-pal.vercel.app/insights?week=1#saved"))
        assertTrue(isEkPalUrl("HTTPS://EK-PAL.VERCEL.APP/rules"))
        assertTrue(isEkPalUrl("https://ek-pal.vercel.app:443/lab"))
    }

    @Test
    fun rejectsOtherOriginsSchemesAndLookalikeHosts() {
        val rejected = listOf(
            null,
            "",
            "   ",
            "http://ek-pal.vercel.app/",
            "ftp://ek-pal.vercel.app/",
            "https://ek-pal.vercel.app.evil.example/",
            "https://evil.example/?next=https://ek-pal.vercel.app",
            "https://ek-pal.vercel.app@evil.example/",
            "https://user@ek-pal.vercel.app/",
            "https://ek-pal.vercel.app:8443/",
            "https://www.ek-pal.vercel.app/",
            "javascript:alert(1)",
            "file:///android_asset/index.html",
            "intent://scan/#Intent;scheme=zxing;end"
        )
        rejected.forEach { url ->
            assertFalse("should reject: $url", isEkPalUrl(url))
        }
    }

    @Test
    fun externalHandoffIsLimitedToBrowserMailAndPhoneSchemes() {
        listOf("http", "https", "mailto", "tel", "HTTPS", "MailTo").forEach { scheme ->
            assertTrue("should allow: $scheme", isAllowedExternalScheme(scheme))
        }
        listOf(null, "", "intent", "javascript", "file", "content", "data", "sms").forEach { scheme ->
            assertFalse("should block: $scheme", isAllowedExternalScheme(scheme))
        }
    }

    @Test
    fun bubbleIsClampedInsideUsableScreenArea() {
        assertEquals(
            BubblePosition(10, 90),
            clampBubble(
                x = -50,
                y = 0,
                screenWidth = 1080,
                screenHeight = 2400,
                bubbleSize = 64,
                margin = 10,
                topInset = 80,
                bottomInset = 100
            )
        )
        assertEquals(
            BubblePosition(1006, 2226),
            clampBubble(
                x = 5000,
                y = 5000,
                screenWidth = 1080,
                screenHeight = 2400,
                bubbleSize = 64,
                margin = 10,
                topInset = 80,
                bottomInset = 100
            )
        )
        assertEquals(
            BubblePosition(300, 900),
            clampBubble(
                x = 300,
                y = 900,
                screenWidth = 1080,
                screenHeight = 2400,
                bubbleSize = 64,
                margin = 10,
                topInset = 80,
                bottomInset = 100
            )
        )
    }

    @Test
    fun bubbleAfterRotationIsPulledBackOnScreen() {
        val position = clampBubble(
            x = 900,
            y = 2000,
            screenWidth = 800,
            screenHeight = 1200,
            bubbleSize = 64,
            margin = 6,
            topInset = 24,
            bottomInset = 24
        )
        assertEquals(BubblePosition(730, 1106), position)
    }

    @Test
    fun bubbleClampDoesNotCrashOnScreensSmallerThanTheBubble() {
        assertEquals(
            BubblePosition(4, 4),
            clampBubble(
                x = 100,
                y = 100,
                screenWidth = 40,
                screenHeight = 40,
                bubbleSize = 64,
                margin = 4,
                topInset = 0,
                bottomInset = 0
            )
        )
        assertEquals(
            BubblePosition(4, 24),
            clampBubble(
                x = -1,
                y = -1,
                screenWidth = 40,
                screenHeight = 40,
                bubbleSize = 64,
                margin = 4,
                topInset = 20,
                bottomInset = 20
            )
        )
    }

    @Test
    fun bubbleTapOpensFullPanelAndAnyVisiblePanelTucksAway() {
        assertEquals(PanelMode.FULL, panelModeAfterBubbleTap(PanelMode.HIDDEN))
        assertEquals(PanelMode.HIDDEN, panelModeAfterBubbleTap(PanelMode.FULL))
        assertEquals(PanelMode.HIDDEN, panelModeAfterBubbleTap(PanelMode.HEADER))
    }

    @Test
    fun headerControlCollapsesAndExpandsOnlyWhenPanelIsVisible() {
        assertEquals(PanelMode.HEADER, panelModeAfterHeaderToggle(PanelMode.FULL))
        assertEquals(PanelMode.FULL, panelModeAfterHeaderToggle(PanelMode.HEADER))
        assertEquals(PanelMode.HIDDEN, panelModeAfterHeaderToggle(PanelMode.HIDDEN))
    }
}
