package tr.cafer.ortak

import android.content.Context
import android.graphics.Canvas
import android.graphics.ColorFilter
import android.graphics.Paint
import android.graphics.PixelFormat
import android.graphics.RectF
import android.graphics.drawable.Drawable
import android.graphics.drawable.GradientDrawable
import android.text.Editable
import android.text.InputType
import android.text.TextWatcher
import android.view.Gravity
import android.view.View
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.HorizontalScrollView
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import java.util.Locale

/**
 * Ana sayfa dizilimi (standart kural 3, 13.12.2026; ilk kullanım Alarmlar 2.8.0).
 * Üstte arama kutusu, altında kategori çipleri ve sağda Liste · 2 · 3 sütun düğmesi.
 * Seçilen sütun ve kategori prefs "cafer_dizilim" içinde grup adıyla saklanır; arama saklanmaz.
 * Dar ekranda (ya da büyük yazıda) sütun sayısı kendiliğinden azalır: kart en az KART_DP × yazı ölçeği.
 *
 * Kullanım:
 *   val d = CaferDizilim(ctx, "alarm", listOf("hepsi" to "Tümü", ...), "Alarmlarda ara", renk) { listeyiKur() }
 *   sayfaya d.kok eklenir; listeyiKur içinde d.eslesir(...) ve d.kategori ile süz, d.etkinSutun() kadar sütunla d.diz(...).
 */
