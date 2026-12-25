package tr.cafer.ortak

import android.app.Activity
import android.app.UiModeManager
import android.content.Context
import android.content.res.Configuration
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.view.WindowInsetsController

/**
 * Ailenin ek tasarımları (11.12.2026): iOS, macOS (açık / koyu), Android Material, Windows 11.
 * İlk kez Hava 1.2.0'da (Tasarim.kt) çıktı; Cafer Bey telefonda deneyip onayladı, buraya taşındı.
 *
 * "aile" seçiliyken etkin() null döner ve hiçbir şey değişmez: ailenin 7 teması (CaferAyar2.Tema) geçerlidir.
 * Seçim prefs "cafer_tasarim"/"secim" içinde; her uygulama kendi seçimini ayrı hatırlar.
 * Kimlikler saklanır: sırayı ve adları değiştirme, yenisini sona ekle.
 *
 * Bir uygulamaya bağlamak:
 *   1. Renk okunan her yerde: CaferTasarim.etkin(ctx)?.let { ...onun renkleri... } ?: getColor(R.color.x)
 *   2. Ekranın onCreate'inde (setContentView'dan sonra): CaferTasarim.etkin(this)?.pencere(this)
 *   3. Ayar ekranı: palet = t?.palet ?: Tema.palet(this); ayar.gorunum(listOf(CaferTasarim.satir(ayar, this)))
 *      ve temaDegisti içinde CaferTasarim.uygula(this)
 *   4. Renk klasörü seçen kod (Gorunum.ortu) tasarım etkinken aile temasını yok saymalı; imza'ya secim eklenmeli.
 */
