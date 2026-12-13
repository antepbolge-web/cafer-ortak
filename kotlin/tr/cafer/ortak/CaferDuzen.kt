package tr.cafer.ortak

import android.content.Context
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.view.Gravity
import android.view.HapticFeedbackConstants
import android.view.MotionEvent
import android.view.View
import android.view.ViewConfiguration
import android.view.ViewGroup
import android.view.ViewTreeObserver
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import kotlin.math.hypot

/**
 * Sürükle ve gizle (13.12.2026): web'deki cafer-duzen.js'in Kotlin eşi. İlk kullanım Alarmlar 2.7.0.
 *
 * Düzenle kipi açıkken (CaferDuzen.kip) Kutu içindeki öğe basılı tutulunca kalkar, parmağı izler,
 * aynı bölümdeki kardeşleri yumuşakça kayar; bırakınca yeni sıra kaydedilir. Kutu'ya ✕ konursa gizler.
 * Kip kapalıyken Kutu hiçbir dokunmaya karışmaz.
 *
 * Kayıt prefs "cafer_duzen": "sira_<grup>" (anahtarlar | ile), "gizli" (gizlenen kimlikler | ile).
 * Gizlenen silinmez; uygulama gizlenenleri bir yerde listeler ve dokununca geri açar.
 *
 * Bağlamak:
 *   1. Öğeleri listelemeden önce: CaferDuzen.sirala(c, "grup", liste) { anahtar }  (yeni öğe sona gelir)
 *   2. Her öğeyi Kutu'ya sar: Kutu(c, anahtar, bolum) { kap -> CaferDuzen.siraYaz(c, "grup", CaferDuzen.anahtarlar(kap)) }
 *   3. Gizlenebilen öğede kutu.carpi(CaferDuzen.kip) { ...gizle... }; görünürlüğü CaferDuzen.gizli(c, kimlik)'e göre ver.
 */
object CaferDuzen {
    /** Düzenle kipi açık mı (uygulama geneli; kaydedilmez, uygulama açılınca kapalıdır). */
    var kip = false

    private fun sp(c: Context) = c.getSharedPreferences("cafer_duzen", Context.MODE_PRIVATE)
    private fun parca(s: String?) = s.orEmpty().split('|').filter { it.isNotEmpty() }

    fun sira(c: Context, grup: String): List<String> = parca(sp(c).getString("sira_$grup", null))
    fun siraYaz(c: Context, grup: String, l: List<String>) { sp(c).edit().putString("sira_$grup", l.joinToString("|")).apply() }
    /** Kendi sırasını siler: öğeler uygulamanın varsayılan sırasına döner. */
    fun sifirla(c: Context, grup: String) { sp(c).edit().remove("sira_$grup").apply() }
    fun duzenli(c: Context, grup: String) = sp(c).contains("sira_$grup")

    /** Kayıtlı sıraya göre dizer; kayıtta olmayan (yeni) öğeler kendi sıralarıyla sona gelir. */
    fun <T> sirala(c: Context, grup: String, ogeler: List<T>, anahtar: (T) -> String): List<T> {
        val konum = sira(c, grup).withIndex().associate { it.value to it.index }
        if (konum.isEmpty()) return ogeler
        return ogeler.sortedBy { konum[anahtar(it)] ?: Int.MAX_VALUE }   // sortedBy kararlıdır
    }

    fun gizliler(c: Context): Set<String> = parca(sp(c).getString("gizli", null)).toSet()
    fun gizli(c: Context, kimlik: String) = kimlik in gizliler(c)
    fun gizle(c: Context, kimlik: String, gizlensin: Boolean) {
        val s = gizliler(c).toMutableSet()
        if (gizlensin) s += kimlik else s -= kimlik
        sp(c).edit().putString("gizli", s.joinToString("|")).apply()
    }

    /** Kaptaki Kutu'ların anahtarları, ekrandaki sırayla. */
    fun anahtarlar(kap: ViewGroup): List<String> =
        (0 until kap.childCount).mapNotNull { (kap.getChildAt(it) as? Kutu)?.anahtar }

