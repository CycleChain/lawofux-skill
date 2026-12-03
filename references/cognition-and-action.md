# Biliş, karar ve etkileşim

Bu referanstaki **Kaynak özeti** bölümlerini Laws of UX'ın kısa kavramsal açıklamaları olarak oku. **Uygula** ve **Denetle ve doğrula** bölümlerini bu skill için hazırlanmış özgün tasarım önerileri olarak kullan; kaynaklarda yürütülmüş deneylerin sonuçları gibi sunma. Her öneriyi hedef kullanıcı, görev, cihaz ve mevcut kanıtla değerlendir. Davranışsal göstergelerden doğrudan zihinsel durum teşhisi çıkarma.

## İçindekiler

- [Aesthetic-Usability Effect](#aesthetic-usability-effect)
- [Choice Overload](#choice-overload)
- [Chunking](#chunking)
- [Cognitive Bias](#cognitive-bias)
- [Cognitive Load](#cognitive-load)
- [Doherty Threshold](#doherty-threshold)
- [Fitts’s Law](#fittss-law)
- [Flow](#flow)
- [Goal-Gradient Effect](#goal-gradient-effect)
- [Hick’s Law](#hicks-law)
- [Makale: Design Principles for Reducing Cognitive Load](#makale-design-principles-for-reducing-cognitive-load)
- [Makale: UX Psychology: Google Search](#makale-ux-psychology-google-search)

## Aesthetic-Usability Effect

- **Kaynak özeti:** Görsel beğeni, algılanan kullanım kolaylığını ve küçük sorunlara toleransı etkileyebilir; değerlendirmede kullanılabilirlik sorunlarını örtebilir.
- **Uygula:** Görsel tutarlılığı ve okunabilirliği ana görevi destekleyecek şekilde geliştir. Estetik beğeniyi görev başarısı, hata ve yardım ihtiyacından ayrı değerlendir.
- **Sınır / yanlış yorum:** Çekici görünümü işlevsel kalite veya erişilebilirlik kanıtı sayma. Katılımcı tasarımı beğendi diye gözlenen başarısızlığı rapordan çıkarma. Ters etki de geçerlidir: güncel deneyler düşük kullanılabilirliğin kullanım sonrası algılanan estetiği düşürdüğünü (“kullanılabilir olan güzeldir”) gösterir.
- **Denetle ve doğrula:** “Kullanıcı beğendiğini söylediği ekranda görevi doğru ve yardımsız tamamlayabiliyor mu?” sorusunu sınayarak aynı görev için başarı, süre, hata ve yardım istemeyi kaydet; öznel beğeniyle ayrı karşılaştır.
- **Kaynak:** [Laws of UX](https://lawsofux.com/aesthetic-usability-effect/). Birincil çalışmalar: [Kurosu ve Kashimura, 1995](https://chi1995.acm.org/proceedings/shortppr/mk_bdy.htm); [Hamborg, Hülsmann ve Kaspar, 2014](https://doi.org/10.1155/2014/946239); [Tuch ve diğerleri, 2012](https://doi.org/10.1016/j.chb.2012.03.024).

## Choice Overload

- **Kaynak özeti:** Çok sayıdaki seçenek bazı koşullarda karar vermeyi zorlaştırabilir; karşılaştırma, önceliklendirme ve daraltma araçları bu yükü yönetebilir.
- **Uygula:** Seçenekleri ortak özellik sırası ve anlaşılır ölçütlerle karşılaştırılabilir yap. Kullanıcının tercihlerini yansıtan filtreler sun; önerilen seçeneğin gerekçesini açıkla ve alternatifleri erişilebilir bırak.
- **Sınır / yanlış yorum:** “Daha az seçenek her zaman daha iyidir” sonucunu çıkarma. Meta-analizler bağlamın önemini gösterir: karmaşıklık, görev güçlüğü, tercih belirsizliği ve karar amacı sonucu değiştirebilir. Her fiyat tablosunu rastgele üç pakete indirme.
- **Denetle ve doğrula:** “Kullanıcı hangi ölçüte göre karar vereceğini biliyor mu?” sorusunu görevle sınayarak karar süresi, erteleme/vazgeçme, seçim güveni ve sonradan değiştirmeyi ölç; yeni ve deneyimli kullanıcıları ayır.
- **Kaynak:** [Laws of UX](https://lawsofux.com/choice-overload/). Araştırma sentezleri: [Scheibehenne ve diğerleri, 2010](https://doi.org/10.1086/651235); [Chernev ve diğerleri, 2015](https://chernev.com/wp-content/uploads/2017/02/ChoiceOverload_JCP_2015.pdf).

## Chunking

- **Kaynak özeti:** İlişkili bilgi parçalarını anlamlı gruplarda toplamak taramayı, ilişkileri fark etmeyi ve kavramayı destekler.
- **Uygula:** Form bölümlerini ve içerik gruplarını kullanıcının görev dilinde adlandır. Grup içinde başlık, açıklama ve eylem sırasını tutarlı tut; gruplar arasındaki ayrımı anlamsal ilişkiye göre kur.
- **Sınır / yanlış yorum:** Bilgiyi rastgele yedişerli parçalara ayırma. Her parçayı karta dönüştürmek veya aşırı iç içe bölüm kullanmak anlaşılabilirlik sağlamaz. Grubun büyüklüğünü görev ve içeriğe göre seç.
- **Denetle ve doğrula:** “Kullanıcı grup başlığından hangi bilgiyi bulacağını doğru tahmin ediyor mu?” sorusunu sınayarak hedef bilgiye ulaşma süresi, yanlış gruba gitme ve içerik kavrama hatalarını ölç.
- **Kaynak:** [Laws of UX](https://lawsofux.com/chunking/). İlişkili kavramlar: Miller’s Law, Working Memory ve Law of Proximity.

## Cognitive Bias

- **Kaynak özeti:** Zihinsel kestirmeler karar vermeyi hızlandırabilirken sistematik yargı hataları da üretebilir; farkındalık bunları bütünüyle ortadan kaldırmaz.
- **Uygula:** Tasarım hipotezini destekleyen ve çürüten gözlemleri birlikte ara. Araştırma görevlerini yönlendirmeden yaz; başarı ölçütünü bulguları görmeden tanımla ve farklı kullanıcı gruplarını kapsa.
- **Sınır / yanlış yorum:** Her davranışı gelişigüzel bir yanlılık etiketiyle açıklama. Bir ekran görüntüsünden kullanıcının zihinsel nedenini bildiğini iddia etme. Yanlılık bilgisini sahte kıtlık, gizli maliyet veya zorlaştırılmış iptal tasarlamak için kullanma.
- **Denetle ve doğrula:** “Olumsuz bulgular aynı ölçütlerle değerlendirildi mi?” sorusunu yanıtlamak için gözlem kayıtlarını ve önceden belirlenmiş ölçütleri karşılaştır; bağımsız değerlendirmede uyuşmayan yorumları belirt.
- **Kaynak:** [Laws of UX](https://lawsofux.com/cognitive-bias/). Aldatıcı tasarım ve LLM manipülasyon denetimi için [karanlık örüntüler protokolüne](hci-research-and-ai-ux.md#aldatıcı-tasarım-dark-patterns-denetim-protokolü) bak ([Mathur ve diğerleri, 2019](https://arxiv.org/abs/1907.07032); [Gray ve diğerleri, 2024](https://doi.org/10.1145/3613904.3642436); [Shi ve diğerleri, 2026](https://arxiv.org/abs/2509.10830)). Sayfanın önerdiği kitapları ayrıca okumadan okunmuş kanıt gibi gösterme.

## Cognitive Load

- **Kaynak özeti:** Görevi anlamak ve yürütmek zihinsel kaynak gerektirir; görevin gerektirdiği çabayla gereksiz sunum ve etkileşim yükünü ayırmak gerekir.
- **Uygula:** Önceki seçimleri, kritik değerleri ve görev durumunu ihtiyaç duyulan ekranda görünür tut. Tekrar veri girişini azalt; açıklamayı ilgili alanın yanına yerleştir ve karmaşık işleri anlaşılır ara durumlarla destekle.
- **Sınır / yanlış yorum:** Metni veya kontrolü gizlemek yükü ortadan kaldırmayabilir; hatırlama ve keşif yüküne dönüştürebilir. Zor bir alanın bütün karmaşıklığını görsel sadeleştirmeyle çözebileceğini varsayma.
- **Denetle ve doğrula:** “Kullanıcı ekranda bulunabilecek hangi bilgiyi hafızasında taşımak zorunda?” sorusunu izle; geri dönüş, alan düzeltme, yardım kullanımı, görev başarısı ve görev sonrası öznel çabayı birlikte değerlendir.
- **Kaynak:** [Laws of UX](https://lawsofux.com/cognitive-load/) ve aşağıdaki [ilgili makale](#makale-design-principles-for-reducing-cognitive-load).

## Doherty Threshold

- **Kaynak özeti:** Sayfa yaklaşık 400 ms altındaki etkileşim yanıtını dikkat ve üretkenlikle ilişkilendirerek bekleme sırasında geri bildirim verilmesini önerir.
- **Uygula:** Girdinin alındığını hızla ve belirgin biçimde göster; aynı işlemin yanlışlıkla yeniden başlatılmasını önle. Uzayan işlemlerde gerçek durum veya aşamayı, gerekiyorsa iptal ve yeniden denemeyi sun.
- **Sınır / yanlış yorum:** 400 ms'yi her işlem için evrensel kalite eşiği veya modern web performans standardı sayma. İlk geri bildirimi gerçek tamamlanmayla karıştırma. Sayfadaki yapay gecikme ve doğruluğundan bağımsız ilerleme önerilerini otomatik uygulama; ölçülemeyen ilerlemeyi sahte yüzdeyle gösterme.
- **Denetle ve doğrula:** “Eylemin alındığı, devam ettiği ve tamamlandığı ayırt ediliyor mu?” sorusunu sınayarak ilk geri bildirim ile gerçek tamamlanma sürelerini ayrı ölç; p50/p95, ağ/cihaz koşulları, tekrar tıklama ve terk oranını kaydet.
- **Kaynak:** [Laws of UX](https://lawsofux.com/doherty-threshold/). İlerleme çubuğu temposu ve algılanan bekleme için: [Harrison, Yeo ve Hudson, 2010](https://doi.org/10.1145/1753326.1753556); [Harrison ve diğerleri, 2012](https://doi.org/10.4018/978-1-4666-1628-8.ch016). Tarihsel sistem yanıtı gözlemini güncel üründe ölçmeden genelleme.

## Fitts’s Law

- **Kaynak özeti:** Bir hedefe erişme süresi hedefin mesafesi ve boyutuyla ilişkilidir; yeterli hedef alanı, aralık ve erişilebilir konum gerekir.
- **Uygula:** Görünür ikonu ve gerçek etkileşim alanını ayrı incele; gerekli alanı büyüt. Birlikte kullanılan eylemleri erişilebilir konumlandırırken silme gibi tehlikeli eylemleri yanlış seçime karşı ayır.
- **Sınır / yanlış yorum:** Formülden herkes için sabit milisaniye veya piksel sınırı çıkarma. Parmakla dokunmada küçük hedefler klasik Fitts'ten ayrılır: **FFitts Yasası** (Bi, Li ve Zhai, 2013), parmak ucunun hız–doğruluktan bağımsız mutlak bir hassasiyet tabanı taşıdığını gösterir; çocuklarda (Woodward ve diğerleri, 2020) model uyumu ayrıca farklılaşır. Büyük etkileşim alanı küçük metni okunabilir yapmaz. Fare, dokunma, klavye ve yardımcı teknoloji deneyimlerini birbirinin yerine kullanma; erişilebilirlik ölçütlerini ayrıca uygula.
- **Denetle ve doğrula:** “Hedefin tamamı etkileşimli mi, komşu hedef yanlışlıkla seçiliyor mu?” sorusunu farklı giriş yöntemleriyle sınayarak doğru seçim, hata, düzeltme ve erişim süresini ölç.
- **Kaynak:** [Laws of UX](https://lawsofux.com/fittss-law/). Birincil çalışmalar: [Fitts, 1954](https://doi.org/10.1037/h0055392); [MacKenzie, 1992](https://doi.org/10.1207/s15327051hci0701_3); [Bi, Li ve Zhai, 2013 (FFitts)](https://doi.org/10.1145/2470654.2466180); [Woodward ve diğerleri, 2020](https://doi.org/10.1145/3399715.3399844).

## Flow

- **Kaynak özeti:** Görev güçlüğüyle beceri arasındaki denge, kontrol hissi ve ilgili geri bildirim yoğun odaklanmayı destekleyebilir.
- **Uygula:** Kritik görev sırasında ilgisiz modal ve bildirimleri azalt; giriş ve ilerleme kaybını önle. Yeni kullanıcıya bağlamsal rehber, deneyimli kullanıcıya keşfedilebilir kestirmeler sun.
- **Sınır / yanlış yorum:** Uzun oturumu kendiliğinden iyi deneyim veya flow kanıtı sayma. Ayrılmayı zorlaştırma; ara verme, kaydetme ve çıkış seçeneklerini koru. Her iş akışını oyunlaştırmak gerekmez.
- **Denetle ve doğrula:** “Göreve hizmet etmeyen hangi kesintiler bağlamı bozuyor?” sorusunu gözleyerek kesinti, bağlamı yeniden kurma ve ilerleme kaybını kaydet; sonuçları görev başarısı ve kullanıcının değerlendirmesiyle birlikte yorumla.
- **Kaynak:** [Laws of UX](https://lawsofux.com/flow/). Bireysel deneyimi yalnız etkileşim telemetrisiyle teşhis etme.

## Goal-Gradient Effect

- **Kaynak özeti:** Hedefe yaklaşıldığı algısı çabayı artırabilir; görünür ilerleme bazı görevlerde devam etme isteğini destekleyebilir.
- **Uygula:** Tamamlanan ve kalan işi gerçek görev yapısına uygun göster. Kullanıcının emeğini koruyan devam etme akışı sağla; önceden tamamlanan adımları açıklanabilir biçimde işaretle.
- **Sınır / yanlış yorum:** Kalan işi olduğundan az gösterme veya sona yaklaşırken sürpriz zorunluluk ekleme. Ödül kartındaki açık bonus damgası, yazılımda sahte işlem yüzdesi göstermeyi haklı çıkarmaz. Sadakat programı sonucu her onboarding akışında aynı etkiyi garanti etmez.
- **Denetle ve doğrula:** “İlerleme göstergesi gerçek kalan işle uyumlu mu?” sorusunu adım bazında sınayarak terk, tamamlanma, kaldığı yerden devam etme ve hata oranını ölç; hızlanma uğruna kalitenin düşmediğini kontrol et.
- **Kaynak:** [Laws of UX](https://lawsofux.com/goal-gradient-effect/). Doğrudan bağlantılı çalışma: [Kivetz, Urminsky ve Zheng, 2006](https://home.uchicago.edu/ourminsky/Goal-Gradient_Illusionary_Goal_Progress.pdf).

## Hick’s Law

- **Kaynak özeti:** Seçeneklerin sayısı ve karmaşıklığı karar süresini etkileyebilir; zaman açısından kritik seçimleri anlaşılır biçimde sadeleştirmek yararlı olabilir.
- **Uygula:** Her adımın temel kararını belirle; ilişkili seçenekleri anlamlı ve karşılaştırılabilir gruplarda sun. Öğrenilmesi gereken özellikleri ihtiyaç anında tanıt; kullanıcıyı seçeneklerin varlığından habersiz bırakma.
- **Sınır / yanlış yorum:** Laboratuvar seçim-tepki ilişkisini her menünün süresini hesaplayan genel kurala dönüştürme. **Cockburn, Gutwin ve Greenberg (2007)**, yeni kullanıcıların menüde logaritmik Hick-Hyman yerine **görsel arama** yaptığını; Hick-Hyman karar süresinin ancak düzen öğrenildikçe devreye girdiğini gösterir. Seçenek gizlemek arama ve hatırlama maliyetini artırabilir. Öğrenilmiş görevleri veya gerekli karşılaştırmaları yalnız seçenek sayısı yüzünden bölme.
- **Denetle ve doğrula:** “Sorun seçenek çokluğu mu, belirsiz etiket veya karar ölçütü mü?” sorusunu sınayarak doğru ilk karar, karar süresi, geri dönüş ve tüm görevin tamamlanmasını ölç.
- **Kaynak:** [Laws of UX](https://lawsofux.com/hicks-law/). Birincil çalışmalar: [Hick, 1952](https://journals.sagepub.com/doi/10.1080/17470215208416600); [Cockburn, Gutwin ve Greenberg, 2007](https://doi.org/10.1145/1240624.1240723); [Bailly, Lecolinet ve Nigay, 2016](https://doi.org/10.1145/3002171).

## Makale: Design Principles for Reducing Cognitive Load

[2015 tarihli kaynak](https://lawsofux.com/articles/2015/design-principles-for-reducing-cognitive-load/), gereksiz unsurları azaltma, tanıdık örüntüler, düzenlenebilir varsayılanlar, önceki bilgiyi yeniden kullanma, okunabilirlik ve açıklayıcı ikon etiketlerini tartışır. Bu yaklaşımı görev bazında uygula: önce kullanıcının amacını yaz, sonra her kontrol ve bilginin bu amaca katkısını incele. Bir seçeneği kaldırmadan önce keşfedilebilirliğin ve karşılaştırmanın bozulmadığını doğrula. Simgelerin anlamını yalnız tasarımcının aşinalığına dayandırma; gerektiğinde görünür metin ekle. Girdi tekrarı ve hatırlama ihtiyacının azalıp azalmadığını kullanıcı göreviyle ölç. Makaledeki ürün ve ikon örneklerini tarihsel bağlamda değerlendir; evrensel veya güncel davranış kanıtı sayma. Başarıyı yalnız daha az içerikle değil, doğru anlama ve görevi tamamlama ile değerlendir.

## Makale: UX Psychology: Google Search

[2020 tarihli kaynak](https://lawsofux.com/articles/2020/ux-psychology-google-search/), arama girişine odaklanmayı, tahminlerle giriş çabasını azaltmayı, filtreleri sonuç bağlamında sunmayı ve sorguyu görünür tutmayı çözümlemektedir. Bu örnekten görev sürekliliği için yararlan: kullanıcı sonuç ekranına geçtiğinde sorgu, filtre ve düzenleme imkânı korunmalı. Sonuçları tutarlı bilgi sırası ve ayırt edilebilir gruplarla düzenle; ilgili ek seçenekleri ihtiyaç duyuldukları yerde göster. Giriş çabasındaki kazancı yanlış öneri, keşif ve geri dönüş maliyetiyle birlikte ölç. Makaledeki Google ekranlarını bugünkü ürünün doğrulanmış görünümü gibi sunma; bunlar tarihsel örneklerdir. Bir çerçeveyle gruplanmış içeriği açıklarken Common Region ile Uniform Connectedness ayrımını kontrol et; makaledeki etiketleri mekanik olarak tekrar etme.
