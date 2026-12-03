# Kullanıcı araştırması, ölçüm anketleri ve deney koruyucuları

**Kapsam ve kanıt notu:** Bu dosya, [arayüz uygulama rehberindeki ölçüm planını](interface-playbook.md#ölçüm-planı) yönlendirmesiz test şablonu, yöntem sınırları, standart UX anketleri ve istatistiksel deney koruyucularıyla somutlaştırır. Tasarım ilkeleri hipotez üretir; geçerlilik gerçek kullanıcı davranışı ve uygun ölçümle sınanır. Tüm yeni kaynakların erişim düzeyi [kaynak kaydında](sources-and-evidence.md#bilişsel-erişilebilirlik-mobil-ergonomi-ve-ux-ölçüm-kaynakları) belgelenmiştir.

## Bölüm dizini

1. [Yönlendirmesiz kullanılabilirlik testi görev şablonu](#yönlendirmesiz-kullanılabilirlik-testi-görev-şablonu)
2. [Yöntem seçim rehberi](#yöntem-seçim-rehberi)
3. [Standart UX anketleri seçim tablosu](#standart-ux-anketleri-seçim-tablosu)
4. [Örneklem, istatistik ve A/B deney koruyucuları](#örneklem-istatistik-ve-ab-deney-koruyucuları)

## Yönlendirmesiz kullanılabilirlik testi görev şablonu

Kullanıcıya arayüz etiketini veya menü yolunu söylemek testi “komut takip etme” egzersizine çevirir. Her görev kartını aşağıdaki dört alanla hazırla:

```markdown
Görev ID / Segment: [Örn. G1 — İlk kez kullanan mobil müşteri]
Bağlam: [Gerçekçi durum; ürün jargonu ve ekran adı kullanma]
  Örnek: "Geçen ay ödediğiniz abonelik faturasını muhasebeye göndermeniz gerekiyor."
Hedef (UI etiketi vermeden): [Kullanıcının ulaşmak istediği iş sonucu]
  Örnek: "İlgili belgeyi indirip paylaşılabilir hâle getirin."
Gözlenebilir başarı ölçütü:
  - Yardımsız başarı: Doğru dönemin PDF faturasına ipucu almadan ulaşır ve indirir.
  - Kısmi başarı: Yanlış ekrana girer veya filtrede takılır ancak kendi kendine toparlar.
  - Başarısızlık: Yanlış belge indirir, görevden vazgeçer veya moderatör yönlendirmesi gerekir.
```

### Görev yazımında sık yapılan hatalar

| Yönlendirici (kaçın) | Yönlendirmesiz (kullan) | Neden önemli |
| --- | --- | --- |
| “Ayarlar > Faturalandırma'ya girip faturayı indir.” | “Geçen ayki ödeme belgesini muhasebeye göndermek için indirin.” | Menü ve etiket bulunabilirliğini gerçekten ölçer. |
| “Bu yeni filtreyi beğendiniz mi, kolay mıydı?” | “Stokta olan ve 1.000 TL altındaki iki seçeneği karşılaştırın.” | Nezaket yanlılığı yerine gözlenebilir davranış üretir. |
| “Üye olun, kart ekleyin, plan yükseltin ve fatura indirin.” | Tek bir atomik iş sonucu (ör. yalnız doğru planı seçme ve toplamı doğrulama). | Hangi adımda kırılma olduğunu ayrıştırır. |

### Sesli düşünme (think-aloud) için yönlendirmesiz sondaj soruları

- **Duraksamada:** “Şu an ekranda neye bakıyorsunuz?” / “Burada ne görmeyi bekliyordunuz?”
- **Beklenmedik sistem tepkisinde:** “Buna tıkladığınızda ne olacağını düşünmüştünüz?”
- **Seçim anında:** “Bu seçenekler arasında nasıl karar verdiniz?”
- **Görev sonunda:** “Bu adımda sizi en çok düşündüren veya şaşırtan yer neresiydi?”
- **Kaçın:** “Sağ üstteki ikonu gördünüz mü?”, “Bu buton açık değil miydi?”, “Sizce bunu kullanır mıydınız?” gibi yönlendirici veya varsayımsal sorular.

**Yürütme kuralı:** Birden fazla görev varsa öğrenme etkisini azaltmak için görev sırasını dengele. Katılımcı tamamen tıkanırsa ancak o zaman müdahale et ve bu denemeyi kesinlikle **yardımsız başarı** olarak sayma.

## Yöntem seçim rehberi

Her araştırma yöntemi yalnızca belirli bir belirsizliği çözer; bir yöntemin çıktısını diğerinin kanıtı gibi sunma:

| Yöntem | Ne zaman seç | Neyi kanıtlar | Neyi KANITLAYAMAZ |
| --- | --- | --- | --- |
| **Sesli düşünme testi (Think-aloud)** | Prototip veya canlı akışta zihinsel model çatışmalarını, kritik hataları ve kurtarma yollarını bulmak için. | Tıkanma mekanizması, etiket yanlış anlaması, hata sonrası toparlanma ve görünürlük sorunları. | Nüfus geneli dönüşüm oranı, doğal görev hızı (konuşma süreyi uzatır), uzun dönem tutunma. |
| **İlk tıklama testi (First-click testing)** | Ana ekran, navigasyon veya açılış düzeninde kullanıcının doğru başlangıç noktasını seçip seçmediğini ölçmek için. | İlk yönelim doğruluğu, görsel hiyerarşi ve birincil eylem fark edilebilirliği. | Çok adımlı form/akış tamamlaması, hata kurtarma ve etkileşim ergonomisi. |
| **Ağaç testi (Tree testing)** | Görsel tasarım ve arama kutusu olmadan menü hiyerarşisi ile kategori adlarını tek başına sınamak için. | Bilgi mimarisinin bulunabilirliği, etiket örtüşmesi ve doğru kategoriye doğrudan ulaşma. | Sayfa içi görsel düzen, arama motoru performansı, dokunmatik veya klavye etkileşimi. |
| **Kart sıralama (Card sorting)** | Bilgi mimarisini kurmadan önce kullanıcı kavram gruplarını (açık) veya önerilen kategori adlarını (kapalı) görmek için. | Kullanıcıların zihinsel kümeleme eğilimleri ve terminoloji yakınlıkları. | Gerçek görevde bulunabilirlik (sonuç her zaman ağaç testi veya görev testiyle doğrulanmalıdır). |

- **Nitel keşif vs nicel ölçüm ayrımı:** “Neden takılıyorlar?” sorusu için küçük örneklemli gözlem ve think-aloud yeterlidir; “Değişiklik ne kadar fark yarattı?” sorusu için daha büyük örneklemle nicel kıyaslama veya kontrollü deney gerekir.

## Standart UX anketleri seçim tablosu

Öznel algıyı rastgele sorularla değil, psikometrik geçerliliği incelenmiş standart ölçeklerle ölç:

| Ölçek ve kaynak | Zamanlama | Yapı | Ne için uygun | Kritik sınır ve kullanım uyarısı |
| --- | --- | --- | --- | --- |
| **SEQ** — [Sauro ve Dumas, CHI 2009](https://doi.org/10.1145/1518701.1518946) | Görev sonrası (post-task) | Tek soru, 1–7 Likert (*“Genel olarak bu görev ne kadar kolay veya zordu?”*) | Görevler arası algılanan zorluğu düşük yükle karşılaştırma; küçük örneklemde duyarlıdır. | Ürün geneli memnuniyet veya nesnel başarı ölçütü değildir; görev tamamlama ve hatalarla birlikte raporla. |
| **UMUX-Lite** — [Lewis, Utesch ve Maher, CHI 2013](https://doi.org/10.1145/2470654.2481287) | Çalışma sonrası (post-study) | 2 madde, 1–7 Likert (*gereksinimleri karşılama* + *kullanım kolaylığı*) | Uzun anketin yük olduğu akışlarda kullanışlılık + algılanan kullanılabilirlik; SUS korelasyonu `.81`. | İki madde alt boyut teşhisi vermez; regresyon dönüşümüyle SUS'a yaklaştırılabilir ancak ayrıntılı tanı yerine geçmez. |
| **SUS** — [Brooke, 1996](https://doi.org/10.1201/9781498710411-35) | Çalışma sonrası (post-study) | 10 madde (5 olumlu, 5 olumsuz), 0–100 bileşik puan | Sürüm, yeniden tasarım veya rakip arası algılanan kullanılabilirlik kıyaslaması. | **SUS puanı yüzde (%) DEĞİLDİR!** “68 = %68 başarılı” diye sunma; erişilebilirlik veya görev başarısı kanıtı değildir. |
| **NASA-TLX** — [Hart ve Staveland, 1988](https://doi.org/10.1016/S0166-4115%2808%2962386-9); [Hart, 2006](https://doi.org/10.1177/154193120605000909) | Görev / senaryo sonrası | 6 öznel iş yükü boyutu: Zihinsel, Fiziksel, Zamansal talep, Performans, Çaba, Hayal kırıklığı | Karmaşık panel, otomasyon ve AI doğrulama akışlarında bilişsel yük kaynağını ayrıştırma. | İkili ağırlıklandırma uzun sürer; pratikte ağırlıksız **Raw TLX (RTLX)** yaygındır, ancak ağırlıklı ve ağırlıksız puanları aynı kıyaslamada karıştırma. |

### Puanlama ve yorumlama koruyucuları

- **Öznel puan nesnel hatayı örtmez:** Kullanıcı yüksek kolaylık puanı verip yanlış tutarla veya yanlış kayıtta işlem tamamladıysa nesnel hata öncelikli bulgudur.
- **Alt boyutları koru:** UMUX-Lite'ta *kullanışlılık* ile *kolaylık*, NASA-TLX'te ise *Zihinsel Talep* ile *Zamansal Talep* veya *Hayal Kırıklığı* ayrı tasarım kararları gerektirir; yalnızca tek toplama bakıp kaynağı kaybetme.
- **Küçük örneklemde abartıdan kaçın:** `N=6` oturumda SUS veya SEQ ortalamasındaki küçük farkları istatistiksel olarak kanıtlanmış üstünlük gibi sunma; dağılımı ve gözlenen görev hatalarını yan yana ver.

## Örneklem, istatistik ve A/B deney koruyucuları

### “5 kullanıcı hataların %85'ini bulur” sezgisinin sınırları

- **Modelin kapsamı:** [Nielsen ve Landauer (INTERCHI 1993)](https://doi.org/10.1145/169059.169166), 11 çalışmada sorun keşfini sabit ortalama yakalama olasılığıyla Poisson süreci olarak modeller; aynı çalışma orta ölçekli bir örnekte maliyet–fayda tepe noktasını 4, toplam maliyete değer değerlendirme sayısını ise 16 olarak kestirir.
- **Ampirik değişkenlik:** [Faulkner (2003)](https://doi.org/10.3758/BF03195514), 60 kullanıcıyı test edip rastgele alt kümeler çektiğinde 5 kişilik kümelerin sorunların **%55'i ile %99'u** arasını yakaladığını göstermiştir. En düşük yakalama oranı 10 kullanıcıda **%80**'e, 20 kullanıcıda **%95**'e çıkmıştır.
- **Pratik karar kuralı:** 5 kullanıcı, **homojen bir hedef kitle ve dar bir görev grubunda** ağır ve sık sorunları erken görüp yinelemek için kaba bir keşif sezgisidir — evrensel garanti veya “üründe düşük hata oranı kanıtı” değildir. Farklı kullanıcı rolleri, cihazlar veya yardımcı teknoloji grupları varsa her kritik segmenti ayrıca planla.

### Raporlama disiplini ve A/B deney koruyucuları

- **Küçük nitel N'i nüfus yüzdesi gibi raporlama:** `N=5` testte “kullanıcıların %60'ı başarısız oldu” yazma; bunun yerine **“5 katılımcıdan 3'ü fatura tarih filtresinde takıldı”** şeklinde ham sayıyı ve bağlamı ver.
- **Tamamlama, hata ve süreyi birlikte sun:** Yalnızca başarılı denemelerin süresini ölçüp başarısızlıkları dışarıda bırakma; yardımsız tamamlama, yardımlı tamamlama, başarısızlık ve kritik hata sıklığını ayrı raporla.
- **Birincil ve koruyucu metrikleri önceden kaydet:** Büyük ölçekli çevrimiçi kontrollü deneylerde ([Kohavi ve diğerleri, KDD 2013](https://doi.org/10.1145/2487575.2488217)) tek bir tıklama veya dönüşüm metriğine bakmak ürün kalitesini gizlice aşındırabilir. Deney başlamadan birincil başarı metriğinin yanına **koruyucu metrikleri (guardrails)** sabitle: hata oranı, iptal/iade, destek bileti artışı, sayfa yanıt gecikmesi ve erişilebilirlik/tamamlama kaybı.
- **Erken bakıp durdurma (peeking) ve düşük güçlü sahte kazanımlardan kaçın:** Sabit ufuklu p-değerlerini ve güven aralıklarını deney sürerken sürekli izleyip olumlu göründüğü anda testi kesmek yanlış pozitif oranını şişirir ([Johari ve diğerleri, KDD 2017](https://doi.org/10.1145/3097983.3097992)). Örneklem büyüklüğünü ve süreyi (haftalık döngüleri kapsayacak biçimde) önceden sabitle ya da sürekli izleme gerekiyorsa her zaman geçerli (*always-valid*) ardışık yöntem kullan; düşük güçlü (*underpowered*) gösterişli küçük farkları kesin kazanım diye satma.

### A/B deneyi başlatmadan önce 5 maddelik ön kontrol

1. **Hipotez ve mekanizma:** Hangi kullanıcı davranışının neden değişeceği deneyden önce yazılı mı?
2. **Birincil metrik:** Tek ve net birincil başarı metriği sabitlendi mi (sonradan en iyi görüneni seçmek yok)?
3. **Koruyucu metrikler:** Hata oranı, iptal/iade, destek talebi, yanıt süresi ve erişilebilirlik/tamamlama regresyonu izleniyor mu?
4. **Süre ve örneklem kilidi:** Minimum anlamlı etki büyüklüğü, gerekli örneklem ve haftalık döngüyü kapsayan bitiş tarihi önceden belirlendi mi?
5. **Karar eşiği:** Kazanım nötr veya belirsiz çıkarsa hangi sürümün korunacağı (varsayılan olarak basit olanı tutma) önceden tanımlı mı?

### Bulgu ve ölçüm raporlama şablonu

Araştırma veya deney çıktısını paylaşırken aşağıdaki alanları ayır; gözlem, ölçek puanı ve ürün kararını tek cümlede eritme:

| Rapor alanı | Zorunlu içerik | Kaçınılacak hata |
| --- | --- | --- |
| **Katılımcı ve kapsam** | Ham sayı (`N=6`), rol/segment, cihaz ve ortam (ör. mobil canlı prototip). | Küçük `N`'i yüzde olarak veya “tüm kullanıcılar” diye genellemek. |
| **Görev performansı** | Yardımsız başarı, yardımlı başarı, başarısızlık, kritik hata ve süre dağılımı. | Başarısız denemeleri dışarıda bırakıp yalnızca başarılıların süresini vermek. |
| **Öznel ölçüm** | Kullanılan standart ölçek (SEQ, UMUX-Lite, SUS, NASA-TLX) ve alt boyut notu. | SUS puanını yüzde (`%`) saymak veya nesnel hatayı yüksek puanla örtmek. |
| **Koruyucu metrikler** | Deneyde hata oranı, iptal, destek talebi, yanıt hızı ve erişilebilirlik etkisi. | Yalnız tıklama/dönüşüm artışını paylaşıp yan etkileri gizlemek. |
| **Kanıt düzeyi ve sınır** | Ne doğrulandı, ne test edilmedi, hangi belirsizlik sürüyor? | İlk tıklama veya kart sıralamayı uçtan uca akış kanıtı sunmak. |