    /**
     * Sürüklenebilir kutu. İçine tek öğe konur (MATCH_PARENT); kutunun yerleşim ölçüleri öğenin eskisidir.
     * bolum: yalnız aynı bölümdeki kardeşlerle yer değiştirir. tasinir = false: yalnız ✕ ile gizlenir.
     * tik: kip açıkken kısa dokunuş (sekme gibi geçişler için). birakti: sıra değişince kap ile çağrılır.
     */
    class Kutu(
        c: Context, val anahtar: String, val bolum: String = "", val yatay: Boolean = false,
        val tasinir: Boolean = true, val tik: (() -> Unit)? = null, val birakti: ((ViewGroup) -> Unit)? = null
    ) : FrameLayout(c) {
        private val yogunluk = c.resources.displayMetrics.density
        private val kayma = ViewConfiguration.get(c).scaledTouchSlop
        private var carpiView: View? = null
        private var carpiyaDokundu = false
        private var basX = 0f
        private var basY = 0f
        private var kipte = false      // bu dokunuş kip açıkken başladı
        private var kalkti = false
        private var oynadi = false
        private var hedef = -1
        private val kaldir = Runnable {
            if (!tasinir) return@Runnable
            kalkti = true
            parent?.requestDisallowInterceptTouchEvent(true)
            performHapticFeedback(HapticFeedbackConstants.LONG_PRESS)
            translationZ = 12 * yogunluk
            animate().scaleX(1.04f).scaleY(1.04f).setDuration(120).start()
        }

        /** Sağ üst köşeye kırmızı ✕; goster false ise kaldırır. */
        fun carpi(goster: Boolean, gizle: () -> Unit) {
            carpiView?.let { removeView(it) }
            carpiView = null
            if (!goster) return
            val boy = (24 * yogunluk).toInt()
            carpiView = TextView(context).apply {
                text = "✕"
                textSize = 12f
                gravity = Gravity.CENTER
                setTextColor(Color.WHITE)
                background = GradientDrawable().apply { shape = GradientDrawable.OVAL; setColor(0xFFFF3B30.toInt()) }
                elevation = 4 * yogunluk
                contentDescription = "Gizle"
                setOnClickListener { gizle() }
            }
            addView(carpiView, LayoutParams(boy, boy, Gravity.TOP or Gravity.END))
            clipChildren = false
            (parent as? ViewGroup)?.clipChildren = false
        }

        private fun carpiAltinda(e: MotionEvent): Boolean {
            val v = carpiView ?: return false
            return e.x >= v.left && e.x <= v.right && e.y >= v.top && e.y <= v.bottom
        }

        override fun onInterceptTouchEvent(e: MotionEvent): Boolean {
            if (e.actionMasked == MotionEvent.ACTION_DOWN) carpiyaDokundu = kip && carpiAltinda(e)
            return kip && !carpiyaDokundu
        }

        override fun onTouchEvent(e: MotionEvent): Boolean {
            if (!kip && !kipte) return super.onTouchEvent(e)
            when (e.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    kipte = true; kalkti = false; oynadi = false; hedef = -1
                    basX = e.rawX; basY = e.rawY
                    postDelayed(kaldir, ViewConfiguration.getLongPressTimeout().toLong())
                }
                MotionEvent.ACTION_MOVE -> {
                    if (!kalkti) {
                        if (hypot(e.rawX - basX, e.rawY - basY) > kayma) { oynadi = true; removeCallbacks(kaldir) }
                    } else tasi(if (yatay) e.rawX - basX else e.rawY - basY)
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    removeCallbacks(kaldir)
                    if (kalkti) birak()
                    else if (e.actionMasked == MotionEvent.ACTION_UP && !oynadi) tik?.invoke()
                    kipte = false
                }
            }
            return true
        }

        private fun kardesler(): List<Kutu> {
            val kap = parent as? ViewGroup ?: return emptyList()
            return (0 until kap.childCount).mapNotNull { kap.getChildAt(it) as? Kutu }
                .filter { it.bolum == bolum && it.visibility == View.VISIBLE }
        }

        private fun bas(v: View) = (if (yatay) v.left else v.top).toFloat()
        private fun boyut(v: View) = (if (yatay) v.width else v.height).toFloat()
        private fun pay(v: View): Float {
            val lp = v.layoutParams as? ViewGroup.MarginLayoutParams ?: return 0f
            return (if (yatay) lp.leftMargin + lp.rightMargin else lp.topMargin + lp.bottomMargin).toFloat()
        }

        private fun tasi(d: Float) {
            if (yatay) translationX = d else translationY = d
            val l = kardesler()
            val ben = l.indexOf(this)
            if (ben < 0) return
            val adim = boyut(this) + pay(this)
            val merkez = bas(this) + boyut(this) / 2 + d
            hedef = ben
            l.forEachIndexed { i, k ->
                if (k === this) return@forEachIndexed
                val km = bas(k) + boyut(k) / 2
                val kay = when {
                    i > ben && km < merkez -> { hedef = maxOf(hedef, i); -adim }
                    i < ben && km > merkez -> { hedef = minOf(hedef, i); adim }
                    else -> 0f
                }
                val simdi = if (yatay) k.translationX else k.translationY
                if (simdi != kay) k.animate().apply { if (yatay) translationX(kay) else translationY(kay) }.setDuration(150).start()
            }
        }

        private fun birak() {
            kalkti = false
            val kap = parent as? ViewGroup ?: return
            val l = kardesler()
            val ben = l.indexOf(this)
            val gorunen = bas(this) + (if (yatay) translationX else translationY)
            for (k in l) { k.animate().cancel(); k.translationX = 0f; k.translationY = 0f }
            animate().scaleX(1f).scaleY(1f).setDuration(120).start()
            translationZ = 0f
            if (ben < 0 || hedef < 0 || hedef == ben) { yerineKay(gorunen); return }
            val komsu = l[hedef]
            kap.removeView(this)
            val i = kap.indexOfChild(komsu)
            kap.addView(this, if (hedef > ben) i + 1 else i)
            yerineKay(gorunen)
            birakti?.invoke(kap)
        }

        /** Bırakınca kutu, parmağın bıraktığı yerden yeni yerine kayarak oturur. */
        private fun yerineKay(gorunen: Float) {
            viewTreeObserver.addOnPreDrawListener(object : ViewTreeObserver.OnPreDrawListener {
                override fun onPreDraw(): Boolean {
                    viewTreeObserver.removeOnPreDrawListener(this)
                    val fark = gorunen - bas(this@Kutu)
                    if (yatay) { translationX = fark; animate().translationX(0f).setDuration(160).start() }
                    else { translationY = fark; animate().translationY(0f).setDuration(160).start() }
                    return true
                }
            })
            requestLayout()
        }
    }
}
