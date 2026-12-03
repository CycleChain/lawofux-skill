---
name: lawofux
description: >-
  Apply all 30 Laws of UX principles and peer-reviewed HCI/arXiv research to
  UI/UX design, interface audits, redesigns, user flows, onboarding, forms,
  navigation, dashboards, checkout, AI/agentic interfaces, dark-pattern checks,
  mobile and desktop interfaces. Use when asked to evaluate usability, explain a
  design decision, improve task completion, review a screenshot/prototype/live UI,
  or build an interface using user psychology. Includes Turkish guidance, detailed
  principle references, modern HCI boundaries, evidence limits, accessibility
  checks, prioritization, implementation criteria, and validation. Do not use for
  purely backend work without a user-facing interaction or for an accessibility
  compliance claim alone.
---

# Laws of UX ile Tasarla ve Denetle

Kullanıcının görevini daha anlaşılır, erişilebilir ve güvenilir hâle getir. Laws of UX ilkelerini sorun keşfetmek ve tasarım hipotezi üretmek için kullan; gerçek kullanıcı davranışının yerine koyma. Çıktı dilini kullanıcının diliyle eşleştir; ilke adlarını kaynaklarla karşılaştırılabilmeleri için İngilizce koru.

## 1. Kaynak ve başvuru düzeni

