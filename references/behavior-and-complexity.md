# Davranış, bellek ve karmaşıklık

**Kapsam:** Laws of UX üzerindeki on kavram ve iki uzun makale. Kaynakları 15 Kasım 2026 tarihinde kontrol ettik. **Kaynak özeti** kaynakta anlatılan fikri kısaca açıklar; **Uygula**, **Sınır** ve **Denetle ve doğrula** bölümleri bu skill için hazırlanmış özgün tasarım sentezidir. Bunları doğrulanması gereken tasarım kararları olarak kullan; kanıtlanmış performans veya dönüşüm garantileri olarak sunma.

## İçindekiler

1. [Pareto Principle](#pareto-principle)
2. [Parkinson’s Law](#parkinsons-law)
3. [Peak-End Rule](#peak-end-rule)
4. [Postel’s Law](#postels-law)
5. [Selective Attention](#selective-attention)
6. [Serial Position Effect](#serial-position-effect)
7. [Tesler’s Law](#teslers-law)
8. [Von Restorff Effect](#von-restorff-effect)
9. [Working Memory](#working-memory)
10. [Zeigarnik Effect](#zeigarnik-effect)
11. [Peak-End makalesinden uygulama sentezi](#peak-end-makalesinden-uygulama-sentezi)
12. [Tesler makalesinden uygulama sentezi](#tesler-makalesinden-uygulama-sentezi)

## Pareto Principle

**Kaynak özeti:** Sonuca katkılar eşit dağılmayabilir; az sayıda sorun veya işlev etkinin büyük bölümünü açıklayabilir.

**Uygula:**

- Görevleri, destek taleplerini veya hataları gerçek kullanıcı etkisine göre sırala; en büyük katkıları ölçerek seç.
- Sıklığı düşük olsa bile veri kaybı, erişim engeli veya kurtarma başarısızlığı yaratan sorunları ayrıca önceliklendir.

**Sınır / yanlış yorum:** 80/20 sabit bir oran veya veri yerine geçen kural değildir. Yalnızca çoğunluğun sık kullandığı özelliklere yatırım yapmak, kritik azınlık ihtiyaçlarını görünmez kılabilir. NN/g bağlantısı oran garantisi olmadığını ve yalnızca yoğun kullanılan bölüme odaklanma riskini açıklar.

**Denetle ve doğrula:** “Hangi sorunlar toplam başarısızlığın çoğunu açıklıyor; hangi ağır sorunlar sıklık metriğinde kayboluyor?” Kategori ve kullanıcı segmenti başına başarısız görevleri, etki ağırlığını ve kümülatif payı ölç; müdahale sonrası görev başarısını karşılaştır.

**Kaynak:** [Laws of UX](https://lawsofux.com/pareto-principle/); [NN/g — Pareto ile önceliklendirme ve sınırlar](https://www.nngroup.com/articles/pareto-principle/).

## Parkinson’s Law

**Kaynak özeti:** İşin ayrılan zamanı dolduracak biçimde büyümesi fikrinden hareketle gereksiz görev süresini azaltmayı önerir.

**Uygula:**

- Bilinen bilgiyi yeniden sordurma; otomatik doldurmayı düzenlenebilir ve anlaşılır kıl.
- Uzun işlemlerde kapsamı, gereken bilgiyi ve kalan adımları görünür yap; gereksiz aşamaları kaldır.

**Sınır / yanlış yorum:** Kökeni mizahi bir yönetim yazısı olan bu genellemeyi evrensel deneysel UX yasası sayma. Sahte geri sayım, aşırı kısa oturum veya kullanıcıyı acele ettiren akış üretme. Hız için anlama ve doğruluğu feda etme.

**Denetle ve doğrula:** “Görev zorunlu iş nedeniyle mi, arayüzün eklediği tekrarlar nedeniyle mi uzuyor?” Medyan ve p90 görev süresini, düzeltme sayısını ve başarı oranını birlikte ölç. Yeni sürümün hızlanırken hataları artırmadığını kontrol et.

**Kaynak:** [Laws of UX](https://lawsofux.com/parkinsons-law/).

## Peak-End Rule

**Kaynak özeti:** Deneyimin sonradan değerlendirilmesinde yoğun anlar ve bitiş belirgin ağırlık taşıyabilir.

**Uygula:**

- Kritik onay, hata ve bekleme anlarında durum, sonuç ve kurtarma seçeneklerini açıkla.
- Tamamlanma ekranında neyin gerçekleştiğini, kaydın durumunu ve anlamlı sonraki adımı göster.

**Sınır / yanlış yorum:** İyi bir son, önceki zarar veya güvensizliği telafi etmiş sayılmaz. Yolculuğun diğer bölümlerini ihmal etme. Hatırlanan deneyim ile anlık görev başarısını ayrı ele al; tarihsel ürün örneklerini güncel ürün davranışı diye anlatma.

**Denetle ve doğrula:** “En yoğun belirsizlik nerede yaşanıyor ve kullanıcı ayrılırken neyi biliyor?” Görev içindeki sorunları ve son değerlendirmeyi ayrı kaydet; vazgeçme, hata sonrası kurtarma ve sonucun doğru anlaşılmasını ölç.

**Kaynak:** [Laws of UX](https://lawsofux.com/peak-end-rule/); [Do, Rupert ve Wolford, 2008 — açık özet](https://link.springer.com/article/10.3758/PBR.15.1.96); etkileşimli görev dizilerinde [Cockburn, Quinn ve Gutwin, 2015](https://doi.org/10.1145/2702123.2702139).

## Postel’s Law

**Kaynak özeti:** Anlamı anlaşılır girdi çeşitliliğine tolerans gösterirken çıktıyı tutarlı tutmayı, sınırları ve geri bildirimi açık tanımlamayı önerir.

**Uygula:**

- Telefon boşlukları gibi anlamı korunan biçim farklarını kabul et ve belgelenmiş kurallarla normalize et.
- Belirsiz tarih veya tutarı sessizce tahmin etme; beklenen biçimi ve düzeltme yolunu alanın yanında göster.

**Sınır / yanlış yorum:** Kullanım kolaylığı, sunucu doğrulaması ve yetki kontrolünü kaldırmaz. Parolayı sessizce değiştirme. RFC 9413, hatalı veya belirsiz girdiyi koşulsuz kabul etmenin uzun vadeli zararlarını açıklar; UX esnekliğini protokol toleransıyla sınırsız biçimde eşitleme.

**Denetle ve doğrula:** “Normalizasyon anlamı koruyor mu; kullanıcı hangi dönüşümü fark etmeli?” Geçerli varyasyon, yerel biçim, sınır dışı değer ve hatalı girdiler için kabul/ret matrisi oluştur. Gereksiz ret ve yanlış kabulü ayrı ölç.

**Kaynak:** [Laws of UX](https://lawsofux.com/postels-law/); [IAB — RFC 9413](https://www.rfc-editor.org/rfc/rfc9413.html); [Design with Difficult Data](https://alistapart.com/article/design-with-difficult-data/).

## Selective Attention

**Kaynak özeti:** İnsanlar uyaranların yalnızca bir bölümüne, çoğunlukla mevcut hedefleriyle ilgili olanlara, dikkat eder.

**Uygula:**

- İşlemin sonucunu kullanıcının çalıştığı alanın yakınında belirt; aynı anda yarışan durum değişikliklerini azalt.
- Görev için gerekli bilgiyi reklam görünümünden ayır; görsel değişime uygun metinsel ve yardımcı teknoloji geri bildirimi ekle.

**Sınır / yanlış yorum:** Daha parlak renk veya hareket fark edilme garantisi değildir. Reklam gibi görünen kritik bilgi atlanabilir; sürekli hareket dikkat dağıtabilir. Kullanıcının her toast mesajını gördüğünü varsayma.

**Denetle ve doğrula:** “Kullanıcı göreve odaklanırken bu değişikliği fark ediyor mu?” Görev sırasında durum değişikliğinin fark edilme oranını, tepki süresini ve yanlış tekrar tıklamalarını ölç. Klavye ve ekran okuyucu kullanımında sonucun anlaşılmasını ayrıca incele.

**Kaynak:** [Laws of UX](https://lawsofux.com/selective-attention/); [NN/g — değişiklik körlüğü](https://www.nngroup.com/articles/change-blindness-definition/); [NN/g — reklam körlüğü araştırması](https://www.nngroup.com/articles/banner-blindness-old-and-new-findings/); sınırlı-optimal dikkat ve okuma modeli için [Oulasvirta, Jokinen ve Howes, 2022](https://doi.org/10.1145/3491102.3517739) ve [Bai ve diğerleri, 2026](https://arxiv.org/abs/2603.06006).

## Serial Position Effect

**Kaynak özeti:** Bir dizinin başında ve sonunda sunulan öğeler, ortadakilere kıyasla daha kolay hatırlanabilir.

**Uygula:**

- Öncelikli bilgiyi dizinin belirgin noktalarına yerleştirmeyi değerlendir; anlamsal sırayı ve kullanıcı görevini koru.
- Uzun listelerde anlamlı gruplama ve arama sun; önemli öğeleri yalnızca konumlarına güvenerek bırakma.

**Sınır / yanlış yorum:** Hatırlama, öğeyi bulma veya doğru seçimle aynı sonuç değildir. “Ana eylem mutlaka sağda/sonda olmalı” kuralı üretme; dil yönü, platform geleneği ve görev sırası daha belirleyici olabilir.

**Denetle ve doğrula:** “Bu sıra görevi kolaylaştırıyor mu; ortadaki gerekli öğeler gözden kaçıyor mu?” İlk doğru seçimi, bulma süresini ve yanlış seçimleri ölç. Bellek iddiası görev için önemliyse gecikmeli hatırlamayı ayrıca değerlendir.

**Kaynak:** [Laws of UX](https://lawsofux.com/serial-position-effect/).

## Tesler’s Law

**Kaynak özeti:** İşin zorunlu karmaşıklığı tamamen yok olmayabilir; tasarım bunun ne kadarını kullanıcının, ne kadarını sistemin üstleneceğini belirler.

**Uygula:**

- Sistemin bildiği veriyi tekrar isteme; tekrar eden işi makul varsayılanlar ve otomasyonla azalt.
- Otomasyonun sonucunu görünür ve düzenlenebilir tut; yanlış tahmin için geri alma veya düzeltme yolu sun.

**Sınır / yanlış yorum:** Alanları gizlemek karmaşıklığı ortadan kaldırmaz. Gerekli fiyat, koşul, denetim ve kurtarma seçeneklerini sadelik adına kaldırma. Bir tasarım sezgisini fiziksel korunma yasası gibi ele alma.

**Denetle ve doğrula:** “Kullanıcı bu adımı sırf sistem onun adına yapmadığı için mi yapıyor?” Manuel adım ve tekrar giriş sayısının yanında yanlış otomasyonu, düzeltme süresini ve başarı oranını ölç.

**Kaynak:** [Laws of UX](https://lawsofux.com/teslers-law/); [site içi uzun makale](https://lawsofux.com/articles/2024/teslers-law/).

## Von Restorff Effect

**Kaynak özeti:** Birbirine benzeyen öğeler arasında farklılaşan öğe daha kolay hatırlanabilir.

**Uygula:**

- Kritik bilgi veya eylem için ölçülü vurgu kullan; aynı görünümdeki vurguların önceliğini belirle.
- Renk farkını metin, biçim veya ikonla destekle; hareketi zorunlu anlam taşıyıcısı yapma.

**Sınır / yanlış yorum:** Her şeyi vurgulamak ayrımı siler. Reklam benzeri vurgu görmezden gelinebilir. Hatırlanma, kullanılabilirlik veya dönüşüm garantisi değildir; hareket hassasiyetini dikkate al.

**Denetle ve doğrula:** “Kritik eylem anlaşılır biçimde ayrılıyor mu; başka kaç öğe aynı vurguyla yarışıyor?” Eylemi bulma süresini ve yanlış eylem oranını ölç. Renk ayrımının azaldığı ve hareketin kapatıldığı koşullarda anlamın korunduğunu kontrol et.

**Kaynak:** [Laws of UX](https://lawsofux.com/von-restorff-effect/).

## Working Memory

**Kaynak özeti:** Çalışma belleği, görev için gerekli bilgiyi geçici olarak tutan ve işleyen sınırlı bir sistemdir.

**Uygula:**

- Karşılaştırılacak fiyat, özellik veya koşulları aynı görünümde sun; kullanıcıya zihinsel karşılaştırma yaptırma.
- Önceki seçimleri ve ilerlemeyi koru; gerekli bağlamı karar noktasına taşı.

**Sınır / yanlış yorum:** Sitedeki 4–7 parça ve 20–30 saniye ifadelerini bütün kişiler ve görevler için kesin eşik sayma. Bunlardan menü, kart veya alan kotası çıkarma. Görünür bilgi miktarıyla hatırlanması gereken bilgiyi ayır.

**Denetle ve doğrula:** “Bu kararı vermek için önceki ekrandan ne hatırlanmalı?” Geri dönüşleri, unutma kaynaklı hataları ve kesinti sonrası doğru devamı ölç; bilgiyi görünür tuttuğunda görev başarısının değişimini incele.

**Kaynak:** [Laws of UX](https://lawsofux.com/working-memory/); [NN/g — çalışma belleği ve dış bellek](https://www.nngroup.com/articles/working-memory-external-memory/); [Oberauer — bellek ve dikkat araştırma derlemesi](https://pmc.ncbi.nlm.nih.gov/articles/PMC6688548/).

## Zeigarnik Effect

**Kaynak özeti:** Site tamamlanmamış işlerin daha iyi hatırlanabileceği fikrini ilerleme göstergeleriyle ilişkilendirir.

**Uygula:**

- Taslağı ve kaldığı yeri koru; gerçek tamamlanma durumunu ve kalan işi açıkça göster.
- Devam çağrısı ve bildirimleri kullanıcının kontrolüne bırak; güvenle ara verip dönmeyi destekle.

**Sınır / yanlış yorum:** Sitedeki yapay ilerleme önerisini sahte yüzde veya baskıya dönüştürme. Ghibellini ve Meier’in 2025 meta-analizi genel bir bellek avantajı bulmaz; göreve dönme eğilimini ifade eden Ovsiankina etkisini ayrı değerlendirir. Zeigarnik’i evrensel yasa veya garantili tamamlama artışı gibi sunma.

**Denetle ve doğrula:** “İlerleme doğru mu; kullanıcı aynı yerden ve bilgi kaybetmeden devam edebiliyor mu?” Doğru devam başarısını, tekrar giriş ihtiyacını, vazgeçmeyi ve bildirim kapatmayı birlikte ölç. Bellek ile görevi sürdürme sonuçlarını karıştırma.

**Kaynak:** [Laws of UX](https://lawsofux.com/zeigarnik-effect/); [Ghibellini ve Meier, 2025 — meta-analiz](https://www.nature.com/articles/s41599-025-05000-w).

## Peak-End makalesinden uygulama sentezi

Kritik anları yalnızca başarı ekranıyla sınırlama; araştırmaya dayalı bir yolculuk tablosunda kullanıcı, senaryo, beklenti, aşama, eylem, duygu ve sürtünmeyi ilişkilendir. Her yoğun an için iyileştirme fırsatını, sorumluyu ve ölçümü belirle. Duygu gözlemle desteklenmiyorsa varsayım olarak işaretle. Başarısızlık sonunda yararlı kurtarma seçeneği sun; mizahı çözümün yerine koyma. Anlık görev başarısını, bitişin anlaşılmasını ve sonradan hatırlanan deneyimi ayrı değerlendir. Makaledeki Mailchimp ve Uber ekranları 2019 tarihli örneklerdir; bugünkü ürün özellikleri veya güncel performans artışı olarak aktarma. Gecikmeyi eğlenceli bir animasyonla örtmek yerine gerçek durum ve yapılabilir sonraki adımı göster. İyileşmeyi varsaymak yerine görev gözlemleriyle doğrula.

**Kaynak:** [Peak-End Rule, 2020](https://lawsofux.com/articles/2020/peak-end-rule/).

## Tesler makalesinden uygulama sentezi

Önce zorunlu kararları, sonra sistemin üstlenebileceği tekrarları belirle. Otomatik doldurma ve öneriler eklerken doğruluk, düzenleme ve hatadan dönüşü birlikte tasarla. Daha karmaşık çözümü kendiliğinden daha yetkin sayma. Aşamalı açıklamada ileri seçenekleri bulunabilir tut; karar için gerekli fiyat ve sınırlamaları saklama. Yardımı ihtiyaç anına yerleştir, kullanım kılavuzunun baştan okunacağını varsayma. Doğal dil arayüzünde de belirsiz niyeti ve yanlış sonucu yönet. Makaledeki Gmail, Stripe ve Mixpanel örnekleri 2023, Amazon Go görseli 2019 bağlamındadır; güncel doğrulama sayılmaz. Hover ile açılan tarihsel bir örneği klavye ve dokunma alternatifi olmadan uygulama. Sistem yükü azalsa bile kullanıcı denetimini koru.

**Kaynak:** [Tesler’s Law, 2024](https://lawsofux.com/articles/2024/teslers-law/).
