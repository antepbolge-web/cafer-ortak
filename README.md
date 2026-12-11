# cafer-ortak

Cafer Ailesi uygulamalarının ortak parçaları. **Ana kopya burasıdır**; uygulamalar derlenirken bu depoyu indirir, kendi içlerinde kopya tutmaz.

| Klasör | İçerik | Kullanan |
|---|---|---|
| `kotlin/tr/cafer/ortak/` | CaferAyar2, CaferSurum, CaferYazi, CaferHakkinda, CaferCokme, CaferTasarim (iOS, macOS, Material, Windows 11 tasarımları) | Kotlin APK'lar (`import tr.cafer.ortak.*`) |
| `web/` | cafer-ayar2.js/.css, cafer-tema.js, cafer-yazi.js, cafer-surum.js, cafer-ayar.js | WebView APK'lar ve Electron EXE'ler |
| `test/` | kontrast.js, kalinti-tara.js, ayar2-dene.js | yayın öncesi denetimler |

## Bir uygulamaya bağlamak (Kotlin)

1. İş akışında derlemeden önce: `git clone --depth 1 https://github.com/antepbolge-web/cafer-ortak.git ortak`
2. `app/build.gradle.kts` içinde `android { sourceSets["main"].java.srcDir(ortakKotlin) }`
3. Uygulamadaki eski `Cafer*.kt` kopyalarını sil, kullanan dosyalara `import tr.cafer.ortak.*` ekle.

Bu depodaki bir değişiklik, her uygulamaya o uygulamanın **bir sonraki derlemesinde** gider.