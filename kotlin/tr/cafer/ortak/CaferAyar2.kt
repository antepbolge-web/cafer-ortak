package tr.cafer.ortak
import android.app.Activity
import android.app.UiModeManager
import android.content.Context
import android.content.res.ColorStateList
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.text.TextUtils
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.Switch
import android.widget.TextView
import kotlin.math.roundToInt

/**
 * Ayar satırı emojisinin ince çizgi karşılığı (13.12.2026, tek simge dili). Uygulama cafer-ortak/res'i
 * kaynak klasörü olarak eklediyse çizgi simge çizilir, eklemediyse emoji kalır. Yeni emoji: buraya + res/drawable.
 */
private val CIZGI_SIMGE = mapOf(
    "🎨" to "cafer_simge_tema", "Aa" to "cafer_simge_yazi", "✦" to "cafer_simge_tasarim",
    "🔉" to "cafer_simge_ses", "⏱️" to "cafer_simge_sure", "🕌" to "cafer_simge_ay", "🔕" to "cafer_simge_zil_kapali",
    "📍" to "cafer_simge_konum", "ℹ" to "cafer_simge_bilgi", "⟳" to "cafer_simge_yenile"
)

/**
 * Cafer Ailesi ortak ayar ekranı 2 — Kotlin uygulamaları (02.12.2026, pilot Cafer Adım 1.0.12).
 * Web eşi: telefon-apk-webview\scripts\cafer-ayar2.js. Görünüş ve bölüm sırası aynı:
 *   Görünüm (Tema ›, Yazı boyutu ›, uygulamanın kendi satırları) → uygulamaya özel → Yedek ve veri → Hakkında.
 * cafer-ortak deposundan derlemede alınır, uygulamaya kopyalanmaz (import tr.cafer.ortak.*). CaferYazi.kt de gerekir.
 *
 * Kullanım:
 *   val p = CaferAyar2.Tema.palet(this)                      // 7 temanın çözülmüş renkleri
 *   val a = CaferAyar2(this, p, vurgu, kapat = { goster(0) }, temaDegisti = { CaferAyar2.Tema.uygula(this); recreate() })
 *   a.ana(listOf(a.gorunum(ekSatirlar), Bolum("Profil", listOf(Satir("Boy", deger = "170 cm", tik = {...}))), ...),
 *         dip = "Cafer Ailesi · tr.cafer.adim")
 *   setContentView / addView(a.kok)
 *   onBackPressed:  if (a.geri()) return
 *   onSaveInstanceState: b.putString("ayarAlt", a.acik)  →  sonra a.git(b.getString("ayarAlt"))
 */