class CaferDizilim(
    private val c: Context, private val grup: String, kategoriler: List<Pair<String, String>>,
    ipucu: String, private val renk: Renk, private val degisti: () -> Unit
) {
    class Renk(val vurgu: Int, val yazi: Int, val soluk: Int, val kart: Int, val cizgi: Int)

    private val sp = c.getSharedPreferences("cafer_dizilim", Context.MODE_PRIVATE)
    private val yogunluk = c.resources.displayMetrics.density
    private fun dp(v: Float) = (v * yogunluk).toInt()
    private val tr = Locale("tr")

    /** Odak önce kendisinde: açılışta arama kutusu odak alıp klavye açılmasın. */
    val kok = LinearLayout(c).apply { orientation = LinearLayout.VERTICAL; isFocusable = true; isFocusableInTouchMode = true }
    var arama = ""
        private set
    var kategori: String = sp.getString("kat_$grup", null)?.takeIf { k -> kategoriler.any { it.first == k } } ?: kategoriler.first().first
        private set
    /** Seçilen sütun: 1 = liste, 2, 3. İlk açılışta 2. */
    var sutun: Int = sp.getInt("sutun_$grup", 2).coerceIn(1, 3)
        private set

    private val cipler = mutableListOf<Pair<String, TextView>>()
    private val dizDugmeleri = mutableListOf<ImageView>()
    private val aciklama = TextView(c).apply {
        textSize = 14f
        setTextColor(renk.yazi)
        accessibilityLiveRegion = View.ACCESSIBILITY_LIVE_REGION_POLITE
    }
    private val kutu: EditText

    init {
        // --- arama kutusu ---
        val araSatir = FrameLayout(c)
        kutu = EditText(c).apply {
            hint = ipucu
            textSize = 16f
            maxLines = 1
            inputType = InputType.TYPE_CLASS_TEXT
            imeOptions = EditorInfo.IME_ACTION_SEARCH
            setTextColor(renk.yazi)
            setHintTextColor(renk.soluk)
            setPadding(dp(38f), dp(8f), dp(40f), dp(8f))
            background = GradientDrawable().apply { cornerRadius = dp(12f).toFloat(); setColor(renk.kart); setStroke(dp(1f), renk.cizgi) }
            setOnEditorActionListener { v, _, _ ->
                (c.getSystemService(Context.INPUT_METHOD_SERVICE) as? InputMethodManager)?.hideSoftInputFromWindow(v.windowToken, 0); true
            }
        }
        val temizle = TextView(c).apply {
            text = "✕"; textSize = 15f; gravity = Gravity.CENTER; setTextColor(renk.soluk)
            visibility = View.GONE; contentDescription = "Aramayı temizle"
            setOnClickListener { kutu.setText("") }
        }
        kutu.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, a: Int, b: Int, d: Int) {}
            override fun onTextChanged(s: CharSequence?, a: Int, b: Int, d: Int) {}
            override fun afterTextChanged(s: Editable?) {
                arama = s?.toString()?.trim().orEmpty()
                temizle.visibility = if (arama.isEmpty()) View.GONE else View.VISIBLE
                degisti()
            }
        })
        araSatir.addView(kutu, FrameLayout.LayoutParams(-1, -2))
        araSatir.addView(ImageView(c).apply { setImageDrawable(Cizim(Cizim.ARA, renk.soluk)) },
            FrameLayout.LayoutParams(dp(18f), dp(18f), Gravity.START or Gravity.CENTER_VERTICAL).apply { leftMargin = dp(12f) })
        araSatir.addView(temizle, FrameLayout.LayoutParams(dp(40f), -1, Gravity.END))
        kok.addView(araSatir, LinearLayout.LayoutParams(-1, -2).apply { setMargins(dp(16f), dp(8f), dp(16f), dp(6f)) })

        // --- kategori çipleri (kayar) + dizilim düğmesi (sabit, sağda) ---
        val satir = LinearLayout(c).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
        val cipSatir = LinearLayout(c).apply { orientation = LinearLayout.HORIZONTAL }
        for ((k, ad) in kategoriler) {
            val t = TextView(c).apply {
                text = ad; textSize = 14f; maxLines = 1; gravity = Gravity.CENTER
                setPadding(dp(12f), dp(5f), dp(12f), dp(5f))
                setOnClickListener { kategoriSec(k) }
            }
            cipler += k to t
            cipSatir.addView(t, LinearLayout.LayoutParams(-2, -2).apply { rightMargin = dp(6f) })
        }
        satir.addView(HorizontalScrollView(c).apply { isHorizontalScrollBarEnabled = false
            isHorizontalFadingEdgeEnabled = true
            setFadingEdgeLength(dp(24f))
            addView(cipSatir) },
            LinearLayout.LayoutParams(0, -2, 1f))
        val diz = LinearLayout(c).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(dp(2f), dp(2f), dp(2f), dp(2f))
            background = GradientDrawable().apply { cornerRadius = dp(9f).toFloat(); setColor(renk.cizgi) }
        }
        val hedef = kotlin.math.ceil(48f * c.resources.displayMetrics.density).toInt()
        for (n in 1..3) {
            val d = ImageView(c).apply {
                setImageDrawable(Cizim(n, renk.yazi))
                setPadding(dp(13f), dp(13f), dp(13f), dp(13f))
                contentDescription = if (n == 1) "Liste" else "$n sütun"
                setOnClickListener { sutunSec(n) }
            }
            dizDugmeleri += d
            diz.addView(d, LinearLayout.LayoutParams(hedef, hedef))
        }
        satir.addView(diz, LinearLayout.LayoutParams(-2, -2).apply { leftMargin = dp(6f) })
        kok.addView(satir, LinearLayout.LayoutParams(-1, -2).apply { setMargins(dp(16f), 0, dp(16f), dp(4f)) })
        kok.addView(aciklama, LinearLayout.LayoutParams(-1, -2).apply { setMargins(dp(16f), 0, dp(16f), dp(4f)) })
        boya()
    }

    private fun boya() {
        for ((k, t) in cipler) {
            val secili = k == kategori
            t.setTextColor(if (secili) android.graphics.Color.WHITE else renk.yazi)
            t.background = GradientDrawable().apply {
                cornerRadius = dp(15f).toFloat()
                if (secili) setColor(renk.vurgu) else { setColor(renk.kart); setStroke(dp(1f), renk.cizgi) }
            }
        }
        val etkin = etkinSutun()
        aciklama.visibility = if (etkin < sutun) View.VISIBLE else View.GONE
        if (etkin < sutun) aciklama.text = "$sutun sütun sığmadı. $etkin sütun gösteriliyor."
        dizDugmeleri.forEachIndexed { i, d ->
            d.isSelected = i + 1 == etkin
            d.background = if (i + 1 == etkin) GradientDrawable().apply { cornerRadius = dp(7f).toFloat(); setColor(renk.kart) } else null
            d.alpha = if (i + 1 == etkin) 1f else 0.55f
        }
    }

    private fun kategoriSec(k: String) {
        kategori = k; sp.edit().putString("kat_$grup", k).apply(); boya(); degisti()
    }

    private fun sutunSec(n: Int) {
        sutun = n; sp.edit().putInt("sutun_$grup", n).apply(); boya(); degisti()
    }

    /** Ekrana sığan sütun: seçilen, ama kart KART_DP × yazı ölçeğinden dar kalacaksa azaltılır. */
    fun etkinSutun(): Int {
        val m = c.resources.displayMetrics
        val genislik = m.widthPixels / m.density - 32
        val enAz = maxOf(118f, KART_DP * c.resources.configuration.fontScale)
        return sutun.coerceAtMost(maxOf(1, ((genislik + 8) / (enAz + 8)).toInt()))
    }

    /** Arama boşsa true; değilse metinlerden biri aramayı içeriyorsa (Türkçe küçük harfle). */
    fun eslesir(vararg metinler: String): Boolean {
        if (arama.isEmpty()) return true
        val a = arama.lowercase(tr)
        return metinler.any { it.lowercase(tr).contains(a) }
    }

    fun aramaVar() = arama.isNotEmpty()

    /** Görünümleri n sütunlu satırlara dizer (n = 1: alt alta). Eksik son satır boş hücreyle doldurulur. */
    fun diz(kap: LinearLayout, ogeler: List<View>, n: Int, aralik: Int = dp(8f)) {
        if (n <= 1) {
            for (v in ogeler) kap.addView(v, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = aralik })
            return
        }
        for (parca in ogeler.chunked(n)) {
            val s = LinearLayout(c).apply { orientation = LinearLayout.HORIZONTAL; isBaselineAligned = false }
            for (i in 0 until n) {
                val v = parca.getOrNull(i) ?: FrameLayout(c)
                s.addView(v, LinearLayout.LayoutParams(0, -1, 1f).apply { if (i < n - 1) rightMargin = aralik })
            }
            kap.addView(s, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = aralik })
        }
    }

    /** Büyüteç ve dizilim simgeleri koddan çizilir (kaynak dosyası gerekmez). */
    private class Cizim(private val tur: Int, renk: Int) : Drawable() {
        private val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = renk }
        override fun draw(cv: Canvas) {
            val b = bounds
            val w = b.width().toFloat(); val h = b.height().toFloat()
            cv.save(); cv.translate(b.left.toFloat(), b.top.toFloat())
            if (tur == ARA) {
                p.style = Paint.Style.STROKE; p.strokeWidth = w * 0.11f; p.strokeCap = Paint.Cap.ROUND
                cv.drawCircle(w * 0.43f, h * 0.43f, w * 0.28f, p)
                cv.drawLine(w * 0.64f, h * 0.64f, w * 0.9f, h * 0.9f, p)
            } else {
                p.style = Paint.Style.FILL
                val n = tur; val bosluk = w * 0.08f
                val kw = (w - bosluk * (n - 1)) / n
                if (n == 1) for (i in 0 until 3) {
                    val y = i * (h + bosluk) / 3
                    cv.drawRoundRect(RectF(0f, y, w, y + (h - 2 * bosluk) / 3), 2f, 2f, p)
                } else for (r in 0 until n) for (k in 0 until n) {
                    val x = k * (kw + bosluk); val y = r * (kw + bosluk)
                    cv.drawRoundRect(RectF(x, y, x + kw, y + kw), 2f, 2f, p)
                }
            }
            cv.restore()
        }
        override fun setAlpha(a: Int) { p.alpha = a }
        override fun setColorFilter(f: ColorFilter?) { p.colorFilter = f }
        @Deprecated("Deprecated in Java")
        override fun getOpacity() = PixelFormat.TRANSLUCENT
        companion object { const val ARA = 0 }
    }

    companion object {
        /** Bir kartın en dar hali (dp, yazı ölçeği 1'de). Kontroller için ayrıca en az 118 dp gerekir. */
        const val KART_DP = 92f
    }
}
