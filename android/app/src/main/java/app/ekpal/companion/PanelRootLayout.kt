package app.ekpal.companion

import android.content.Context
import android.view.KeyEvent
import android.widget.LinearLayout

/**
 * Root view of the overlay panel window. A focused overlay window can receive hardware
 * key events; Back tucks the panel away instead of leaking to the app underneath.
 * (Gesture back is handled by the system's back dispatcher, so the panel also has an
 * always-visible Close button.)
 */
internal class PanelRootLayout(context: Context) : LinearLayout(context) {
    var onBackPressed: (() -> Unit)? = null

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        if (event.keyCode == KeyEvent.KEYCODE_BACK) {
            if (event.action == KeyEvent.ACTION_UP) {
                onBackPressed?.invoke()
            }
            return true
        }
        return super.dispatchKeyEvent(event)
    }
}