class CaferAyar2(
    private val a: Activity,
    private val p: Palet,
    private val vurgu: Int,
    private val kapat: () -> Unit,
    private val temaDegisti: () -> Unit
) {
    /** tahoeUst doluysa macOS Tahoe görünümü çizilir: o renkten zemine inen degrade, hap düğmeler, 20 köşe çizgisiz kartlar. */
    class Palet(val zemin: Int, val kart: Int, val yazi: Int, val soluk: Int, val cizgi: Int, val koyu: Boolean, val tahoeUst: Int? = null)

    /**
     * Bir satır. tik verilirse sağda "›" çıkar; git verilirse o alt sayfaya geçer.
     * anahtar verilirse iOS aç/kapa düğmesi çıkar, satırın tamamı tıklanır.
     * secili != null ise seçim listesi satırıdır (seçili olanda ✓).
     */
    class Satir(
        val ad: String,
        val simge: String? = null,
        val simgeRenk: Int = 0xFF8E8E93.toInt(),
        val deger: String? = null,
        val alt: String? = null,
        val nokta: Int? = null,
        val secili: Boolean? = null,
        val anahtar: Boolean? = null,
        val anahtarYaz: ((Boolean) -> Unit)? = null,
        val git: String? = null,
        val tik: (() -> Unit)? = null,
        val soluk: Boolean = false   // şu an etkisi olmayan ayar: satır soluk çizilir, dokunma yine çalışır
    )

    class Bolum(val baslik: String, val satirlar: List<Satir>, val dip: String? = null)

    /** Ailenin 7 teması: kimlikler web'deki cafer-tema.js ile aynı, seçim "cafer_tema" tercih dosyasında. */
    object Tema {
        val SECENEKLER = arrayOf(
            "oto" to "Otomatik", "acik" to "Açık", "beyaz" to "Beyaz", "acikgri" to "Açık gri",
            "koyu" to "Koyu", "turkuaz" to "Turkuaz-Altın", "papirus" to "Papirüs"
        )
        private val NOKTA = mapOf(
            "acik" to 0xFFFFFFFF, "beyaz" to 0xFFFFFFFF, "acikgri" to 0xFFE2E2E7,
            "koyu" to 0xFF14302D, "turkuaz" to 0xFF14B8A6, "papirus" to 0xFFEFE2C4
        )

        private fun tercih(c: Context) = c.getSharedPreferences("cafer_tema", Context.MODE_PRIVATE)

        fun kayitli(c: Context): Boolean = tercih(c).contains("tema")
        fun secim(c: Context): String = tercih(c).getString("tema", "oto")?.takeIf { s -> SECENEKLER.any { it.first == s } } ?: "oto"
        fun kaydet(c: Context, id: String) { tercih(c).edit().putString("tema", id).apply() }
        fun ad(c: Context): String = SECENEKLER.first { it.first == secim(c) }.second

        /** Liste satırındaki renk noktası; Otomatik için açık renk (yarım daire çizimi yok). */
        fun nokta(id: String): Int = (NOKTA[id] ?: 0xFFF4F1E8).toInt()

        fun sistemKoyu(c: Context): Boolean =
            (c.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES

        fun palet(c: Context): Palet = when (secim(c)) {
            "beyaz" -> Palet(0xFFFFFFFF.toInt(), 0xFFFFFFFF.toInt(), 0xFF1C1C1E.toInt(), 0xFF5F5F66.toInt(), 0xFFDCDCE0.toInt(), false)
            "acikgri" -> Palet(0xFFE2E2E7.toInt(), 0xFFFFFFFF.toInt(), 0xFF1C1C1E.toInt(), 0xFF5F5F66.toInt(), 0xFFC9C9CE.toInt(), false)
            "turkuaz" -> Palet(0xFF0A2A2C.toInt(), 0xFF103A3D.toInt(), 0xFFEAF6F4.toInt(), 0xFFA3C4C0.toInt(), 0xFF1E5256.toInt(), true)
            "papirus" -> Palet(0xFFF5ECD7.toInt(), 0xFFFBF5E6.toInt(), 0xFF3B2F1E.toInt(), 0xFF75654A.toInt(), 0xFFDCCCA6.toInt(), false)
            "koyu" -> KOYU
            "acik" -> ACIK
            else -> if (sistemKoyu(c)) KOYU else ACIK
        }
        private val ACIK = Palet(0xFFF4F3EE.toInt(), 0xFFFFFFFF.toInt(), 0xFF1C1C1E.toInt(), 0xFF5F5F66.toInt(), 0xFFD9D6CC.toInt(), false)
        private val KOYU = Palet(0xFF000000.toInt(), 0xFF1C1C1E.toInt(), 0xFFF2F2F7.toInt(), 0xFFA7A7AE.toInt(), 0xFF38383A.toInt(), true)

        /** Koyu ve Turkuaz-Altın gece kipinde, öbürleri gündüz kipinde, Otomatik telefonu izler. */
        fun uygula(c: Context) {
            val mod = when (secim(c)) {
                "koyu", "turkuaz" -> UiModeManager.MODE_NIGHT_YES
                "oto" -> UiModeManager.MODE_NIGHT_AUTO
                else -> UiModeManager.MODE_NIGHT_NO
            }
            c.getSystemService(UiModeManager::class.java)?.setApplicationNightMode(mod)
        }
    }

    // ---------- Ekran ----------

    private val MATCH = ViewGroup.LayoutParams.MATCH_PARENT
    private val WRAP = ViewGroup.LayoutParams.WRAP_CONTENT
    private val kalin: Typeface = Typeface.create(Typeface.DEFAULT, 600, false)
    private val vurguYazi: Int = if (p.koyu) karis(vurgu, p.yazi, 0.35f) else karis(vurgu, p.yazi, 0.45f)

    private val sayfalar = LinkedHashMap<String, View>()
    private val adlar = HashMap<String, String>()
    private val govde = FrameLayout(a)
    private val baslik = yazi("Ayarlar", 19f, p.yazi, true).apply { gravity = Gravity.CENTER; maxLines = 1; ellipsize = TextUtils.TruncateAt.END }
    private val geriDugme = yazi("‹ Ayarlar", 17f, vurguYazi, true)

    /** Şu an açık sayfa: "ana" ya da alt sayfanın kimliği. */
    var acik = "ana"
        private set

    /** Uygulamanın ekrana koyacağı kök görünüm. */
    val kok: LinearLayout = LinearLayout(a).apply {
        orientation = LinearLayout.VERTICAL
        if (p.tahoeUst != null) background = GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, intArrayOf(p.tahoeUst, p.zemin, p.zemin, p.zemin))
        else setBackgroundColor(p.zemin)
        val ust = LinearLayout(a).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            if (p.tahoeUst == null) setBackgroundColor(p.kart)
            minimumHeight = dp(56)
            if (p.tahoeUst != null) setPadding(dp(14), dp(8), dp(14), dp(8)) else setPadding(dp(6), 0, dp(6), 0)
        }
        geriDugme.apply {
            gravity = Gravity.CENTER_VERTICAL or Gravity.START
            setPadding(dp(8), dp(10), dp(4), dp(10))
            maxLines = 1
            setOnClickListener { if (acik == "ana") kapat() else git("ana") }
        }
        val bitti = yazi("Bitti", 17f, vurguYazi, true).apply {
            gravity = Gravity.CENTER_VERTICAL or Gravity.END
            setPadding(dp(4), dp(10), dp(8), dp(10))
            setOnClickListener { kapat() }
        }
        if (p.tahoeUst != null) {
            // Tahoe: iki yanda hap düğme, ortada başlık; hap yazısı kadar geniş, dokunma alanı 44 dp
            val hap = { v: TextView ->
                v.gravity = Gravity.CENTER
                v.minHeight = dp(44)
                v.setPadding(dp(16), 0, dp(16), 0)
                v.background = GradientDrawable().apply { setColor(p.kart); cornerRadius = dp(22).toFloat() }
                FrameLayout(a).apply { addView(v, FrameLayout.LayoutParams(WRAP, dp(44), Gravity.CENTER_VERTICAL or (if (v === bitti) Gravity.END else Gravity.START))) }
            }
            ust.addView(hap(geriDugme), LinearLayout.LayoutParams(0, WRAP, 1f))
            ust.addView(baslik, LinearLayout.LayoutParams(0, WRAP, 1f))
            ust.addView(hap(bitti), LinearLayout.LayoutParams(0, WRAP, 1f))
        } else {
        ust.addView(geriDugme, LinearLayout.LayoutParams(0, MATCH, 1f))
        ust.addView(baslik, LinearLayout.LayoutParams(0, WRAP, 1.4f))
        ust.addView(bitti, LinearLayout.LayoutParams(0, MATCH, 1f))
        }
        addView(ust, LinearLayout.LayoutParams(MATCH, WRAP))
        if (p.tahoeUst == null) addView(View(a).apply { setBackgroundColor(p.cizgi) }, LinearLayout.LayoutParams(MATCH, 1))
        addView(govde, LinearLayout.LayoutParams(MATCH, 0, 1f))
    }

    /** Görünüm bölümü: Tema › ve Yazı boyutu › (alt sayfalarıyla) + uygulamanın kendi satırları. */
    fun gorunum(ek: List<Satir> = emptyList()): Bolum {
        sayfa("tema", "Tema", listOf(Bolum("Tema", Tema.SECENEKLER.map { (id, ad) ->
            Satir(ad, nokta = Tema.nokta(id), secili = Tema.secim(a) == id, tik = {
                if (Tema.secim(a) != id) { Tema.kaydet(a, id); temaDegisti() }
            })
        }, "Otomatik: telefonun açık/koyu ayarını izler.")))
        sayfa("yazi", "Yazı boyutu", listOf(Bolum("Yazı boyutu", CaferYazi.adlar.mapIndexed { i, ad ->
            Satir(ad, secili = CaferYazi.secim(a) == i, tik = {
                if (CaferYazi.secim(a) != i) { CaferYazi.kaydet(a, i); a.recreate() }
            })
        }, "Telefonun yazı boyutunun üstüne uygulanır. Örnek: Bugün yurtta veli toplantısı var.")))
        return Bolum("Görünüm", listOf(
            Satir("Tema", "🎨", 0xFF0F8F83.toInt(), deger = Tema.ad(a), git = "tema"),
            Satir("Yazı boyutu", "Aa", 0xFF5856D6.toInt(), deger = CaferYazi.adlar[CaferYazi.secim(a)], git = "yazi")
        ) + ek)
    }

    /** Ana sayfayı kurar ve gösterir; dip en alttaki soluk yazı (ör. "Cafer Ailesi · paket"). */
    fun ana(bolumler: List<Bolum>, dip: String? = null) {
        sayfa("ana", "Ayarlar", bolumler, dip)
        git("ana")
    }

    /** Alt sayfa: bir satırın git = id değeriyle açılır. */
    fun sayfa(id: String, ad: String, bolumler: List<Bolum>, dip: String? = null) {
        val sv = ScrollView(a).apply { isVerticalScrollBarEnabled = false; isFillViewport = true }
        val s = LinearLayout(a).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(16), dp(4), dp(16), dp(28)) }
        bolumler.forEach { bolumCiz(s, it) }
        if (dip != null) s.addView(yazi(dip, 13f, p.soluk).apply { setPadding(dp(16), dp(14), dp(16), 0) })
        sv.addView(s)
        sayfalar[id]?.let { govde.removeView(it) }
        sayfalar[id] = sv
        adlar[id] = ad
        sv.visibility = View.GONE
        govde.addView(sv, FrameLayout.LayoutParams(MATCH, MATCH))
    }

    fun git(id: String?) {
        val hedef = if (id != null && sayfalar.containsKey(id)) id else "ana"
        acik = hedef
        sayfalar.forEach { (k, v) -> v.visibility = if (k == hedef) View.VISIBLE else View.GONE }
        (sayfalar[hedef] as? ScrollView)?.scrollTo(0, 0)
        baslik.text = adlar[hedef] ?: "Ayarlar"
        geriDugme.text = if (hedef == "ana") "‹ Geri" else "‹ Ayarlar"
    }

    /** Telefonun geri tuşu: alt sayfadaysa ana sayfaya döner (true); ana sayfadaysa false, uygulama kapatır. */
    fun geri(): Boolean {
        if (acik == "ana") return false
        git("ana")
        return true
    }

    private fun bolumCiz(s: LinearLayout, b: Bolum) {
        s.addView(yazi(if (p.tahoeUst != null) b.baslik else b.baslik.uppercase(java.util.Locale("tr")), if (p.tahoeUst != null) 15f else 13f, p.soluk, true).apply {
            if (p.tahoeUst == null) letterSpacing = 0.06f
            setPadding(dp(16), dp(22), dp(16), dp(8))
        })
        val g = LinearLayout(a).apply {
            orientation = LinearLayout.VERTICAL
            background = GradientDrawable().apply {
                setColor(p.kart)
                cornerRadius = dp(if (p.tahoeUst != null) 20 else 14).toFloat()
                if (p.tahoeUst == null) setStroke(1, karis(p.cizgi, p.kart, 0.3f))
            }
            clipToOutline = true
        }
        b.satirlar.forEachIndexed { i, st ->
            if (i > 0) g.addView(View(a).apply { setBackgroundColor(p.cizgi) },
                LinearLayout.LayoutParams(MATCH, 1).apply { leftMargin = dp(if (st.simge != null || st.nokta != null) 62 else 16) })
            g.addView(satir(st), LinearLayout.LayoutParams(MATCH, WRAP))
        }
        s.addView(g, LinearLayout.LayoutParams(MATCH, WRAP))
        if (b.dip != null) s.addView(yazi(b.dip, 14f, p.soluk).apply { setPadding(dp(16), dp(8), dp(16), 0) })
    }

    private fun satir(o: Satir): View {
        val y = LinearLayout(a).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            minimumHeight = dp(54)
            setPadding(dp(14), dp(8), dp(14), dp(8))
        }
        // 13.12.2026: bilinen emojinin ortak ince çizgi simgesi (cafer-ortak/res) uygulamada varsa o çizilir; yoksa emoji
        val cizgi = o.simge?.let { CIZGI_SIMGE[it] }?.let { a.resources.getIdentifier(it, "drawable", a.packageName) } ?: 0
        if (o.simge != null && cizgi != 0) y.addView(ImageView(a).apply {
            setImageResource(cizgi)
            imageTintList = android.content.res.ColorStateList.valueOf(Color.WHITE)
            setPadding(dp(6), dp(6), dp(6), dp(6))
            background = GradientDrawable().apply { setColor(o.simgeRenk); cornerRadius = dp(8).toFloat() }
        }, LinearLayout.LayoutParams(dp(32), dp(32)).apply { rightMargin = dp(14) })
        else if (o.simge != null) y.addView(yazi(o.simge, 16f, Color.WHITE, true).apply {
            gravity = Gravity.CENTER
            maxLines = 1
            background = GradientDrawable().apply { setColor(o.simgeRenk); cornerRadius = dp(8).toFloat() }
        }, LinearLayout.LayoutParams(dp(32), dp(32)).apply { rightMargin = dp(14) })
        if (o.nokta != null) y.addView(View(a).apply {
            background = GradientDrawable().apply { shape = GradientDrawable.OVAL; setColor(o.nokta); setStroke(dp(1), 0x99808080.toInt()) }
        }, LinearLayout.LayoutParams(dp(26), dp(26)).apply { rightMargin = dp(18); leftMargin = dp(3) })
        val ad = LinearLayout(a).apply { orientation = LinearLayout.VERTICAL }
        ad.addView(yazi(o.ad, 17f, p.yazi).apply { maxLines = 2 })
        if (o.alt != null) ad.addView(yazi(o.alt, 14f, p.soluk))
        y.addView(ad, LinearLayout.LayoutParams(0, WRAP, 1f))
        if (o.deger != null) y.addView(yazi(o.deger, 16f, p.soluk).apply { maxLines = 1; gravity = Gravity.END },
            LinearLayout.LayoutParams(WRAP, WRAP).apply { leftMargin = dp(8) })
        when {
            o.anahtar != null -> {
                val sw = Switch(a).apply {
                    isChecked = o.anahtar
                    val durum = arrayOf(intArrayOf(android.R.attr.state_checked), intArrayOf())
                    thumbTintList = ColorStateList(durum, intArrayOf(Color.WHITE, Color.WHITE))
                    trackTintList = ColorStateList(durum, intArrayOf(0xFF34C759.toInt(), karis(p.yazi, p.kart, 0.75f)))
                    // 26.12.2026: sistemin hazır çizimi yeşili yarı saydam boyuyordu; kendi kapsülümüz tam renk çizer.
                    trackDrawable = GradientDrawable().apply { setColor(Color.WHITE); cornerRadius = dp(15).toFloat(); setSize(dp(56), dp(30)) }
                    val top = GradientDrawable().apply { shape = GradientDrawable.OVAL; setColor(Color.WHITE); setSize(dp(26), dp(26)) }
                    thumbDrawable = android.graphics.drawable.LayerDrawable(arrayOf(top)).apply { setLayerInset(0, dp(2), dp(2), dp(2), dp(2)) }
                    switchMinWidth = dp(56)
                    setOnCheckedChangeListener { _, b -> o.anahtarYaz?.invoke(b) }
                }
                y.addView(sw, LinearLayout.LayoutParams(WRAP, WRAP).apply { leftMargin = dp(8) })
                y.setOnClickListener { sw.toggle() }
            }
            o.secili != null -> {
                if (o.secili) y.addView(yazi("✓", 20f, vurguYazi, true), LinearLayout.LayoutParams(WRAP, WRAP).apply { leftMargin = dp(8) })
                y.setOnClickListener { o.tik?.invoke() }
            }
            o.git != null || o.tik != null -> {
                y.addView(yazi("›", 26f, p.soluk), LinearLayout.LayoutParams(WRAP, WRAP).apply { leftMargin = dp(8) })
                y.setOnClickListener { if (o.git != null) git(o.git) else o.tik?.invoke() }
            }
        }
        if (o.secili != null || o.anahtar != null || o.git != null || o.tik != null) {
            y.isClickable = true
            y.background = android.graphics.drawable.RippleDrawable(
                ColorStateList.valueOf(karis(p.yazi, p.kart, 0.85f)), null, android.graphics.drawable.ColorDrawable(Color.WHITE))
        }
        if (o.soluk) y.alpha = 0.5f
        return y
    }

    private fun dp(v: Int): Int = (v * a.resources.displayMetrics.density).roundToInt()

    private fun yazi(t: CharSequence, sp: Float, renk: Int, kalinMi: Boolean = false) = TextView(a).apply {
        text = t
        textSize = sp
        setTextColor(renk)
        typeface = if (kalinMi) kalin else Typeface.DEFAULT
    }

    private fun karis(x: Int, y: Int, t: Float): Int = Color.rgb(
        (Color.red(x) * (1 - t) + Color.red(y) * t).roundToInt(),
        (Color.green(x) * (1 - t) + Color.green(y) * t).roundToInt(),
        (Color.blue(x) * (1 - t) + Color.blue(y) * t).roundToInt()
    )
}
