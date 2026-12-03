package tr.cafer.ortak
import android.app.Activity
import android.content.Intent
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Build
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.WindowInsets
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

/**
 * Cafer Ailesi ortak "Yeni sürüm var" şeridi (03.11.2026, Cafer Bey seçti: yüzen turkuaz şerit, her uygulamada aynı).
 * Web uygulamalarındaki eşi cafer-surum.js; renkler ve yazılar ikisinde aynı. cafer-ortak deposundan derlemede alınır
 * (minSdk 26 ve üstü). Kullanım: onCreate'te setContentView'dan sonra CaferSurum.denetle(this, "adim").
 * ✕ o sürümü bir daha göstermez; daha yeni sürüm gelince şerit yine çıkar. İnternet yoksa sessiz geçer.
 */
object CaferSurum {
    private const val ADRES = "https://raw.githubusercontent.com/antepbolge-web/cm/main/surum.json"
    private const val ZEMIN = 0xFF0F766E.toInt()
    private const val ALTIN = 0xFFE8B630.toInt()
    private const val ETIKET = "cafer_yeni_surum"

    fun denetle(a: Activity, anahtar: String) {
        Thread {
            try {
                val bag = URL("$ADRES?t=${System.currentTimeMillis()}").openConnection() as HttpURLConnection
                bag.connectTimeout = 8000
                bag.readTimeout = 8000
                bag.useCaches = false
                val metin = try { bag.inputStream.bufferedReader().use { it.readText() } } finally { bag.disconnect() }
                val o = JSONObject(metin).optJSONObject(anahtar) ?: return@Thread
                val kod = o.optLong("code")
                val link = o.optString("link")
                val pi = a.packageManager.getPackageInfo(a.packageName, 0)
                val gizli = a.getSharedPreferences("cafer_surum", Activity.MODE_PRIVATE).getLong("gizli_$anahtar", 0L)
                @Suppress("DEPRECATION")
                val kurulu = if (Build.VERSION.SDK_INT >= 28) pi.longVersionCode else pi.versionCode.toLong()
                if (kod > kurulu && kod != gizli && link.startsWith("https://")) {
                    a.runOnUiThread { if (!a.isFinishing && !a.isDestroyed) ciz(a, anahtar, kod, o.optString("surum"), pi.versionName ?: "", link) }
                }
            } catch (e: Exception) {
                // İnternet yoksa sessiz geç; bir sonraki açılışta yeniden denenir.
            }
        }.start()
    }

    fun ciz(a: Activity, anahtar: String, kod: Long, yeni: String, mevcut: String, link: String) {
        val kok = a.findViewById<ViewGroup>(android.R.id.content) ?: return
        kok.findViewWithTag<View>(ETIKET)?.let { kok.removeView(it) }
        fun dp(v: Int) = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), a.resources.displayMetrics).toInt()
        fun kose(renk: Int, r: Int) = GradientDrawable().apply { setColor(renk); cornerRadius = dp(r).toFloat() }

        val serit = LinearLayout(a).apply {
            tag = ETIKET
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            background = kose(ZEMIN, 14)
            elevation = dp(8).toFloat()
            setPadding(dp(14), dp(8), dp(8), dp(8))
            isClickable = true // alttaki sayfaya dokunma geçmesin
            accessibilityLiveRegion = View.ACCESSIBILITY_LIVE_REGION_POLITE
        }
        val yazi = LinearLayout(a).apply { orientation = LinearLayout.VERTICAL }
        yazi.addView(TextView(a).apply {
            text = "Yeni sürüm var: $yeni"
            setTextColor(0xFFFFFFFF.toInt())
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            typeface = Typeface.DEFAULT_BOLD
        })
        if (mevcut.isNotEmpty()) yazi.addView(TextView(a).apply {
            text = "Sizdeki: $mevcut"
            setTextColor(0xE6FFFFFF.toInt())
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
        })
        serit.addView(yazi, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        serit.addView(TextView(a).apply {
            text = "İndir"
            gravity = Gravity.CENTER
            setTextColor(0xFF111111.toInt())
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            typeface = Typeface.DEFAULT_BOLD
            background = kose(ALTIN, 10)
            minHeight = dp(44)
            setPadding(dp(16), 0, dp(16), 0)
            setOnClickListener {
                try { a.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(link))) } catch (e: Exception) {
                    Toast.makeText(a, "Bağlantı açılamadı", Toast.LENGTH_SHORT).show()
                }
            }
        }, LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(44)).apply { leftMargin = dp(8) })
        serit.addView(TextView(a).apply {
            text = "✕"
            gravity = Gravity.CENTER
            setTextColor(0xFFFFFFFF.toInt())
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f)
            typeface = Typeface.DEFAULT_BOLD
            background = kose(0x2EFFFFFF, 10)
            contentDescription = "Bu sürümü gösterme"
            setOnClickListener {
                a.getSharedPreferences("cafer_surum", Activity.MODE_PRIVATE).edit().putLong("gizli_$anahtar", kod).apply()
                kok.removeView(serit)
            }
        }, LinearLayout.LayoutParams(dp(44), dp(44)).apply { leftMargin = dp(8) })

        // Üstte, kenarlardan 8 dp içeride, durum çubuğunun altında yüzer (edge-to-edge sayfalarda da)
        val ic = a.window.decorView.rootWindowInsets
        @Suppress("DEPRECATION")
        val cubuk = if (ic == null) 0 else if (Build.VERSION.SDK_INT >= 30) ic.getInsets(WindowInsets.Type.statusBars()).top else ic.systemWindowInsetTop
        val yer = IntArray(2).also { kok.getLocationOnScreen(it) }
        val ust = (cubuk - yer[1]).coerceAtLeast(0) // içerik zaten çubuğun altında başlıyorsa ekleme
        val lp = FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.TOP).apply {
            setMargins(dp(8), ust + dp(8), dp(8), 0)
        }
        if (kok is FrameLayout) kok.addView(serit, lp) else kok.addView(serit, ViewGroup.MarginLayoutParams(lp))
    }
}
