package app.ekpal.companion

import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.view.View

/**
 * The Ek Pal pause mark: a warm marigold disc with an ink outline and two ink pause bars.
 * Used for the floating bubble and the small brand mark in the panel header.
 */
internal class BubbleView(context: Context) : View(context) {
    private val density = resources.displayMetrics.density
    private val marigold = context.getColor(R.color.marigold)
    private val ink = context.getColor(R.color.ink)

    private val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = marigold
        style = Paint.Style.FILL
    }
    private val strokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = ink
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
    }
    private val barPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = ink
        style = Paint.Style.FILL
    }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        val unit = minOf(width.toFloat(), height.toFloat())
        if (unit <= 0f) return
        val cx = width / 2f
        val cy = height / 2f
        strokePaint.strokeWidth = (unit * 0.04f).coerceAtLeast(1.5f * density)
        val radius = unit / 2f - strokePaint.strokeWidth / 2f
        canvas.drawCircle(cx, cy, radius, fillPaint)
        canvas.drawCircle(cx, cy, radius, strokePaint)

        val barWidth = unit * 0.115f
        val barHeight = unit * 0.36f
        val gap = unit * 0.085f
        val barRadius = barWidth / 2f
        val top = cy - barHeight / 2f
        val left = cx - gap / 2f - barWidth
        val right = cx + gap / 2f
        canvas.drawRoundRect(left, top, left + barWidth, top + barHeight, barRadius, barRadius, barPaint)
        canvas.drawRoundRect(right, top, right + barWidth, top + barHeight, barRadius, barRadius, barPaint)
    }
}
