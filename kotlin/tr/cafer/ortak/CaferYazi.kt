package tr.cafer.ortak
import android.app.Activity
import android.content.Context
import android.content.res.Configuration

/**
 * Cafer Ailesi ortak yazı boyutu (04.11.2026, pilot Cafer Adım 1.0.8).
 * Dört basamak: Küçük %90 · Normal %100 · Büyük %115 · Çok büyük %130.
 * Telefonun kendi yazı boyutunun ÜSTÜNE çarpılır (1.25 × 1.15 = 1.44).
 *
 * Kullanım (her Activity'de):
 *   override fun attachBaseContext(b: Context) {
 *       super.attachBaseContext(b)
 *       CaferYazi.uygula(this, b)
 *   }
 * Ayarlar → GÖRÜNÜM'de 2×2 seçim: CaferYazi.adlar, secim(), kaydet() ardından recreate().
 */
object CaferYazi {
    val adlar = arrayOf("Küçük", "Normal", "Büyük", "Çok büyük")
    val oranlar = floatArrayOf(0.9f, 1f, 1.15f, 1.3f)

    private fun tercih(c: Context) = c.getSharedPreferences("cafer_yazi", Context.MODE_PRIVATE)

    fun secim(c: Context): Int = tercih(c).getInt("boy", 1).coerceIn(0, oranlar.size - 1)

    fun kaydet(c: Context, i: Int) {
        tercih(c).edit().putInt("boy", i.coerceIn(0, oranlar.size - 1)).apply()
    }

    /** Normal değilse fontScale'i ek'e yazar, true döner. Tema da override kullanıyorsa ikisi tek Configuration'da birleşir. */
    fun ekle(taban: Context, ek: Configuration): Boolean {
        val o = oranlar[secim(taban)]
        if (o == 1f) return false
        ek.fontScale = taban.resources.configuration.fontScale * o
        return true
    }

    /**
     * attachBaseContext içinde, super'den hemen sonra. Yalnız fontScale değişir; gece kipi vb. sistemde kalır.
     * DİKKAT: applyOverrideConfiguration ekran başına bir kez çağrılabilir (ikincisi açılışta çökertir).
     * Ekran bunu başka iş için de çağırıyorsa uygula yerine ekle kullan.
     * AppCompatActivity'de super'den ÖNCE çağır: AppCompat super içinde kaynakları okuyabilir.
     * Başaramazsa uygulama çökmez, yazı normal kalır.
     */
    fun uygula(a: Activity, taban: Context) {
        val ek = Configuration()
        if (!ekle(taban, ek)) return
        try {
            a.applyOverrideConfiguration(ek)
        } catch (_: IllegalStateException) {
        }
    }

    /** Eski bir yazı ayarından taşımak için: daha önce seçim kaydedilmiş mi? */
    fun kayitVar(c: Context): Boolean = tercih(c).contains("boy")
}