Temel kaynak: Jon Yablonski, [Laws of UX](https://lawsofux.com/). İnceleme tarihi: **15 Kasım 2026**. Kapsam: İngilizce ana dizindeki 30 ilke, 8 makale, Info ve Book tanıtım sayfaları. Kitabın tamamının veya bütün dış bağlantıların incelendiğini varsayma.

Bu skill'in iş akışı, denetim soruları, ürün senaryoları ve kabul ölçütleri özgün uygulama sentezidir. Kaynaktaki kısa açıklamalar ile bu önerileri ayır. Kaynak metinlerini, illüstrasyonları ve posterleri yeniden üretme. Kaynak sahipliğini ve doğrulama sınırlarını [kaynak kaydında](references/sources-and-evidence.md) koru.

İhtiyaca göre aşağıdaki dosyaları aç; her görevde bütün referansları yükleme:

| İhtiyaç | Oku |
| --- | --- |
| Seçimler, zihinsel yük, hedefleme, hız, odak, ilerleme | [Biliş ve etkileşim: 10 ilke + 2 makale](references/cognition-and-action.md) |
| Gruplama, alışkanlıklar, öğrenme, bellek, onboarding | [Algı ve zihinsel modeller: 10 ilke + 3 makale](references/perception-and-mental-models.md) |
| Dikkat, tamamlama, karmaşıklık, dayanıklılık | [Davranış ve karmaşıklık: 10 ilke + 2 makale](references/behavior-and-complexity.md) |
| Form, arama, checkout, dashboard, içerik, launcher, AI UI; erişilebilirlik ve ölçüm | [Uygulama ve doğrulama rehberi](references/interface-playbook.md) |
| Modern HCI sınırları (FFitts, görsel arama), karanlık örüntüler, AI/ajan UX ve LLM denetim kör noktaları | [Modern HCI, karanlık örüntüler ve AI/ajan UX](references/hci-research-and-ai-ux.md) |
| Kaynak kapsamı, 8. makale, birincil araştırmalar, arXiv/HCI kaydı, tartışmalı iddialar | [Kaynak ve kanıt kaydı](references/sources-and-evidence.md) |

## 2. Önce kanıt sınırını belirle

1. **Girdiyi sınıflandır:** canlı ürün, kod, prototip, ekran görüntüsü veya yalnızca fikir.
2. **Görevi yaz:** kim, hangi bağlamda, hangi işi, hangi başarılı sonuca ulaşmak için yapıyor? Gerekliyse yeni kullanıcı ve uzman kullanıcıyı ayır.
3. **Kısıtları çıkar:** cihaz/girdi biçimi, dil, erişilebilirlik gereksinimi, veri yoğunluğu, mevcut tasarım sistemi, teknik ve iş kısıtları.
4. **Mevcut kanıtı incele:** ekran/akış, hata kayıtları, destek talepleri, kullanıcı araştırması ve analitik gerçekten sunulmuşsa bunlardan yararlan. Erişemediğin veriyi varmış gibi kullanma.
5. **Eksik bağlamı yönet:** yararlı işi durdurmadan makul varsayımı belirt. Yalnızca tasarımı kökten değiştirecek eksik bilgi için odaklı soru sor.

Ekran görüntüsünden klavye sırası, gerçek tıklama alanı, ekran okuyucu davranışı, ağ gecikmesi veya dönüşüm oranı doğrulanamaz. Bu alanları **doğrulanamadı** olarak işaretle; görselden ölçülen değerleri uygulama değeri sayma. Kodda tanımlı bir davranışın canlı ortamda başarıyla çalıştığını test etmeden iddia etme. Çok-kipli LLM denetimleri tek ekrandaki yerleşim sorunlarında güçlü olsa da ekranlar arası akış tutarlılığı, bileşen gelenekleri, kullanıcı kontrolü ve tıklama gerektiren çalışma zamanı davranışlarında kör nokta taşır; mümkünse canlı akışı etkileşimle doğrula, değilse kapsam sınırını açıkça yaz (ayrıntı: [Modern HCI ve LLM denetim sınırları](references/hci-research-and-ai-ux.md#llm-destekli-ux-denetiminin-kör-noktaları)).

Her önemli bulguyu şu kanıt türlerinden biriyle etiketle:

- **Gözlem:** görülen ekran, okunmuş kod, kaydedilmiş hata veya doğrudan kullanıcı ifadesi.
- **Ölçüm:** yöntemi, koşulu ve örneklemi belli test sonucu.
- **Hipotez:** ilkeden türetilen, henüz denenmemiş olası etki.
- **Doğrulanamadı:** mevcut girdinin göstermediği davranış veya eksik veri.

## 3. Görev üzerinden incele

### 3.1 Akışı çıkar

Başlangıç → anlama/bulma → karar → eylem → geri bildirim → sonuç/iyileşme adımlarını yaz. Her adımda kullanıcının görmesi, hatırlaması, seçmesi ve yapması gerekenleri çıkar. Gereksiz işi kaldır; gerekli bilgiyi erişilebilir tut.

En az normal akışı ve ilgili istisnaları düşün: ilk kullanım, boş veri, uzun içerik, yükleme, kısmi başarı, doğrulama hatası, ağ hatası, yetki kısıtı, iptal, geri dönüş ve kaldığı yerden devam. Ürün için anlamsız durumları ekleme.

### 3.2 İlgili ilkeleri seç

Dar bir görevde en açıklayıcı **3–5 ilkeyi** seç; bu sayı bir UX yasası değil, raporu odaklamak için çalışma tercihidir. Derin denetimde 30 ilkenin tamamını değerlendir; her birine **ilgili / destekleyici / uygulanamaz / veri yetersiz** durumu ver. Her ilke için yapay bir sorun üretme.

### 3.3 Mekanizmayı açıkla

Her öneriyi şu zincirle temellendir:

**Gözlem → kullanıcıya etkisi → ilgili mekanizma/ilke → önerilen değişiklik → ödünleşim → doğrulama.**

“Hick's Law'a aykırı” gibi tek başına bir hüküm verme. Örneğin, birbirinden ayırt edilemeyen paketlerin hangi karşılaştırmayı zorlaştırdığını ve önerilen gruplamanın neyi değiştirdiğini açıkla.

### 3.4 Tasarla veya uygula

Kullanıcı arayüz geliştirilmesini istiyorsa mevcut teknoloji ve tasarım sistemine uygun somut tasarım/kod üret; yalnızca denetim raporuyla yetinme. İnceleme isteniyorsa uygulamayı değiştirmeden bulguları sun. Bileşenlerin metinlerini, durumlarını, yerleşim ilişkilerini, etkileşimlerini ve kabul ölçütlerini belirle. Genel görsel yenileme yerine sorunun köküne dokunan en küçük tutarlı değişikliği tercih et.

### 3.5 Doğrula

Değişikliği ilgili görevde tekrar incele. Riskin gerektirdiği ölçüde gerçek klavye/dokunma, hata, dar ekran, uzun metin ve yavaş bağlantı davranışını kontrol et. Görev başarısını, kullanıcı kontrolünü ve erişilebilirliği estetik veya yalnızca tıklama artışına feda etme. Gerçekleştirilen ve önerilen testleri ayrı bildir.

## 4. Otuz ilke için karar haritası

Bu tablo hızlı yönlendirmedir. İlkeyi bir bulguda kullanmadan önce belirsizliğin veya özel koşulun bulunduğu ayrıntılı kartı oku.

| İlke | Tasarımda sor | İlk müdahale / sınır |
| --- | --- | --- |
| Aesthetic-Usability Effect | Beğenilme ile görev başarısını karıştırıyor muyum? | Görsel düzeni iyileştir; başarı ve hata ölçümünü ayrıca yap. |
| Choice Overload | Seçenekleri karşılaştırmak neden zor? | İlgili filtre, açıklayıcı fark ve karşılaştırma sun; sadece seçenek sayısını azaltma. |
| Chunking | Hangi parçalar aynı anlamlı işe ait? | Başlık ve gruplarla ilişki kur; sayfalamayı otomatik çözüm sayma. |
| Cognitive Bias | Varsayımımızı hangi kanıt çürütebilir? | Karşıt örnek ve farklı kullanıcı bağlamı ara; kullanıcıya yanlılık tanısı koyma. |
| Cognitive Load | Kullanıcı gereksiz neyi hatırlıyor veya çözüyor? | Bilgiyi karar anında göster; gerekli karmaşıklığı gizleme. |
| Doherty Threshold | Eylemin alındığı ve tamamlandığı anlar anlaşılır mı? | Hızlı, doğru geri bildirim sağla; 400 ms'yi evrensel SLA veya INP eşiği sayma. |
| Fitts's Law | Hedefe ulaşmak ve doğru hedefi seçmek zor mu? | Gerçek tıklama alanını ve ayrımı iyileştir; görsel ikon boyutuna güvenme. |
| Flow | Kullanıcının odaklı işi nerede kesiliyor? | Bağlamı ve ilerlemeyi koru; güvenlik/kritik onayı sırf akıcılık için kaldırma. |
| Goal-Gradient Effect | Ne kadar iş kaldığı anlaşılır mı? | Gerçek ilerleme ve somut kalan adım göster; sahte ilerleme üretme. |
| Hick's Law | Karar ayrımı ve seçenek belirsizliği nerede? | İsimlendir, grupla, gerektiğinde aşamalı göster; arama ile ezberden seçimi eşitleme. |
| Jakob's Law | Hangi mevcut alışkanlık burada işe yarar? | Yerleşik davranışları koru; kanıtlı kullanıcı faydası için yeniliğe izin ver. |
| Law of Common Region | Çerçeve gerçekten bir ilişki mi anlatıyor? | İlgili parçaları kapsa; ilgisiz bilgileri aynı kartta ilişkilendirme. |
| Law of Proximity | Boşluk doğru ilişkiyi mi gösteriyor? | Etiket/alan ve satır/eylem ilişkisini dar ekranda da koru. |
| Law of Prägnanz | Temsil anlaşılır mı, yoksa kullanıcı şekli mi çözüyor? | Açık biçim ve etiket kullan; minimalizmi hedef hâline getirme. |
| Law of Similarity | Aynı görünenler aynı mı davranıyor? | Görünüm–anlam eşleşmesi kur; yalnızca renge dayanma. |
| Law of Uniform Connectedness | Çizgi/bağ gerçekten bir ilişkiyi mi temsil ediyor? | Bağın yönünü ve anlamını göster; ilişkiyi metinle de erişilebilir kıl. |
| Mental Model | Kullanıcı bu işlemin ne yapacağını düşünüyor? | Ürün iç yapısı yerine kullanıcı dili ve beklentileriyle tasarla. |
| Miller's Law | Ekranlar arasında belleğe ne yükleniyor? | Tanıma ve anlamlı gruplama kullan; menüye 7±2 kotası koyma. |
| Occam's Razor | Aynı ihtiyacı daha az varsayımla çözebilir miyiz? | Gereksiz mekanizmayı kaldır; gerekli açıklama/işlevi koru. |
| Paradox of the Active User | Kullanıcı okumadan başladığında ilerleyebiliyor mu? | Yaparken öğrenme, bağlamsal yardım ve geri bulunabilir rehber sun. |
| Pareto Principle | Hangi görevler değer ve sorunların çoğunu oluşturuyor? | Veriye göre önceliklendir; 80/20'yi ölçülmüş oran sayma. |
| Parkinson's Law | Gereksiz süre ve adım nerede oluşuyor? | Sürtünmeyi azalt; kullanıcıya yapay süre baskısı yaratma. |
| Peak-End Rule | Kritik an ve sonuç ne kadar anlaşılır/güvenilir? | Hata toparlanması ve kapanışı iyileştir; ara adımlardaki sorunu görmezden gelme. |
| Postel's Law | Güvenle normalize edilebilir çeşitlilik var mı? | Zararsız biçim esnekliği sağla; belirsiz anlamı sessizce değiştirme. |
| Selective Attention | Görev için gereken bilgi nerede kaçırılıyor? | Bilgiyi ilgili eyleme yaklaştır; her şeyi öne çıkarma. |
| Serial Position Effect | Sıra göreve mi, varsayılan hatırlama etkisine mi dayanıyor? | Görev mantığını koru; kritik bilgiye baş/son konumun ötesinde erişim sağla. |
| Tesler's Law | Gerekli karmaşıklığı kim taşıyor? | Sistem güvenle yapabiliyorsa üstlensin; kullanıcı kontrolünü koru. |
| Von Restorff Effect | Hangi tek fark gerçekten anlam taşıyor? | Anlamlı önceliği ayırt et; bütün öğeleri vurgulayarak etkiyi yok etme. |
| Working Memory | Kullanıcının zihninde taşıması gereken bağlam ne? | Karşılaştırmayı ve taslağı görünür tut; sabit kapasite sayısı varsayma. |
| Zeigarnik Effect | Kesinti sonrası işi sürdürmek kolay mı? | Taslak ve devam noktası sağla; bellek/geri dönüş artışı garanti etme. |

## 5. Çelişkileri çöz

Önce görev başarısı, erişilebilirlik, veri doğruluğu ve kullanıcı kontrolünü koru. Sonra bağlama göre hız, öğrenilebilirlik, yoğunluk ve görsel karakter arasında karar ver. İki ilke çatışıyorsa iki makul seçenek ve seçim gerekçesi sun.

| Gerilim | Çözüm yolu |
| --- | --- |
| Hick / Tesler | Seçeneği kaldırmadan önce gerekli olup olmadığını belirle; gelişmiş kontrole gerektiği yerde erişim bırak. |
| Fitts / yoğun dashboard | Büyük hedef ve yeterli ayrım sağla; önemli karşılaştırmaları gereksiz ekranlara dağıtma. |
| Jakob / yenilik | Kritik görevde tanıdık davranışı koru; yeni davranışı keşfedilebilir ve geri alınabilir kıl, deneyle karşılaştır. |
| Aesthetic / erişilebilirlik | Marka ifadesini kontrast, okunurluk, odak ve açık etiketlerle birlikte çöz. |
| Aşamalı gösterim / Working Memory | Sonraki adımda gereken özet ve seçimleri görünür tut; geri dönünce veriyi koru. |
| Flow / kritik onay | Düşük riskli işte geri alma; geri döndürülemez sonuçta açık, orantılı kontrol kullan. |
| Goal-Gradient / doğruluk | İlerlemeyi gerçek tamamlanma durumuna bağla; bilinmeyen sürede sahte yüzde verme. |
| Postel / veri bütünlüğü | Biçimi esnek kabul et; anlam, izin ve iş kurallarını açıkça doğrula. |
| AI akıcılığı / aşırı güven | AI çıktısını doğrulanabilir kanıtla destekle; kritik kararlarda doğrulama maliyetini düşür veya orantılı kontrol kapısı koy. |
| Dönüşüm hedefi / kullanıcı özerkliği | Sahte aciliyet, gizli ücret, zor iptal ve dalkavuk sohbet yönlendirmesini reddet; açık karşılaştırma ve eşdeğer çıkış sun. |

## 6. Önceliklendir

Şiddeti, kapsamı, kanıt güvenini ve uygulama maliyetini ayrı tut. Bunları matematiksel doğruluğu varmış gibi tek bir “UX puanı”na çarpma.

| Şiddet | Kullanıcı etkisi | Varsayılan sıra |
| --- | --- | --- |
| S4 — Engelleyici | Ana görev tamamlanamıyor, veri kaybı oluşuyor veya bir kullanıcı grubu temel göreve erişemiyor. | Önce çöz. |
| S3 — Ciddi | Sık/belirgin hata, büyük gecikme veya zor toparlanma var. | Sıradaki iyileştirme. |
| S2 — Orta | Tekrar eden ama aşılabilir sürtünme veya belirsizlik var. | Etki ve maliyetle planla. |
| S1 — Küçük | Görevi belirgin engellemeyen tutarlılık/görsel düzen sorunu var. | Uygun kapsamda birleştir. |
| S0 — Bilgi | Doğrulanmış sorun yok; olumlu bulgu veya araştırma fırsatı var. | Sorun listesine şişirme olarak ekleme. |

**Kapsam:** etkilenen görev/segment/sıklık; veri yoksa “bilinmiyor”. **Güven:** yüksek/orta/düşük ve neden. **Maliyet:** projeye göre göreli küçük/orta/büyük; tahmin olduğunu belirt. Ciddi fakat düşük güvenli iddiayı kesin hata gibi sunma; önce doğrulama adımını öner.

Bu ölçek skill'in çalışma yöntemidir; Laws of UX tarafından yayımlanmış standart değildir. Erişilebilirlik engelini yalnızca kullanıcı sayısı düşük diye küçük sayma.

## 7. Çıktıyı kullanılabilir hâle getir

İşin boyutuna uyarlayarak şu sırayla raporla:

1. **Sonuç:** en önemli kullanıcı sorunu ve önerilen yön.
2. **Kapsam/kanıt:** incelenen ekranlar, görevler, ortam; varsayımlar ve doğrulanamayanlar.
3. **Öncelikli bulgular:** aşağıdaki formatta somut düzeltmeler.
4. **Tasarım veya uygulama:** istenen wireframe, akış, metin, bileşen davranışı ya da kod.
5. **Doğrulama:** yapılan testler, kalan belirsizlikler ve önerilen ölçüm.
6. **Kaynak:** kullanılan ilke kartlarının dayandığı kamuya açık asıl URL'ler ve gerekli birincil kaynaklar. İç referans dosyalarını çalışma başvurusu olarak kullan; kullanıcıya verilen kaynakçada iç dosya yolları yerine özgün kaynakları göster.

| Alan | Yazılacak içerik |
| --- | --- |
| Kimlik ve yer | F-01, ekran/bileşen/akış adımı |
| Kanıt | Gözlem/ölçüm/hipotez/doğrulanamadı; ekran veya dosya referansı |
| Kullanıcı etkisi | Hangi görevin nasıl zorlaştığı |
| İlke | En açıklayıcı 1–3 ilke ve mekanizma |
| Öncelik | Şiddet, kapsam, güven ve maliyet ayrı ayrı |
| Değişiklik | Uygulanabilir yerleşim, metin, durum veya davranış |
| Ödünleşim | Hangi yarar karşılığında neyin değişeceği |
| Kabul ve test | Gözlenebilir koşul, ölçüm yöntemi, gereken ortam |

Kabul ölçütünü “daha sezgisel olsun” diye bırakma. Örneğin: “Gönderim başarısız olduğunda girilmiş alanlar korunur; sorun alanla ilişkilendirilir; kullanıcı klavyeyle düzeltip tekrar gönderebilir.” Hedef süre/yüzde verilmemişse sayı uydurma; başlangıç ölçümünü ve hedef belirleme adımını yaz.

## 8. Son kalite kontrolü

- Öneri gerçek bir göreve ve görülebilir kanıta bağlı mı?
- İlke açıklaması ile özgün tasarım hipotezi ayrılmış mı?
- Masaüstü/mobil, yeni/uzman kullanıcı veya ilgili segment farkı düşünülmüş mü?
- Gerekli seçenekler, etiketler ve bağlam sadeleştirme sırasında kaybolmuş mu?
- Klavye, odak, dokunma hedefi, kontrast ve ekran okuyucu için ilgili kontroller yapılmış mı?
- Yükleme, hata, iptal, geri alma ve sonuç mesajı ilgili yerlerde tanımlanmış mı?
- Kullanıcıya yanıltıcı ilerleme, saklı maliyet, zorlaştırılmış çıkış veya dalkavuk/manipülatif AI yönlendirmesi öneriliyor mu? Öneriliyorsa karanlık örüntü protokolüne göre düzelt.
- AI veya otonom ajan akışında kaynak/köken (provenance), durdurma/devralma, geri alma ve aşırı güven (overreliance) kontrolleri ele alındı mı?
- Nicel iddialar ölçüm veya birincil kaynağa dayanıyor mu?
- Doğrulanamayanları ve uygulamanın sınırlarını açıkça belirttin mi?
- Değişiklikten sonra aynı görevi tekrar kontrol edip kapsam yeterliyse işi tamamladın mı?
