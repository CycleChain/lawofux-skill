# Kapsayıcı tasarım, bilişsel erişilebilirlik ve mobil ergonomi

**Kapsam ve kanıt notu:** Bu dosya, [arayüz uygulama rehberindeki WCAG kontrollerini](interface-playbook.md#erişilebilirliği-ayrıca-doğrula) bilişsel erişilebilirlik, yaşlanma/nöroçeşitlilik, mobil dokunmatik ergonomi ve yerelleştirme/RTL kurallarıyla tamamlar. Normatif WCAG 2.2 ölçütleri, platform tasarım rehberleri ve saha gözlemleri birbirinden ayrı tutulur. Tüm yeni kaynakların doğrulanan erişim düzeyi [kaynak kaydında](sources-and-evidence.md#bilişsel-erişilebilirlik-mobil-ergonomi-ve-ux-ölçüm-kaynakları) belgelenmiştir.

## Bölüm dizini

1. [Bilişsel erişilebilirlik (W3C COGA)](#bilişsel-erişilebilirlik-w3c-coga)
2. [Yaşlanma, düşük okuryazarlık ve nöroçeşitlilik kontrolleri](#yaşlanma-düşük-okuryazarlık-ve-nöroçeşitlilik-kontrolleri)
3. [Mobil ergonomi ve dokunmatik hedef sınırları](#mobil-ergonomi-ve-dokunmatik-hedef-sınırları)
4. [Yerelleştirme, RTL ve Türkçe metin genişlemesi](#yerelleştirme-rtl-ve-türkçe-metin-genişlemesi)

## Bilişsel erişilebilirlik (W3C COGA)

[W3C COGA — Making Content Usable for People with Cognitive and Learning Disabilities](https://www.w3.org/TR/coga-usable/) (W3C Working Group Note, 29 Nisan 2021), bilişsel ve öğrenme farklılığı olan kullanıcılar için **tamamlayıcı tasarım rehberidir**. **Kritik ayrım:** Bu belge bir **W3C Group Note**'tur; normatif **WCAG 2.2** uygunluğunun yerine geçmez, ancak tek başına WCAG kontrolünün kapsayamadığı bilişsel sürtünmeleri görünür kılar.

| COGA hedefi | Somut denetim ve tasarım kuralı |
| --- | --- |
| 1. Amaç ve öngörülebilir yapı | Her ekranın ve denetimin işlevini ilk bakışta açıkla; gezinme düzenini, buton rollerini ve simge anlamlarını akış boyunca sabit tut. |
| 2. Bulunabilirlik ve açık yönlendirme | Uzun içeriği anlamlı başlıklarla böl; kullanıcıyı tek yola hapsetmeden açık menü, kırıntı izi ve yazım hatasına toleranslı arama sun. |
| 3. Yalın dil ve anlaşılır içerik | Gereksiz teknik jargon, çift olumsuzlama ve açıklanmamış kısaltmadan kaçın; oran veya matematik kavramını somut örnekle destekle. |
| 4. Hata önleme ve kurtarma | Veri biçimini baştan açıkla, geri döndürülemez eylemden önce özet/onay ve geri alma sun; hatayı suçlamayan somut düzeltme adımıyla yaz. |
| 5. Odaklanma ve dikkat kontrolü | Otomatik açılan pencere, yanıp sönen uyarı, arka plan hareketi ve eşzamanlı bildirimleri sınırla; dikkat dağıtıcıları kapatılabilir kıl. |
| 6. Belleğe dayalı olmayan görevler | Kullanıcının önceki ekrandan kod, numara veya uzun kural ezberleyip aktarmasını zorunlu kılma; özet ve önceki girdileri görünür tut. |
| 7. Erişilebilir yardım ve destek | Yardım, insan desteğine ulaşma ve geri bildirim yolunu her ekranda tutarlı yerde tut; bağlama duyarlı kısa açıklama sağla. |
| 8. Uyarlama ve kişiselleştirme | Tarayıcı/sistem yazı boyutu, kontrast, hareket azaltma ve otomatik doldurma tercihlerini engelleme; kullanıcının destek araçlarına izin ver. |

### COGA hızlı denetim soruları

- **Zaman aşımı ve taslak koruması:** Oturum veya form zaman aşımı kaçınılmazsa kullanıcı önceden uyarılıyor, süreyi uzatabiliyor ve kesintide taslak güvenli kapsamda korunuyor mu? Süre dolunca doldurulmuş formu sessizce sıfırlama.
- **Hatırlama ve transkripsiyon yükü:** Kullanıcı önceki ekrandaki tutarı, adres kodunu veya koşulu aklında tutmak zorunda mı? Çok adımlı akışta kalıcı özet sun.
- **Etiket–eylem tutarlılığı:** Benzer görünen iki kontrol farklı yan etkiler üretiyor mu? Yıkıcı ve geri döndürülemez adımlar açıkça ayrılıyor mu?
- **Yardım erişimi:** Kullanıcı hata aldığında veya tereddüt ettiğinde akıştan kopmadan yalın dilde yardım veya insan desteği yoluna ulaşabiliyor mu?

## Yaşlanma, düşük okuryazarlık ve nöroçeşitlilik kontrolleri

Yaşlanma, düşük metin/dijital okuryazarlığı ve nöroçeşitlilik (DEHB, disleksi, otizm vb.) tek tip bir kullanıcı profili değildir; yine de aşağıdaki kontroller kırılgan kullanıcıları dışlayan en sık engelleri yakalar:

| Bariyer alanı | Somut denetim kuralı | İlgili kaynak / ölçüt |
| --- | --- | --- |
| Okuma ve metin aralığı | Gövde metninde en az `4.5:1` (büyük metin `3:1`) kontrastı koru; kullanıcı satır, paragraf, harf ve sözcük aralığını artırdığında metin kırpılmasın veya üst üste binmesin. | [WCAG 2.2 AA 1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) |
| Dar ekran ve büyütme | `%200` yazı büyütme (Dynamic Type / tarayıcı yakınlaştırması) ve `320 CSS px` dar genişlikte bilgi/işlev kaybı ve yatay kaydırma olmadan yeniden akış sağla. | [WCAG 2.2 AA 1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) |
| Motor hassasiyet ve sürükleme | İnce sürükle-bırak veya kaydırıcı hareketine zorlama; her sürükleme işlevi için tek dokunuş/tıklama alternatifi ve yeterli hedef aralığı sağla. | [WCAG 2.2 AA 2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) |
| Zaman baskısı ve kaygı | Yapay geri sayım veya kısa oturum süreleriyle acele ettirme; zorunlu süre sınırı varsa kapatma, ayarlama veya uzatma yolu ver. | [WCAG 2.2 A 2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) |
| Yoğun metin duvarı | Uzun blokları kısa cümlelere, madde listelerine ve açık alt başlıklara böl; ücret, iptal veya son tarih koşulunu hukuki metne gömme. | [W3C COGA](https://www.w3.org/TR/coga-usable/) (Objective 3) |
| Hareket ve dikkat dağınıklığı | `prefers-reduced-motion` etkinse paralaks, yakınlaştırma ve tekrarlayan geçişleri kapat; otomatik oynayan medya/bildirimleri durdurulabilir kıl. | [WCAG 2.2 AAA 2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) |
| Bilişsel kimlik doğrulama | Mevcut hesaba girişte ezbere parola, bulmaca veya transkripsiyon dayatma; parola yöneticisi, yapıştırma ve mümkünse geçiş anahtarı (passkey) destekle. | [WCAG 2.2 AA 3.3.8 Accessible Authentication](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html) |

- **Kanıt sınırı:** Bu kontroller erişilebilirlik incelemesini hızlandırır; ancak yardımcı teknoloji kullanan, yaşlı veya bilişsel farklılığı olan gerçek kullanıcılarla yapılan testin yerini tutmaz.

## Mobil ergonomi ve dokunmatik hedef sınırları

### Normatif standart ile platform rehberi ayrımı

Dokunmatik hedef boyutlarını tek bir sayıya indirgeme; normatif web erişilebilirlik tabanı ile platform tasarım rehberlerini ayrı adlandır:

| Kaynak | Tür | Minimum hedef ölçüsü | Denetim notu |
| --- | --- | --- | --- |
| [WCAG 2.2 AA — 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) | Normatif web standardı | `24×24 CSS px` (veya aralık/satır içi istisnaları) | Web uyumluluğu için asgari tabandır; konforlu parmak ergonomisi garantisi değildir. |
| [WCAG 2.2 AAA — 2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) | Gelişmiş web standardı | `44×44 CSS px` (istisnalarla) | Dokunma ağırlıklı ürünlerde güçlü tasarım hedefidir; AA zorunluluğu diye sunma. |
| [Apple HIG — Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) | Platform tasarım rehberi | `44×44 pt` (iOS, iPadOS, watchOS) | Görsel ikon küçük olsa bile etkileşimli vuruş alanını en az `44×44 pt` tut. |
| [Android Developers](https://developer.android.com/guide/topics/ui/accessibility/apps) / [Material 3](https://m3.material.io/foundations/designing/structure) | Platform tasarım rehberi | `48×48 dp` | `24×24 dp` görsel ikonu dolgu (padding) ile en az `48×48 dp` dokunma alanına genişlet. |

- **FFitts Law bağlantısı:** [Klasik yasaların modern HCI sınırlarında](hci-research-and-ai-ux.md#klasik-yasaların-modern-hci-sınırları) açıklandığı gibi parmak dokunuşu mesafeden bağımsız bir **mutlak hassasiyet tabanı** taşır. Hedefi küçültüp “mesafe kısa, sorun olmaz” varsayımı yapma; yaşlı, çocuk veya hareket hâlindeki segmentlerde dokunma hatasını gerçek cihazda doğrula.
- **Mobil etkileşim kontrolleri:** Görsel sınır ile dokunma alanını (hit-slop/padding) ayır; bitişik küçük hedefler arasına yanlış dokunmayı önleyen boşluk koy; sanal klavye açıldığında birincil eylemin ve aktif hata mesajının örtülmediğini kontrol et.

### Tek el tutuşu ve başparmak bölgesi (Thumb-Zone) kanıtı

**Steven Hoober**'ın saha gözlemleri ([UXmatters, 2013](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php), 1.333 gözlem: **%49 tek el**, **%36 destekli/cradled**, **%15 iki el**; [UXmatters, 2017](https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php): **%75 tek başparmakla dokunur**, `<%50` tek elle tutar), mobilde rahat dokunma erişiminin ekranın alt-orta bölgesinde yoğunlaştığını gösterir.

- **Epistemik sınır:** Bu bulgular kontrollü fizik yasası değil, **saha gözlemidir**; Hoober'ın da vurguladığı gibi kullanıcılar görev sırasında el ve tutuş biçimini sıkça değiştirir. Buradan “ekranın üstüne hiçbir kontrol koyma” gibi katı bir dogma üretme.
- **Uygulama kuralları:**
  - Sık tekrarlanan ve birincil eylemleri (ana navigasyon, oluştur, gönder, filtrele) tutuş değiştirmeden erişilen alt/orta bölgede konumlandır; üst alanı başlık, geri dönüş ve seyrek ikincil işlemlere ayır.
  - Yıkıcı eylemleri (sil, iptal et, çıkış yap) birincil eylemden fiziksel olarak ayır; bitişik yerleştirme ve yanlış dokunmaya karşı onay veya geri alma ekle.
  - Alt ve yan kenarlardaki hedefleri işletim sisteminin geri kaydırma ve ana ekran çubuğu hareketleriyle çakışmayacak güvenli boşlukla (`safe-area-inset`) yerleştir.

## Yerelleştirme, RTL ve Türkçe metin genişlemesi

Çok dilli ve Türkçe arayüzlerde yalnızca metin çevirmek yetmez; yerleşim, sıralama, sayı biçimi ve yönlülük ayrı kontrol edilmelidir:

| Kontrol alanı | Risk ve tasarım kuralı | Dayanak / örnek |
| --- | --- | --- |
| **Metin genişlemesi** | Almanca, Türkçe ve Fince etiketler İngilizceye göre tipik olarak **%30–%50** uzundur; 10 karakter ve altı kısa etiketlerde genişleme **%200–%300**'e çıkabilir. Sabit piksel genişlikli buton, sekme ve rozetlerden kaçın; satır sarma ve gerçek uzun çevirilerle taşma testi yap. | [W3C i18n — Text size in translation](https://www.w3.org/International/articles/article-text-size) |
| **Türkçe `İ/i/I/ı` harf katlama** | Yerel ayarsız `toLowerCase()` / `toUpperCase()` kullanımı `İstanbul → i̇stanbul` veya `I → i` eşleşme hataları üreterek arama, filtre, etiket ve giriş akışlarını sessizce bozar. Türkçe metinde yerel duyarlı dönüşüm (`toLocaleLowerCase('tr-TR')`) ve sıralama (`Intl.Collator('tr')`) kullan. | [Unicode FAQ — Case Mapping](https://www.unicode.org/faq/casemap_charprop.html) |
| **Tarih, sayı ve para birimi** | `1.234,56` (Türkçe) ile `1,234.56` (İngilizce) ve `GG.AA.YYYY` ile `AA/GG/YYYY` biçimlerini yerel bağlam olmadan sessizce dönüştürme. Görüntülemede `Intl.NumberFormat` / `Intl.DateTimeFormat` kullan; para birimini açık yaz (`₺` / `TRY`). | Biçim belirsizliği hatalı ödeme/tutar üretir. |
| **Ad, telefon ve adres kalıpları** | Birden fazla ad/soyad, Türkçe karakterler, uluslararası telefon ön ekleri ve posta kodu biçimlerini reddeden katı düzenli ifadelerden (regex) kaçın. | Yerel dışı doğrulama meşru kullanıcıyı engeller. |
| **RTL yapı ve CSS** | Kök/bölüm yönünü HTML `dir="rtl"` ile tanımla; `left`/`right` yerine mantıksal CSS özellikleri (`margin-inline-start`, `padding-inline-end`, `text-align: start`) kullan. | [W3C i18n — qa-html-dir](https://www.w3.org/International/questions/qa-html-dir) |

### RTL ikon ve içerik aynalama kuralları

[Apple HIG — Right to Left](https://developer.apple.com/design/human-interface-guidelines/right-to-left) ve [Material 3 — Bidirectionality & RTL](https://m3.material.io/foundations/layout/bidirectionality-rtl) rehberlerine göre tüm görseller körü körüne çevrilmez:

- **Aynala:** Okuma sırasına veya ilerleme yönüne bağlı yerleşim ve ikonlar — geri/ileri okları, adım çubuğu yönü, liste ve metin hizalaması, gezinme çekmecesi tarafı.
- **Aynalama:** Evrensel fiziksel nesneler, medya bant yönü ve sol-sağ okunan kodlar — saat ikonları, medya oynatma kontrolleri (oynat, ileri/geri sar), marka logoları, telefon numaraları ve IBAN/kod dizileri.

### Kapsayıcılık ve mobil denetim çıkış kapısı

Bir mobil veya çok dilli akışı kapatmadan önce şu beş somut doğrulamayı kontrol et; çalıştırmadığın maddeyi **doğrulanamadı** olarak işaretle:

1. **Yakınlaştırma ve metin aralığı:** `%200` yazı büyütme ve `320 CSS px` dar ekranda kesilme, taşma veya yatay kaydırma yok.
2. **Dokunma ve sanal klavye:** Gerçek cihazda (veya dokunma simülasyonu + klavye görünümünde) tüm temel hedefler platform sınırını (`44 pt` / `48 dp`) karşılıyor; klavye açılınca aktif alan ve birincil eylem görünür kalıyor.
3. **Bilişsel kurtarma ve hareket:** Hata veya oturum kesintisinde geçerli girdiler korunuyor; `prefers-reduced-motion` etkinleştirildiğinde gereksiz animasyon duruyor; girişte şifre yöneticisi ve yapıştırma çalışıyor.
4. **Türkçe ve uzun metin stresi:** Uzun Türkçe/Almanca etiketler sabit genişlikten taşmıyor; `İ/i/I/ı` içeren arama ve sıralama doğru eşleşiyor; sayı ve tarih yerel biçimi tutarlı.
5. **RTL bütünlüğü (destekleniyorsa):** `dir="rtl"` altında gezinme ve yönlü oklar aynalanıyor; saat, medya oynatma tuşları ve sayısal kodlar bozulmuyor.
