package tr.cafer.ortak

import kotlin.math.pow

/** Opak sRGB renklerinde WCAG metin karşıtlığı. */
object CaferKontrast {
    private fun parlaklik(renk: Int): Double {
        fun kanal(k: Int): Double {
            val s = k / 255.0
            return if (s <= 0.04045) s / 12.92 else ((s + 0.055) / 1.055).pow(2.4)
        }
        return 0.2126 * kanal((renk shr 16) and 255) +
            0.7152 * kanal((renk shr 8) and 255) + 0.0722 * kanal(renk and 255)
    }

    fun oran(a: Int, b: Int): Double {
        val x = parlaklik(a)
        val y = parlaklik(b)
        return (maxOf(x, y) + 0.05) / (minOf(x, y) + 0.05)
    }

    /** İstenen yazı okunuyorsa koru; aksi halde siyah/beyazdan daha okunur olanı seç. */
    fun yazi(zemin: Int, tercih: Int): Int {
        if (oran(zemin, tercih) >= 4.5) return tercih
        val siyah = 0xFF000000.toInt()
        val beyaz = 0xFFFFFFFF.toInt()
        return if (oran(zemin, siyah) >= oran(zemin, beyaz)) siyah else beyaz
    }
}
