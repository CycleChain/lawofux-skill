# Arayüz uygulama ve doğrulama rehberi

Bu dosyayı somut ekran, akış, bileşen veya kod üretirken aç. Ürün örnekleri, ölçüm planları ve kabul ölçütleri bu skill için hazırlanmış özgün tasarım sentezidir. Sayısal standartları bağlı resmî kaynaklardan ayır; önerilen bir tasarım tercihini evrensel psikoloji yasası olarak sunma.

## İçindekiler

1. [Çalışma biçimini seç](#çalışma-biçimini-seç)
2. [Ürün örüntüleri](#ürün-örüntüleri)
3. [Durumları tasarla](#durumları-tasarla)
4. [Erişilebilirliği ayrıca doğrula](#erişilebilirliği-ayrıca-doğrula)
5. [Dil, içerik ve tasarım sistemi](#dil-içerik-ve-tasarım-sistemi)
6. [Hız ve geri bildirim](#hız-ve-geri-bildirim)
7. [Ölçüm planı](#ölçüm-planı)
8. [Geliştiriciye aktar](#geliştiriciye-aktar)
9. [Örnek bulgu](#örnek-bulgu)

## Çalışma biçimini seç

| Girdi / istek | Yap | Sınırı koru |
| --- | --- | --- |
| Ekran görüntüsü | Hiyerarşi, metin, gruplama, görünür durum ve olası görev sorunlarını değerlendir. | Etkileşimi, ölçüleri veya kullanım performansını test etmiş gibi konuşma. |
| Canlı sayfa / prototip | Ana görevi ve ilgili hata/geri dönüş yolunu gerçekten izle; gözlenen davranışı kaydet. | Salt okumayla iş sonucunu etkileyen eylemleri birbirinden ayır; verilen yetki içinde kal. |
| Kod deposu | Mevcut bileşenleri, stilleri, erişilebilirlik ilişkilerini ve durum yönetimini incele. | Çalıştırılmamış kodu çalışma zamanı doğrulaması sayma; mevcut tasarım sistemini koru. |
| Yeni ürün fikri | Görev modeli, temel akış, bilgi mimarisi ve durumları tanımla; talep edilen tasarımı üret. | Varsayımsal persona ve dönüşüm oranlarını araştırma sonucu diye sunma. |
| Küçük iyileştirme | İlgili mekanizmayı ve en küçük tutarlı değişikliği seç; yerinde kontrol et. | Küçük değişiklik için gereksiz büyük araştırma veya tam yeniden tasarım başlatma. |
| Kapsamlı denetim | 30 ilkeyi ilgili/destekleyici/uygulanamaz/veri yetersiz olarak tara; görev bazlı bulguları birleştir. | Aynı sorunu beş ilkeye bağlayıp beş ayrı sorun olarak sayma. |

Başlamadan kısa bir çalışma özeti oluştur: kullanıcı, amaç, başlangıç, başarı durumu, kritik başarısızlık, cihaz, mevcut kanıt, varsayım ve kısıt. Bunu görevin boyutuna göre bir paragraf veya küçük tablo olarak tut.

## Ürün örüntüleri

### 1. Form, kayıt ve giriş

**İlkeler:** Cognitive Load, Proximity, Postel, Tesler, Working Memory.

- Alanları kullanıcı açısından anlamlı bölümlere ayır; kalıcı etiket ve gerektiğinde kısa örnek kullan. Placeholder'ı tek açıklama hâline getirme.
- Zorunlu bilgiyi ve gerekçesini açıkla. Aynı işlemde daha önce verilen veriyi yeniden istemeden önce tekrar kullanım imkânını değerlendir.
- Hata mesajını ilgili alanla ilişkilendir; hatada diğer geçerli girdileri koru. Gereksiz yere yazarken hata üretme.
- Biçim normalizasyonunda anlamı koru. Tarih, para, telefon ve ülke kodunda sessiz varsayım yapma; parolayı habersiz dönüştürme.

**Doğrula:** alan bazlı hata, gereksiz ret, düzeltme başarısı, tamamlanma ve geri dönüşte veri korunması. Şifre yöneticisi, yapıştırma ve klavyeyi ayrı kontrol et. İstemci doğrulaması sunucu doğrulamasının yerini almaz.

### 2. Navigasyon, arama ve filtre

**İlkeler:** Jakob, Mental Model, Hick, Choice Overload, Selective Attention.

- Etiketleri iç organizasyon şemasına göre değil kullanıcının aradığı işe göre yaz. Hiyerarşiyi gerçek bulma göreviyle değerlendir.
- Sorguyu, etkin filtreyi, sonuç sayısını ve sıralamayı görünür tut; tek filtreyi ve tüm filtreleri kaldırmayı anlaşılır yap.
- Sonuç yoksa nedeni ve işe yarayan düzeltmeyi göster. Sorguyu silip kullanıcıyı başa döndürme.
- Geri navigasyonda seçim ve bağlamı koru; arama önerisinin neyi arayacağını anlaşılır kıl.

**Doğrula:** ilk doğru seçim, hedefi bulma, yanlış kategori, sonuçsuz sorgu sonrası kurtarma. Çok sonuç veya çok menü maddesini tek başına başarısızlık sayma.

### 3. Fiyat tablosu ve checkout

**İlkeler:** Choice Overload, Hick, Working Memory, Tesler, Peak-End.

- Paketleri ortak özellik sırası, aynı dönem/birim ve açıklanan farklarla karşılaştır. “Önerilen” etiketi kullanılıyorsa önerinin ölçütünü göster.
- Toplamı, tekrar eden ücreti, kapsamı ve zorunlu koşulu karar noktasında görünür tut. Kaldırılmış seçenekle azalmış yükü karıştırma.
- Adres tekrarını azalt; farklı fatura/teslimat adresi gibi gerçek ihtiyaçlara kontrol bırak.
- Sonuç belirsizse tekrar ödeme çağrısından önce işlemin durumunu açıklığa kavuştur; başarıyı sunucudan doğrulanan duruma bağla.
- Gizli ücret, ön seçili pahalı paket, gerçek olmayan geri sayım, utandıran ret metni (confirmshaming) ve zorlaştırılmış iptal için [aldatıcı tasarım protokolünü](hci-research-and-ai-ux.md#deceptive-design-dark-patterns-audit-protocol) kontrol et.

**Doğrula:** doğru paket seçimi, maliyetin anlaşılması, vazgeçme gerekçesi, hatadan kurtarma ve yanlış/tekrar işlem. Daha yüksek dönüşümü tek başına iyi deneyim sayma.

### 4. Dashboard, tablo ve yönetim paneli

**İlkeler:** Chunking, Common Region, Similarity, Fitts, Pareto.

- Önce kullanıcının vereceği kararı belirle; metrik, birim, zaman aralığı ve veri güncelliğini bu karara göre göster.
- Satır eylemini ilgili kayıtla ilişkilendir. Toplu işlemde seçili kayıt sayısını ve kapsamını açıkla.
- Sütunları gereksiz yere kartlara ayırmadan karşılaştırmayı koru; uzman kullanıcıya gereken yoğunluğu sırf daha seyrek görünüm için kaldırma.
- Yıkıcı eylemi kolay tetiklenen ana eylemle karıştırma; düşük riskli işlemde mümkünse geri alma sağla.

**Doğrula:** yanlış kayıtta işlem, karşılaştırma doğruluğu, filtre sonrası seçim kapsamı, hedefleme hatası ve işin toplam süresi.

### 5. Onboarding ve uzun görevler

**İlkeler:** Paradox of the Active User, Goal-Gradient, Flow, Zeigarnik, Working Memory.

- İlk gerçek başarıya gerekli en az öğrenmeyle ulaşılmasını sağla; sonraki rehberliği ilgili ana taşı.
- Turu atlama, yardımı tekrar bulma, taslağı kaydetme ve devam etme yollarını tasarla.
- Tamamlanan/kalan işi doğru göster; bilinmeyen süre için uydurma yüzde verme. Gerçek dışı başlangıç ilerlemesini teşvik mekanizması diye ekleme.
- Bitişte neyin kaydedildiğini ve neyin hâlâ yapılmadığını açıklığa kavuştur.

**Doğrula:** turu atlayan kullanıcının başarısı, ilk değerli sonuca ulaşma, kesinti sonrası doğru devam, veri kaybı ve yardım ihtiyacı. Zeigarnik adına tamamlanma artışı garanti etme.

### 6. İçerik, haber ve landing sayfası

**İlkeler:** Selective Attention, Chunking, Aesthetic-Usability, Von Restorff, Serial Position.

- İçerik başlığı, kaynak, tarih ve ilgili eylem arasında açık hiyerarşi kur; içeriği reklamla karıştırma.
- Uzun içeriği anlamlı başlıklarla tara; özetin karar vermek için yeterli olup olmadığını gerçek içerikle sınayarak detay erişimini koru.
- Birincil hedefi belirt; tüm alanları aynı anda animasyon, büyük buton veya zıt renkle vurgulama.
- Medya oynatma ve okuma sürekliliğinde kontrolü kullanıcıya bırak; beklenmedik ses ve yer değiştirmeleri önle.

**Doğrula:** ana mesajı anlama, istenen bilgiyi bulma, kaynak/tarih farkındalığı ve yanlış eylem. Sayfada geçirilen süreyi otomatik olarak başarı sayma.

### 7. Masaüstü launcher ve güncelleyici

**İlkeler:** Doherty, Mental Model, Fitts, Peak-End, Flow.

- Hazır, indiriliyor, doğrulanıyor, kuruluyor, hata ve başlatılıyor durumlarını ayır; tek belirsiz “yükleniyor” mesajına indirgeme.
- İndirilen veri ile toplam iş yüzdesini ayır. Süre bilinmiyorsa aşama adı ve dürüst durum göster; yüzdeyi tahminle tamamlanmış gibi sunma.
- Ana eylemin mevcut duruma uygun olmasını sağla; devre dışıysa nedenini görünür yaz. Çift başlatma ve tekrar indirme davranışını yönet.
- Yeniden deneme, güvenli iptal ve tanılama ayrıntısını kullanıcının anlayacağı açıklamayla sun; teknik logu ana akışa taşırma.

**Doğrula:** bağlantı kesilmesi, yetersiz disk, yarım indirme, yeniden açma ve gerçek başlatma sonucu. Yerel uygulamalarda platformun klavye ve erişilebilirlik API'lerini ayrıca kontrol et; web ölçütünü otomatik yerel uyumluluk sertifikası sayma.

### 8. Asistan, otomasyon ve AI/ajan arayüzleri

**İlkeler ve çerçeveler:** Mental Model, Tesler, Postel, Cognitive Load, Peak-End; [AI ve otonom ajan rehberi](hci-research-and-ai-ux.md#human-ai-and-autonomous-agent-interfaces).

- **Rol, köken ve durum ayrımı:** Kullanıcının AI/ajanla etkileşime girdiğini, üretilen veri ile getirilen/doğrulanan kaynağın farkını (provenance) ve `taslak → öneri → çalışıyor → tamamlandı` durumlarını ayır. Gerçekleşmeyen eylemi başarılı gösterme.
- **Aşırı güven (overreliance) ve doğrulama maliyeti:** Uzun, akıcı ama doğrulanması zor açıklamalar aşırı güveni azaltmaz. Açıklamayı kaynağa atlayan alıntı, fark görünümü (diff) veya somut veri bağlantısı olarak kur; yüksek riskli kararlarda orantılı bilişsel zorlama (önce kullanıcı seçimi veya onay kapısı) ekle ve öznel memnuniyet ödünleşimini izle.
- **Otonomi kontrol noktaları ve kurtarma:** Tam yetki devri ile tam manuel çalışma arasında ara kontrol düzeyi sun. Dış etkili veya geri döndürülemez eylemlerden önce duraklatma/onay kapısı, güvenilir durdurma, temiz insan devralması ve kapsamlı geri alma sağla; kullanıcının düzeltmesini koru.
- **Zaman içi kayma ve sohbet yorgunluğu:** Kalıcı bellek/tercihleri ve devredilen yetkileri görünür ve sıfırlanabilir tut. Uzun görevleri sonsuz `yaz → oku → yeniden yaz` döngüsüne hapsetme; bağlam sabitleme, kapsam daraltma ve doğrudan düzenleme kontrolleri sun.
- **Diyalog karanlık örüntüleri:** Dalkavuk doğrulama (sycophancy), yapay otorite tonu, gereksiz uzatma (interaction padding), örtük profilleme ve gizli marka kayırmasını denetle.
- **Üretken arayüzlerde tasarım sistemi uyumu:** Ajan dinamik UI üretiyorsa serbest biçimli kod yerine şema ve doğrulanmış bileşen kütüphanesiyle sınırlandırılmış üretimi tercih et.

**Doğrula:** yanlış AI önerisini/otomasyonu fark etme (uygun güven kalibrasyonu), hem optimal hem alt-optimal AI performansında görev başarısı, müdahale/durdurma hızı, kurtarma ve toplam kullanıcı emeği. Metnin akıcı görünmesini doğruluk kanıtı sayma.

## Durumları tasarla

| Durum | Kullanıcının bilmesi gereken | Kabul koşulu örneği |
| --- | --- | --- |
| İlk kullanım | Bu alan ne işe yarar, nasıl başlarım? | Gerçek ilk görev ve yardım yolu bulunabilir. |
| Boş | Henüz kayıt mı yok, filtre mi engelliyor? | Sıfır veri ile sıfır arama sonucu ayırt edilir. |
| Yükleme | İşlem alındı mı, ne sürüyor? | Doğru geri bildirim vardır; gereksiz tekrar işlem önlenir. |
| Kısmi başarı | Hangi bölüm tamamlandı? | Başarısız bölüm için tekrar yolu diğer sonucu bozmaz. |
| Alan hatası | Neresi yanlış, nasıl düzeltebilirim? | Alan ve açıklama ilişkilidir; geçerli girdiler korunur. |
| Ağ/servis hatası | Sonuç belirsiz mi, veri korundu mu? | Kullanıcı tekrarın etkisini anlayabilir ve kurtarma yoluna erişebilir. |
| Yetki kısıtı | Neyi yapamıyorum, meşru alternatif ne? | Yetkisiz işlem yapılmaz; varsa erişim talebi veya alternatif görünür. |
| Başarı | Ne oldu, sonuç nerede? | Mesaj gerçek işlem durumunu yansıtır ve gerektiğinde kalıcı kanıt sunar. |
| İptal/geri alma | Neyi kaybederim, ne korunur? | Yan etki ve geri dönüş sınırı açıktır. |
| Kesinti sonrası dönüş | Nerede kaldım? | Uygun kapsamda taslak, seçim ve görev bağlamı geri gelir. |

## Erişilebilirliği ayrıca doğrula

Laws of UX ilkeleri erişilebilirlik standardı değildir. Aşağıdaki kontrol, web arayüzleri için **WCAG 2.2'den seçilmiş** koşulları ve uygulama rehberlerini kullanır; tam uygunluk denetimi yerine geçmez. İncelenmeyen koşullar için “uyumlu” hükmü verme.

| Kontrol | Somut doğrulama | Resmî kaynak |
| --- | --- | --- |
| Hedef alanı | WCAG 2.2 AA 2.5.8 için en az 24×24 CSS px veya kriterin geçerli istisnasını kontrol et. Küçük hedeflerde 24 px çaplı dairelerle tarif edilen aralık istisnasını gerçek geometriyle değerlendir; ikon ölçüsü yetmez. | [Target Size Minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) |
| Daha büyük hedef | 44×44 CSS px, istisnaları olan AAA 2.5.5 ölçütüdür. Dokunma ağırlıklı üründe tasarım hedefi olarak seçilebilir; AA'nın evrensel zorunluluğu diye yazma. | [Target Size Enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) |
| Metin kontrastı | Normal metinde 4.5:1; büyük metinde 3:1 ve ilgili istisnalar. Büyük metin eşiği 18 pt veya 14 pt kalındır. Marka logosu istisnasını gövde metnine yayma. | [Contrast Minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
| Kontrol ve grafik | İşlevi/durumu anlamak için gerekli görsel bilgi için bitişik renklere karşı 3:1 koşulunu ve istisnaları değerlendir; her dekoratif çizgiye aynı hükmü verme. | [Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) |
| Renk dışı anlam | Hata, seçim ve durum yalnız renk farkından anlaşılmamalı. Metin, biçim veya başka anlaşılır işaret kullan. | [Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) |
| Klavye | Temel işlevlerin klavye eşdeğerini ve mantıklı gezinmeyi kontrol et; hareket yoluna zorunlu bağımlı işlev istisnasını doğru değerlendir. | [Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html) |
| Odak | Odak görünür olsun. AA 2.4.11, odaklanan bileşenin yazar içeriği nedeniyle tamamen örtülmemesini ister; tamamen görünür kalmayı ayrıca tasarım hedefi olarak seç. | [Focus Not Obscured Minimum](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) |
| Modal | Açıldığında uygun odağı yerleştir, modal içindeki gezinmeyi yönet, kapanış yolunu ve uygun odak dönüşünü sağla. | [WAI-ARIA APG Modal Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) |
| Dar ekran / büyütme | Dikey akan içerikte 320 CSS px eşdeğer genişlikte bilgi/işlev kaybı ve gereksiz çift yönlü kaydırmayı kontrol et. Tablo/harita gibi anlam için iki boyut gerektiren bölümlerin istisnasını ayır. | [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) |
| Hata | Otomatik saptanan hatayı metinle tanımla; uygulamada ilgili alanla bağla ve yararlı düzeltme yolu sun. | [Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) |
| Durum mesajı | Odak almayan uygun durum değişiklikleri yardımcı teknoloji tarafından algılanabilsin. Her güncellemeyi saldırgan biçimde seslendirme. | [Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) |
| Tekrar giriş | Aynı işlemde gereken önceki bilgiyi otomatik doldurma veya seçilebilir kılma koşulunu; zorunluluk, güvenlik ve geçersizleşme istisnalarıyla değerlendir. | [Redundant Entry](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html) |
| Kimlik doğrulama | Mevcut hesaba erişimde bilişsel test gerektiren akışın alternatif/yardım koşullarını incele. Hesap oluşturmayı doğrudan bu kriterden ihlal sayma. Şifre yöneticisi ve yapıştırmayı destekle; yalnız CAPTCHA görünümüne bakarak uygunluk kararı verme. | [Accessible Authentication Minimum](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html) |

Semantik HTML ve yerleşik kontrollerle başla; özel davranış gerekiyorsa erişilebilir ad, rol, durum, klavye ve odak ilişkilerini ayrıca kur. Geri sayım sayacı, otomatik oynatma ve gizli koşul gibi aldatıcı örüntülerin erişilebilirlik ve kapsayıcılık bariyeri oluşturabileceğini ayrıca değerlendir ([Pellkvist ve diğerleri, 2026](https://arxiv.org/abs/2604.15338)). Otomatik taramayı gerçek görev, klavye ve gerektiğinde ekran okuyucu kontrolüyle tamamla. Bu tamamlamayı bir araç puanının yeterli olduğu varsayımına dayandırma.

## Dil, içerik ve tasarım sistemi

- Mevcut renk, tipografi, boşluk ve bileşen tokenlarını incele; bir sorunu çözerken yeni bir anlamsız stil ailesi ekleme.
- Grup içi ve gruplar arası mesafeyi anlam ilişkisine göre kur. 4/8 px ölçeği veya belirli font boyutunu Laws of UX'ın zorunlu değeri gibi sunma.
- Buton metnini eylem ve sonuçla eşleştir: “Devam” gerekiyorsa nereye devam edildiği belli olsun; “Kaydet” ile “Yayınla”yı ayır.
- Uzun gerçek başlıklar, hata mesajları ve çevirilerle kontrol et. Türkçe karakterleri, tarih/sayı biçimini ve farklı ad/soyad yapılarını destekle.
- Türkçe 1.234,56 ile İngilizce 1,234.56 gibi biçimlerde ülke/dil bağlamı olmadan sessiz sayı dönüşümü yapma.
- Yoğunluğu içerik ve görev belirlesin; her ekranı aynı kart düzenine, animasyona veya boşluk miktarına zorlama.
- Hareket kullanıcıya durum veya ilişki açıklıyorsa kullan. Hareket azaltma tercihini destekle; anlamı yalnız animasyona bağlama.

## Hız ve geri bildirim

Üç ayrı süreyi ayır: **girdinin alınması → görünür tepki → iş sonucunun tamamlanması**. Hızlı spinner, tamamlanmış işlem değildir. Skeleton düzeni anlamlı biçimde koruyabilir; yanlış veri veya tamamlanmış sonuç gösteremez. Optimistic UI kullanılıyorsa başarısızlığın görünür düzeltmesi ve geri alma davranışı tanımlanmalıdır.

Web'de INP, etkileşimin bir sonraki boyamaya kadar olan yanıtını değerlendirir; tüm ağ isteğinin veya işin bitiş süresi değildir. Resmî rehberde saha verisinin mobil/masaüstü ayrılmış p75 değerinde **≤200 ms iyi**, **200–500 ms arası iyileştirme gerekli**, **>500 ms kötü** olarak verilir. Bunları Doherty'nin 400 ms anlatısıyla eşitleme. Kaynak: [web.dev — INP](https://web.dev/articles/inp).

İş tamamlanma süresini ve ilk tepkiyi ayrıca ölç; cihaz, ağ, veri hacmi ve örneklem sayısını raporla. Yeterli örnek yoksa uç yüzdelikler hakkında sağlam sonuç iddia etme. Beklemeyi kasıtlı uzatmayı veya gerçek dışı yüzdeler göstermeyi varsayılan iyileştirme sayma.

## Ölçüm planı

| Belirsizlik | Uygun yöntem | Birincil sonuç | Birlikte izle |
| --- | --- | --- | --- |
| Etiket / mimari anlaşılmıyor mu? | Tree testing, görevle bulma, gerektiğinde card sorting | Doğru hedefe ulaşma | Yanlış kategori, süre, kullanıcı açıklaması |
| Eylem veya durum fark edilmiyor mu? | Görev sırasında gözlem / first-click | Doğru ilk eylem veya durum farkındalığı | Yanlış eylem, hata kurtarma |
| Akış kullanılabilir mi? | Temsilci kullanıcılarla görev ve think-aloud | Yardımsız görev başarısı | Süre, kritik hata, yardım, öznel çaba |
| Hedefler zor mu? | Gerçek cihaz/girdiyle hedefleme | Yanlış hedefleme | Düzeltme süresi, klavye erişimi |
| Performans yavaş mı? | Laboratuvar ölçümü ve varsa saha telemetrisi | İlk tepki / INP / gerçek sonuç ayrı | Tekrar eylem, terk, cihaz segmenti |
| Değişiklik sonuçları etkiliyor mu? | Uygunsa kontrollü deney | Önceden seçilen görev/ürün metriği | Hata, iptal, memnuniyet, erişilebilirlik |
| Kesinti sonrası dönüş zor mu? | Kontrollü kesinti ve yeniden başlatma | Doğru devam | Veri kaybı, tekrar giriş, bağlam kurma süresi |

Testten önce görev, başarı tanımı, hedef segment ve ölçüm yöntemini belirle. Test görevini çözümü tarif ederek yönlendirme. Küçük nitel örneklemde görülen sorunları büyük nüfus oranları gibi sunma. Yalnızca başarılı denemelerin hızını ölçüp başarısızlıkları dışarıda bırakma; tamamlanan ve başarısız denemeleri ayrı raporla.

A/B testinde hedef metriği ve koruyucu metrikleri önceden belirle; örneklem, süre, etki büyüklüğü ve belirsizliği bağlama göre değerlendir. Sadece önce/sonra karşılaştırmasıyla nedensellik iddia etme. Küçük görsel düzeltmede deney zorunluluğu üretme; kalan somut riski doğrulayacak en küçük yeterli yöntemi seç.

## Geliştiriciye aktar

Bir bileşen veya akış önerisinde şu bilgileri ver:

1. **Görev ve mevcut kanıt:** kimin hangi sorunu çözülecek?
2. **Görsel ilişki:** hiyerarşi, gruplama ve mevcut token kullanımı.
3. **İçerik:** gerçek başlık, alan etiketi, yardım, hata ve sonuç metinleri.
4. **Davranış:** giriş/çıkış, tıklama, klavye, odak, iptal ve geri dönüş.
5. **Veri ve durum:** yükleme, başarısızlık, yeniden deneme, kısmi sonuç, korunacak bilgi.
6. **Uyarlanabilirlik:** uzun içerik, dar ekran, büyütme, dokunma ve ilgili yerel platform davranışı.
7. **Kabul ölçütü:** gözlenebilir ve tekrar edilebilir kontrol; varsayımı ölçümden ayır.

Her düşük etkili değişiklik için yeni test altyapısı kurma. Etkileşim davranışı, veri korunması veya önemli erişilebilirlik riski değişiyorsa uygun davranış kontrolünü yap. Kullanılan testin sınırlarını aktar.

## Örnek bulgu

**Kurgusal bağlam:** Uzun kayıt formunda sunucu bir alanı reddedince bütün alanların temizlendiği çalışan prototipte gözlendi. Bu örnek, gerçek bir kullanıcı projesinde ölçülmüş sonuç değildir.

| Alan | Örnek içerik |
| --- | --- |
| Kanıt | Gözlem: gönderim sonrası hata ve tüm alanların boşalması; gerçek kullanıcı terk oranı bilinmiyor. |
| Etki | Kullanıcı geçerli bilgiyi yeniden girmek ve bağlamı tekrar kurmak zorunda. |
| İlkeler | Working Memory, Cognitive Load, Peak-End; mekanizma tekrar giriş ve hata sonrası toparlanma. |
| Öncelik | S3 ciddi; kapsam formu kullananlar, hata sıklığı bilinmiyor; davranış gözlemine güven yüksek; etki büyüklüğüne güven sınırlı. |
| Değişiklik | Geçerli girdileri koru; hatayı ilgili alanla bağla; tekrar gönderimi ve bekleyen durumu açıklaştır. |
| Ödünleşim | Hassas alanlar için saklama sınırı belirlenmeli; parola veya ödeme verisi gelişigüzel kalıcı saklanmamalı. |
| Kabul | Sunucu alan hatasında diğer uygun girdiler korunur; hata klavyeyle bulunup düzeltilebilir; başarı doğrulanmadan başarı mesajı çıkmaz. |
| Ölçüm | Tekrar giriş ve düzeltme başarısı gözlenir; terk azalması test edilmeden vaat edilmez. |