class CaferTasarim(
    val zemin: Int, val zemin2: Int,
    /** Kart dolgusu; yarı saydam olabilir (macOS). Üst çubuk gibi gölgeli yerlerde kartDolu kullanılır. */
    val kart: Int, val kartDolu: Int,
    val yazi: Int, val soluk: Int,
    val cizgi: Int, val cizgiDolu: Int,
    val vurgu: Int,
    /** Bilgi mavisi (ör. Hava'da yağış yüzdesi). */
    val mavi: Int,
    /** Kart köşesi ve düğme/hap köşesi, dp. */
    val kose: Float, val hap: Float,
    val koyu: Boolean,
    /** Büyük rakamların yazı ailesi (Typeface.create). */
    val font: String,
    /** macOS Tahoe (26.12.2026): zemin yukarıdan aşağı degrade, kartlar çizgisiz. zemin = üst renk (saat çubuğu), zemin2 = sayfa rengi. */
    val tahoe: Boolean = false
) {
    /** Ortak ayar ekranının paleti aynı renklerden. */
    val palet get() = CaferAyar2.Palet(if (tahoe) zemin2 else zemin, kartDolu, yazi, soluk, cizgiDolu, koyu, if (tahoe) zemin else null)

    /** Sayfa zemini: soldan üstten sağa alta hafif geçiş; Tahoe'da üstte mavimsi, ilk üçte birde sayfa rengine iner. */
    fun zeminCizim() = if (tahoe) GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, intArrayOf(zemin, zemin2, zemin2, zemin2))
        else GradientDrawable(GradientDrawable.Orientation.TL_BR, intArrayOf(zemin, zemin2))

    /** Seçili öğenin açık tonlu zemini (sekme, satır). */
    val vurguAcik get() = (vurgu and 0x00FFFFFF) or (if (koyu) 0x42000000 else 0x21000000)

    /** Köşeli kutu: dolgu ve çizgi null verilirse çizilmez. koseDp verilmezse kart köşesi. */
    fun kutu(c: Context, dolgu: Int? = kart, koseDp: Float = kose, cizgiRenk: Int? = cizgi) = GradientDrawable().apply {
        val dp = c.resources.displayMetrics.density
        if (dolgu != null) setColor(dolgu)
        cornerRadius = koseDp * dp
        if (cizgiRenk != null) setStroke(dp.toInt().coerceAtLeast(1), cizgiRenk)
    }

    /** Pencere zemini, durum ve gezinme çubuğu. setContentView'dan sonra çağrılır. */
    fun pencere(a: Activity) {
        a.window.setBackgroundDrawable(zeminCizim())
        a.window.statusBarColor = zemin
        a.window.navigationBarColor = zemin2
        if (Build.VERSION.SDK_INT >= 30) {
            val acikCubuk = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS or WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
            a.window.insetsController?.setSystemBarsAppearance(if (koyu) 0 else acikCubuk, acikCubuk)
        }
    }

    companion object {
        val SECENEKLER = arrayOf(
            "aile" to "Aile teması", "ios" to "iOS", "macos" to "macOS",
            "material" to "Material", "windows" to "Windows", "macosacik" to "macOS"
        )
        /**
         * Ayar listesi: ailenin standart 5 seçeneği (13.12.2026, web'deki cafer-apple.js ile aynı).
         * macOS tek satır: Tema'nın gece/gündüz durumuna göre açık ya da koyu; eski "macosacik" kaydı da macOS sayılır.
         */
        private val LISTE = arrayOf("aile", "material", "windows", "ios", "macos")

        private fun gece(c: Context) =
            (c.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES

        private fun macos(id: String) = id == "macos" || id == "macosacik"

        private fun sp(c: Context) = c.getSharedPreferences("cafer_tasarim", Context.MODE_PRIVATE)

        fun kayitli(c: Context): Boolean = sp(c).contains("secim")

        fun secim(c: Context): String =
            sp(c).getString("secim", "aile")?.takeIf { s -> SECENEKLER.any { it.first == s } } ?: "aile"

        fun ad(c: Context): String = SECENEKLER.first { it.first == secim(c) }.second

        /**
         * Tahoe'ya geçiş (26.12.2026): uygulamanın Tahoe'lu ilk sürümünde bir kez çağrılır (Application ya da ilk ekranın attachBaseContext'i,
         * renkler okunmadan önce); tasarımı macOS yapar. Kullanıcı sonra başka tasarım seçerse o kalır. Geçtiyse true.
         */
        @JvmStatic
        fun tahoeyeGec(c: Context): Boolean {
            if (sp(c).contains("tahoe")) return false
            sp(c).edit().putString("secim", "macos").putString("tahoe", "1").apply()
            return true
        }

        /** macOS Tahoe renkleri, ailenin 7 temasına göre (web eşi: cafer-tahoe-tel.css). */
        private fun tahoe(z1: Long, tz: Long, tk: Long, ty: Long, ts: Long, tc: Long, koyu: Boolean) = CaferTasarim(
            z1.toInt(), tz.toInt(), tk.toInt(), tk.toInt(), ty.toInt(), ts.toInt(), 0, tc.toInt(),
            if (koyu) 0xFF2E8FFF.toInt() else 0xFF0062CC.toInt(), if (koyu) 0xFF6CB4FF.toInt() else 0xFF0062CC.toInt(),
            20f, 99f, koyu, "sans-serif", true)

        private fun tahoeRenk(c: Context): CaferTasarim = when (CaferAyar2.Tema.secim(c).let { if (it == "oto") (if (gece(c)) "koyu" else "acik") else it }) {
            "beyaz" -> tahoe(0xFFFFFFFF, 0xFFFFFFFF, 0xFFF4F5F8, 0xFF1D1D1F, 0xFF5F6068, 0xFFE6E6EB, false)
            "acikgri" -> tahoe(0xFFD9DBE1, 0xFFE6E7EB, 0xFFFFFFFF, 0xFF1D1D1F, 0xFF56575F, 0xFFD8D8DE, false)
            "papirus" -> tahoe(0xFFEADFC4, 0xFFF5ECD7, 0xFFFFFAF0, 0xFF3B2F1E, 0xFF6A5A40, 0xFFE6D9B8, false)
            "koyu" -> tahoe(0xFF18233A, 0xFF121215, 0xFF222226, 0xFFF5F5F7, 0xFFA9AAB2, 0xFF37373D, true)
            "turkuaz" -> tahoe(0xFF0B3335, 0xFF051B1D, 0xFF103A3D, 0xFFEAF6F4, 0xFFA9CAC6, 0xFF1E5256, true)
            else -> tahoe(0xFFE7EEFB, 0xFFF3F3F7, 0xFFFFFFFF, 0xFF1D1D1F, 0xFF5F6068, 0xFFE6E6EB, false)
        }

        fun kaydet(c: Context, id: String) {
            sp(c).edit().putString("secim", id).apply()
            uygula(c)
        }

        /** Seçili tasarım; "aile" ise null. */
        fun etkin(c: Context): CaferTasarim? = when (secim(c)) {
            "ios" -> CaferTasarim(
                0xFFF2F2F7.toInt(), 0xFFF2F2F7.toInt(), 0xFFFFFFFF.toInt(), 0xFFFFFFFF.toInt(),
                0xFF000000.toInt(), 0xFF6C6C70.toInt(), 0xFFE5E5EA.toInt(), 0xFFE5E5EA.toInt(),
                0xFF007AFF.toInt(), 0xFF007AFF.toInt(), 14f, 18f, false, "sans-serif-thin")
            "macos", "macosacik" -> tahoeRenk(c)   // 26.12.2026: macOS = Tahoe; açık/koyu ve renk tonu Tema'dan
            "material" -> CaferTasarim(
                0xFFF4F8F1.toInt(), 0xFFF4F8F1.toInt(), 0xFFE1EBDD.toInt(), 0xFFE1EBDD.toInt(),
                0xFF191D17.toInt(), 0xFF42493F.toInt(), 0xFFC2CBBD.toInt(), 0xFFC2CBBD.toInt(),
                0xFF3B6939.toInt(), 0xFF2C6BA8.toInt(), 28f, 20f, false, "sans-serif")
            "windows" -> CaferTasarim(
                0xFFEAF0F8.toInt(), 0xFFF3F3F3.toInt(), 0xBFFFFFFF.toInt(), 0xFFFFFFFF.toInt(),
                0xFF1A1A1A.toInt(), 0xFF5D5D5D.toInt(), 0xFFE5E5E5.toInt(), 0xFFE5E5E5.toInt(),
                0xFF005FB8.toInt(), 0xFF005FB8.toInt(), 8f, 4f, false, "sans-serif-medium")
            else -> null
        }

        /** Gece/gündüz kipi: tasarım seçiliyse ona göre, değilse ailenin teması. */
        fun uygula(c: Context) {
            val t = etkin(c)
            // macOS gece/gündüzü ailenin Tema seçimine bırakır (Otomatik ise telefonun gece kipine)
            if (t == null || macos(secim(c))) { CaferAyar2.Tema.uygula(c); return }
            c.getSystemService(UiModeManager::class.java)?.setApplicationNightMode(
                if (t.koyu) UiModeManager.MODE_NIGHT_YES else UiModeManager.MODE_NIGHT_NO
            )
        }

        /**
         * Ayar ekranına "Tasarım ›" satırı: alt sayfayı kurar ve satırı döndürür.
         * Kullanım: ayar.gorunum(listOf(CaferTasarim.satir(ayar, this)))  (ayar.ana'dan önce)
         */
        fun satir(ayar: CaferAyar2, a: Activity): CaferAyar2.Satir {
            ayar.sayfa("tasarim", "Tasarım", listOf(CaferAyar2.Bolum("Tasarım", LISTE.map { id ->
                val secili = secim(a) == id || (id == "macos" && macos(secim(a)))
                CaferAyar2.Satir(SECENEKLER.first { it.first == id }.second, secili = secili, tik = {
                    if (!secili) { kaydet(a, id); a.recreate() }
                })
            }, "Yalnız bu uygulamada. Aile teması: Tema listesindeki seçim geçerli olur. macOS: Tema'daki Açık/Koyu seçimine göre açık ya da koyu görünür.")))
            return CaferAyar2.Satir("Tasarım", "✦", 0xFF007AFF.toInt(), deger = ad(a), git = "tasarim")
        }
    }
}
