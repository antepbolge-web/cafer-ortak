package tr.cafer.ortak

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Rect
import android.graphics.Typeface
import android.widget.RemoteViews

/**
 * 26.12.2026: kilit ekranındaki canlı simgelerin (Cafer Başlatıcı › Kilit › CanliSimgeler.java) 1x1 widget hali.
 * Ortak çizim parçaları burada; her uygulama yalnız kendi içeriğini çizer. Ölçüler 200 birimlik kareye göre,
 * kilit ekranıyla aynı: birinde ölçü değişirse öbüründe de değişsin.
 */
object CanliSimge {
    const val SIYAH = 0xFF1C1C1E.toInt()
    const val SOLUK = 0xFF5F5F66.toInt()
    private const val BOY_DP = 71f   // telefondaki uygulama simgelerinin boyu

    /** Beyaz daire + içerik. */
    fun ciz(c: Context, icerik: (Canvas, Paint) -> Unit): Bitmap {
        val n = Math.round(BOY_DP * c.resources.displayMetrics.density)
        val bm = Bitmap.createBitmap(n, n, Bitmap.Config.ARGB_8888)
        val k = Canvas(bm)
        k.scale(n / 200f, n / 200f)
        val p = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
        p.color = 0xFFFBFCFE.toInt()
        k.drawCircle(100f, 100f, 100f, p)
        icerik(k, p)
        return bm
    }

    fun cizgi(p: Paint, renk: Int, kalin: Float) {
        p.style = Paint.Style.STROKE
        p.strokeWidth = kalin
        p.strokeCap = Paint.Cap.ROUND
        p.strokeJoin = Paint.Join.ROUND
        p.color = renk
    }

    fun halka(k: Canvas, p: Paint, oran: Float, renk: Int) {
        val r = RectF(9f, 9f, 191f, 191f)
        cizgi(p, 0xFFDFE5EA.toInt(), 9f)
        k.drawOval(r, p)
        p.color = renk
        val o = oran.coerceIn(0f, 1f)
        if (o > 0.004f) k.drawArc(r, -90f, 360 * o, false, p)
    }

    /** Yazı çizgi yoluyla: "yüksek kontrastlı metin" açıkken drawText rengi soldurup siyah çerçeve ekliyor. */
    fun yaz(k: Canvas, p: Paint, s: String, y: Float, boy: Float, enCok: Float, renk: Int) {
        p.style = Paint.Style.FILL
        p.color = renk
        p.typeface = Typeface.create(Typeface.DEFAULT, 600, false)
        p.textAlign = Paint.Align.CENTER
        p.textSize = boy
        val g = p.measureText(s)
        if (g > enCok) p.textSize = boy * enCok / g
        val r = Rect()
        p.getTextBounds("0", 0, 1, r)   // rakam yüksekliğine göre ortala: harf değişince satır oynamaz
        val yol = Path()
        p.getTextPath(s, 0, s.length, 100f, y - r.exactCenterY(), yol)
        k.drawPath(yol, p)
    }

    fun idler(c: Context, sinif: Class<*>): IntArray =
        AppWidgetManager.getInstance(c)?.getAppWidgetIds(ComponentName(c, sinif)) ?: IntArray(0)

    /** Ana ekrandaki bütün bu tür simgeleri günceller. Düzende kok ve simge kimlikleri verilir. */
    fun goster(c: Context, idler: IntArray, duzen: Int, kok: Int, simge: Int, bm: Bitmap, okunus: String, tik: PendingIntent?) {
        if (idler.isEmpty()) return
        val v = RemoteViews(c.packageName, duzen)
        v.setImageViewBitmap(simge, bm)
        v.setContentDescription(simge, okunus)
        if (tik != null) v.setOnClickPendingIntent(kok, tik)
        AppWidgetManager.getInstance(c).updateAppWidget(idler, v)
    }
}
