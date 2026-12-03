package tr.cafer.ortak
import android.app.Activity
import android.app.AlertDialog
import android.content.Context
import android.content.Intent
import android.os.Build
import java.io.File
import java.io.PrintWriter
import java.io.StringWriter
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Çökme günlüğü (ortak, cafer-ortak deposu; ilk kez Arama Asistanı 1.2.3, telefonda doğrulandı 02.11.2026): yakalanmayan hata
 * uygulamanın kendi klasörüne (cokme.txt) yazılır, bir sonraki açılışta "Paylaş" sorulur. İnternet gerekmez;
 * kayıt yalnızca kullanıcı paylaşırsa çıkar. Öbür Cafer APK'larına paket satırı değiştirilerek aynen kopyalanır.
 */
object CaferCokme {
    private const val DOSYA = "cokme.txt"

    /** Application.onCreate'te bir kez: uygulamanın bütün ekran, widget ve servisleri aynı süreçte olduğundan hepsini kapsar */
    fun kur(c: Context) {
        val u = c.applicationContext
        val onceki = Thread.getDefaultUncaughtExceptionHandler()
        Thread.setDefaultUncaughtExceptionHandler { t, e ->
            try { yaz(u, t, e) } catch (x: Throwable) {}
            // Sistemin kendi işleyicisi "uygulama durdu" der ve süreci kapatır
            if (onceki != null) onceki.uncaughtException(t, e)
            else { android.os.Process.killProcess(android.os.Process.myPid()); System.exit(10) }
        }
    }

    @Suppress("DEPRECATION")
    private fun yaz(c: Context, t: Thread, e: Throwable) {
        val iz = StringWriter().also { e.printStackTrace(PrintWriter(it)) }
        val surum = try {
            val p = c.packageManager.getPackageInfo(c.packageName, 0)
            "${p.versionName} (${if (Build.VERSION.SDK_INT >= 28) p.longVersionCode else p.versionCode.toLong()})"
        } catch (x: Exception) { "?" }
        var metin = "Uygulama: ${c.packageName} $surum\n" +
            "Tarih: ${SimpleDateFormat("dd.MM.yyyy HH:mm:ss", Locale.forLanguageTag("tr-TR")).format(Date())}\n" +
            "Cihaz: ${Build.MANUFACTURER} ${Build.MODEL}, Android ${Build.VERSION.RELEASE} (API ${Build.VERSION.SDK_INT})\n" +
            "İş parçacığı: ${t.name}\n\n$iz"
        if (metin.length > 20000) metin = metin.substring(0, 20000)
        File(c.filesDir, DOSYA).writeText(metin, Charsets.UTF_8)
    }

    /** Sorulmuş son kayıt: Hakkında'dan yeniden paylaşılabilsin diye saklanır (ortak ayar düzeni) */
    private const val SON = "cokme-son.txt"

    /** Açılış ekranı hazır olunca (setContentView sonrası): kayıt varsa bir kez sorar, sonra "son kayıt" yapar */
    fun kontrol(a: Activity) {
        val f = File(a.filesDir, DOSYA)
        if (!f.exists()) return
        val metin = try { f.readText(Charsets.UTF_8) } catch (x: Exception) { f.delete(); return }
        val son = File(a.filesDir, SON)
        son.delete()
        if (!f.renameTo(son)) f.delete()
        AlertDialog.Builder(a)
            .setTitle("Uygulama beklenmedik şekilde kapandı")
            .setMessage("Hata kaydını paylaşırsanız sorunu bulup düzeltebiliriz. Kayıtta sürüm, cihaz bilgisi ve hatanın teknik ayrıntısı var.")
            .setPositiveButton("Paylaş") { _, _ -> paylas(a, metin) }
            .setNegativeButton("Kapat", null)
            .show()
    }

    /** Hakkında bölümü için: son çökme kaydının metni, yoksa null */
    fun sonKayit(c: Context): String? = try {
        File(c.filesDir, SON).takeIf { it.exists() }?.readText(Charsets.UTF_8)
    } catch (x: Exception) { null }

    fun paylas(a: Activity, metin: String) {
        val ad = a.applicationInfo.loadLabel(a.packageManager)
        val i = Intent(Intent.ACTION_SEND).setType("text/plain")
            .putExtra(Intent.EXTRA_SUBJECT, "Çökme kaydı – $ad")
            .putExtra(Intent.EXTRA_TEXT, metin)
        try { a.startActivity(Intent.createChooser(i, "Hata kaydını paylaş")) } catch (x: Exception) {}
    }
}
