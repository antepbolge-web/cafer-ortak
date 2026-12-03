package tr.cafer.ortak
import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.widget.Toast
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

/**
 * Cafer Ailesi ortak ayar düzeni, HAKKINDA bölümü (04.11.2026; pilot Cafer Adım 1.0.6). Ayar ekranı olmayan uygulamalar
 * ◐ penceresinden goster() ile açar; ayar ekranı olanlar satırlarını kendi çizer, surumSor() ve surumYazi() kullanır.
 * cafer-ortak deposundan derlemede alınır, uygulamaya kopyalanmaz. Web eşi cafer-ayar.js; yazılar ikisinde aynı tutulur.
 */
object CaferHakkinda {
    private const val ADRES = "https://raw.githubusercontent.com/antepbolge-web/cm/main/surum.json"

    @Suppress("DEPRECATION")
    private fun kod(a: Activity): Long {
        val p = a.packageManager.getPackageInfo(a.packageName, 0)
        return if (Build.VERSION.SDK_INT >= 28) p.longVersionCode else p.versionCode.toLong()
    }

    fun surumYazi(a: Activity): String = a.packageManager.getPackageInfo(a.packageName, 0).versionName ?: ""

    /** anahtar = cm/surum.json kaydı */
    fun goster(a: Activity, anahtar: String) {
        val cokme = CaferCokme.sonKayit(a)
        val d = AlertDialog.Builder(a)
            .setTitle("Hakkında")
            .setMessage("Sürüm: ${surumYazi(a)}\n" + (if (cokme == null) "Çökme kaydı: Yok\n" else "") + "\nCafer Ailesi · ${a.packageName}")
            .setPositiveButton("Yeni sürüm var mı?") { _, _ -> surumSor(a, anahtar) }
            .setNegativeButton("Kapat", null)
        if (cokme != null) d.setNeutralButton("Çökme kaydını paylaş") { _, _ -> CaferCokme.paylas(a, cokme) }
        d.show()
    }

    /** surum.json'u şimdi okur, sonucu pencerede söyler: yeni sürüm + İndir / en son sürüm / internet yok */
    fun surumSor(a: Activity, anahtar: String) {
        Toast.makeText(a, "Denetleniyor…", Toast.LENGTH_SHORT).show()
        Thread {
            val o = try {
                val bag = URL("$ADRES?t=${System.currentTimeMillis()}").openConnection() as HttpURLConnection
                bag.connectTimeout = 8000
                bag.readTimeout = 8000
                bag.useCaches = false
                JSONObject(bag.inputStream.bufferedReader().use { it.readText() }).optJSONObject(anahtar)
            } catch (e: Exception) { null }
            a.runOnUiThread {
                if (a.isFinishing || a.isDestroyed) return@runOnUiThread
                val mevcut = surumYazi(a)
                val d = AlertDialog.Builder(a).setNegativeButton("Kapat", null)
                when {
                    o == null -> d.setTitle("Denetlenemedi").setMessage("İnternete bağlanılamadı. Bağlantınızı kontrol edip yeniden deneyin.")
                    o.optLong("code") > kod(a) -> {
                        d.setTitle("Yeni sürüm var: ${o.optString("surum")}").setMessage("Sizdeki: $mevcut")
                        val link = o.optString("link")
                        if (link.startsWith("https://")) d.setPositiveButton("İndir") { _, _ ->
                            try { a.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(link))) } catch (x: Exception) {}
                        }
                    }
                    else -> d.setTitle("En son sürüm kurulu: $mevcut")
                }
                d.show()
            }
        }.start()
    }
}
