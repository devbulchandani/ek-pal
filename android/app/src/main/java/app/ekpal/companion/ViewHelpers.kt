package app.ekpal.companion

import android.content.Context
import android.content.res.ColorStateList
import android.graphics.drawable.Drawable
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable

internal fun Context.dp(value: Int): Int =
    (value * resources.displayMetrics.density + 0.5f).toInt()

internal fun Context.dp(value: Float): Float = value * resources.displayMetrics.density

internal fun roundedBackground(
    fill: Int,
    radiusPx: Float,
    strokeWidthPx: Int = 0,
    strokeColor: Int = 0,
    topOnly: Boolean = false
): GradientDrawable = GradientDrawable().apply {
    shape = GradientDrawable.RECTANGLE
    setColor(fill)
    if (topOnly) {
        cornerRadii = floatArrayOf(radiusPx, radiusPx, radiusPx, radiusPx, 0f, 0f, 0f, 0f)
    } else {
        cornerRadius = radiusPx
    }
    if (strokeWidthPx > 0) setStroke(strokeWidthPx, strokeColor)
}

internal fun rippleBackground(content: Drawable, rippleColor: Int): RippleDrawable =
    RippleDrawable(ColorStateList.valueOf(rippleColor), content, null)
