# Algı, zihinsel modeller ve yalınlık

Bu referansta **Kaynak özeti**, ilgili sayfanın kısa açıklamasıdır. **Uygula**, **Sınır / yanlış yorum** ve **Denetle ve doğrula** bölümlerindeki arayüz örnekleri ve ölçüm önerileri bu skill için hazırlanmış özgün uygulama sentezidir; kaynakta raporlanmış deney sonucu veya zorunlu standart olarak sunulmaz. İlkeleri hedef kullanıcı, görev ve bağlamla değerlendir. İnceleme: 15 Kasım 2026.

## İçindekiler

- [Jakob’s Law](#jakobs-law)
- [Law of Common Region](#law-of-common-region)
- [Law of Proximity](#law-of-proximity)
- [Law of Prägnanz](#law-of-prägnanz)
- [Law of Similarity](#law-of-similarity)
- [Law of Uniform Connectedness](#law-of-uniform-connectedness)
- [Mental Model](#mental-model)
- [Miller’s Law](#millers-law)
- [Occam’s Razor](#occams-razor)
- [Paradox of the Active User](#paradox-of-the-active-user)
- [Familiar vs Novel](#familiar-vs-novel)
- [Onboarding for Active Users](#onboarding-for-active-users)
- [Designing with Occam’s Razor](#designing-with-occams-razor)

## Jakob’s Law

**Kaynak özeti:** Kullanıcılar tanıdıkları sistemlerden edindikleri davranış beklentilerini benzer ürünlere taşır.

**Uygula:**

1. Navigasyon, geri dönme, arama ve form kontrollerini hedef platformun tanıdık davranışıyla eşleştir; görünüm değiştiğinde kontrolün anlamını koru.
2. Yeni etkileşim önerisinde sağlayacağı görev faydasını ve öğrenme maliyetini yaz; büyük geçişlerde önizleme veya aşamalı geçişi değerlendir.

**Sınır / yanlış yorum:** Yenilik yasak değildir. Tanıdıklık hedef kitleye bağlıdır; rakibin hatasını kopyalamak ya da her üründe eski sürümü zorunlu tutmak bu ilkeden çıkmaz.

**Denetle ve doğrula:** Kullanıcı kontrolü kullanmadan önce sonucu doğru tahmin ediyor mu? Yeni ve deneyimli kullanıcıları ayrı değerlendir; ilk doğru eylem oranı, görev başarısı ve geri dönüş hatalarını karşılaştır.

**Kaynak:** [Jakob’s Law](https://lawsofux.com/jakobs-law/); [Familiar vs Novel](https://lawsofux.com/articles/2024/familiar-vs-novel/).

## Law of Common Region

**Kaynak özeti:** Ortak bir sınır veya zemin içinde bulunan öğeler ilişkili bir grup olarak algılanabilir.

**Uygula:**

1. Bir kaydın başlık, veri ve eylemlerini aynı kavramsal kapsayıcıda tut; ayrı kayıtların eylemlerini belirsiz ortak alana yerleştirme.
2. Önce boşluk ve başlıkla gruplamayı dene; ilişki hâlâ belirsizse sınır veya ortak zemin ekle.

**Sınır / yanlış yorum:** Çok sayıda iç içe kutu kalabalık yaratabilir. Görsel kapsayıcı programatik grup anlamına gelmez; başlık, liste, alan grubu ve erişilebilir adlandırmayı ayrıca doğrula. Tarihsel Gestalt ilkelerinin tümünü tek döneme atfetme; Common Region sonraki araştırmalarda da geliştirilmiştir.

**Denetle ve doğrula:** Hangi eylemin hangi kaydı etkilediği açık mı? Yanlış veri–eylem eşleştirme oranını, farklı genişliklerde ve uzun içerikte karşılaştır.

**Kaynak:** [Law of Common Region](https://lawsofux.com/law-of-common-region/); [Palmer, 1992](https://doi.org/10.1016/0010-0285(92)90014-s); [Wagemans ve diğerleri, 2012](https://doi.org/10.1037/a0029333); [NN/G: Common Region](https://www.nngroup.com/articles/common-region/). NN/G yazısı sınırların aşırı kullanımını da ele alır; özgün deney makalesi olarak sunma.

## Law of Proximity

**Kaynak özeti:** Yakın yerleşmiş öğeler ortak işlev veya anlam taşıyan bir küme olarak görülebilir.

**Uygula:**

1. Etiket, alan, yardım ve hata metnini birlikte konumlandır; farklı gruplar arasındaki boşluğu grup içindeki ilişkiden ayırt et.
2. Mobil kırılımlarda, uzun çevirilerde ve büyütmede ilişkili öğelerin yanlış komşuyla gruplanmadığını kontrol et.

**Sınır / yanlış yorum:** İlkeden evrensel piksel aralığı veya zorunlu oran çıkarma. Yakınlığı artırmak için etkileşim hedeflerini birbirine sıkıştırma. Boşluk görsel ilişkiyi destekler; etiket bağlantısı ve okuma sırasını tek başına kurmaz.

**Denetle ve doğrula:** Açıklamanın üstteki mi alttaki mi alana ait olduğu karışıyor mu? Hata bulma süresini ve yanlış alan düzeltme sayısını gerçek içerikle ölç.

**Kaynak:** [Law of Proximity](https://lawsofux.com/law-of-proximity/); [Wagemans ve diğerleri, 2012](https://doi.org/10.1037/a0029333).

## Law of Prägnanz

**Kaynak özeti:** Karmaşık veya belirsiz görseller daha yalın, düzenli bir bütün şeklinde yorumlanmaya eğilimlidir.

**Uygula:**

1. Ana yapıyı tutarlı hizalama, anlaşılır siluet ve anlamlı tipografi seviyeleriyle kur.
2. Hiyerarşiye, durum ayrımına veya göreve katkı yapmayan süsleri kaldır; karmaşık ilişkileri etiketlerle açıkla.

**Sınır / yanlış yorum:** Yalın algı, gerekli bilgiyi saklamak veya her ekranı seyrek tasarlamak demek değildir. Yoğun uzman arayüzlerini görev gereksinimiyle değerlendir; estetik sadeliği görev başarısının yerine koyma.

**Denetle ve doğrula:** İlk bakışta ana görev ve bölüm yapısı doğru anlaşılıyor mu? Kısa bakış sonrası bölüm tanıma doğruluğunu gerçek görevin başarı oranıyla birlikte değerlendir.

**Kaynak:** [Law of Prägnanz](https://lawsofux.com/law-of-pr%C3%A4gnanz/); [Wagemans ve diğerleri, 2012](https://doi.org/10.1037/a0029333).

## Law of Similarity

**Kaynak özeti:** Renk, biçim, büyüklük veya hareket benzerliği, ayrı duran öğeleri ilişkili gösterebilir.

**Uygula:**

1. Aynı işlevi aynı bileşen ve durum diliyle göster; tıklanabilir bağlantı stilini statik etikette kullanma.
2. Seçili, hata ve başarı durumlarını renk yanında metin, ikon veya biçimle de ayırt et; tasarım sistemindeki anlam eşleşmesini koru.

**Sınır / yanlış yorum:** Benzer görünüm aynı davranışın kanıtı değildir. Renk tek başına anlam taşımamalı; bu erişilebilirlik gereği ayrıca standartlarla kontrol edilmelidir.

**Denetle ve doğrula:** Kullanıcı hangi öğelerin etkileşimli olduğunu ve hangisinin seçildiğini doğru ayırt ediyor mu? Tıklanabilirlik ve durum tanıma hatalarını, klavye kullanımını ve renk dışındaki ipuçlarının yeterliliğini değerlendir.

**Kaynak:** [Law of Similarity](https://lawsofux.com/law-of-similarity/); [Wagemans ve diğerleri, 2012](https://doi.org/10.1037/a0029333).

## Law of Uniform Connectedness

**Kaynak özeti:** Görsel bir bağla birleştirilmiş öğeler, bağlantısız öğelerden daha ilişkili algılanabilir.

**Uygula:**

1. Adım göstergesi ve süreç diyagramında yalnızca gerçek ilişkilere çizgi veya ok ekle; yönün sıra, neden veya bağımlılık anlamını belirt.
2. Aynı ilişkileri etiketli sıra, liste veya tabloyla erişilebilir biçimde de ifade et; bağlantı uçlarını ilgili öğelerle açıkça eşleştir.

**Sınır / yanlış yorum:** Dekoratif oklarla zorunlu işlem sırası veya veri akışı ima etme. Ortak çerçeve kullanımı Common Region ile örtüşebilir; her bulguyu iki ayrı sorun olarak sayma. Çizgi, ekran okuyucuya ilişki aktarmak için tek başına yeterli değildir.

**Denetle ve doğrula:** Kullanıcı çizginin ne anlama geldiğini doğru açıklayabiliyor mu? Yön ve bağımlılık yorumlama doğruluğunu görsel ve metinsel temsillerde karşılaştır.

**Kaynak:** [Law of Uniform Connectedness](https://lawsofux.com/law-of-uniform-connectedness/); [Palmer ve Rock, 1994](https://doi.org/10.3758/bf03200760); [Wagemans ve diğerleri, 2012](https://doi.org/10.1037/a0029333).

## Mental Model

**Kaynak özeti:** Kullanıcı, sistemin nasıl işlediğine dair inançlarını yeni durumları tahmin etmek ve eylem seçmek için kullanır.

**Uygula:**

1. Eylemden önce kullanıcının beklediği sonucu sor; sistem terimlerini kullanıcının görev diliyle eşleştir.
2. Otomatik kayıt, senkronizasyon, taslak, paylaşım ve yayınlama gibi görünmez durumları açık durum metinleriyle anlat.

**Sınır / yanlış yorum:** Tasarımcının modeli kullanıcı modeli değildir; aynı ürünün farklı kullanıcılarında farklı beklentiler olabilir. Varsayımsal persona üretimini araştırma kanıtı olarak sunma. Yanlış modeli sürdürmek yerine gerektiğinde sistemi ve açıklamayı düzelt.

**Denetle ve doğrula:** Kullanıcı kaydetme ile yayınlamayı veya geri dönme ile hiyerarşide yukarı çıkmayı karıştırıyor mu? Think-aloud çalışmasında beklenti–sonuç uyuşmazlıklarını kaydet; bilgi mimarisinde card sorting ve tree testing kullan.

**Kaynak:** [Mental Model](https://lawsofux.com/mental-model/); [NN/G: Mental Models](https://www.nngroup.com/articles/mental-models/); affordance ve sınırlı rasyonellik için [Liao ve Holz, 2025](https://doi.org/10.1145/3708359.3712114).

## Miller’s Law

**Kaynak özeti:** Site, 7±2 ifadesini gereksiz arayüz sınırına dönüştürmemeyi; anlamlı gruplama, önceki bilgi ve bağlamı dikkate almayı özellikle belirtir.

**Uygula:**

1. Karşılaştırma için gerekli bilgiyi görünür bırak; kullanıcıdan önceki ekranın verisini ezberlemesini isteme.
2. Alanları anlamlı kümelere ayır; menü veya adım sayısını kullanıcı görevi ve bulma testine göre belirle.

**Sınır / yanlış yorum:** Menüye yedi, ekrana beş veya modern bellek bulgularına dayanarak dört öğe kotası koyma. Görünür seçenekleri tarama, anlık hatırlama ve mutlak yargı farklı işlerdir. Cowan’ın belirli koşullardaki 3–5 anlamlı birimi de genel UI sınırı değildir.

**Denetle ve doğrula:** İşlem hatırlamaya gerek kalmadan tamamlanıyor mu? Bağlam değişimindeki geri dönüşleri, yanlış karşılaştırmaları ve bellek kaynaklı hataları ölç.

**Kaynak:** [Miller’s Law](https://lawsofux.com/millers-law/); [Miller 1956, özgün makale metni](https://psychclassics.yorku.ca/Miller/); [Cowan 2010, yazar özeti](https://pubmed.ncbi.nlm.nih.gov/20445769/).

## Occam’s Razor

**Kaynak özeti:** Eşit yeterlilikte açıklamalar arasında daha az varsayım tercih edilir; site bunu işlevi koruyarak gereksiz arayüz karmaşıklığını azaltmaya uyarlar.

**Uygula:**

1. Her alanın, adımın ve kontrolün görev katkısını gerekçelendir; aynı sonucu veren alternatifleri kullanıcı çabası ve hata riskiyle karşılaştır.
2. Öğeyi kaldırırken sağladığı bilgi, denetim veya hata kurtarma imkânının korunduğunu doğrula.

**Sınır / yanlış yorum:** En az ekran, tıklama veya kod her zaman en iyi deneyim değildir. Gizlenmiş navigasyon, kaldırılmış etiket ve açıklanmayan varsayılanlar karmaşıklığı kullanıcıya taşıyabilir.

**Denetle ve doğrula:** Sadeleştirme bilgi bulmayı veya hata kurtarmayı zorlaştırdı mı? Görev başarısı ve toplam tamamlama süresini karşılaştır; tıklama sayısını tek başına başarı ölçütü yapma.

**Kaynak:** [Occam’s Razor](https://lawsofux.com/occams-razor/); [Designing with Occam’s Razor](https://lawsofux.com/articles/2017/designing-with-occams-razor/).

## Paradox of the Active User

**Kaynak özeti:** İnsanlar sıklıkla önce görevi yapmaya yönelir ve başlangıçta belge okumaya zaman ayırmak istemez.

**Uygula:**

1. İlk değer üreten göreve erişim sağla; rehberliği ilgili eylemin bağlamına taşı ve gerektiğinde atlanabilir tut.
2. Yeniden bulunabilen yardım, örnek veri ve güvenli deneme alanı sun; ilk turu geçmiş kullanıcıyı desteksiz bırakma.

**Sınır / yanlış yorum:** “Kimse hiçbir zaman okumaz” evrensel gerçek değildir. Kritik izin veya işlem bilgisini saklama. Yalnızca hover ile açılan araç ipucunu tek yardım kaynağı yapma.

**Denetle ve doğrula:** Turu atlayan kullanıcı temel işi başarabiliyor ve yardımı yeniden bulabiliyor mu? İlk başarılı göreve kadar süreyi, aktivasyonu, yardım bulmayı ve hata kurtarmayı ölç.

**Kaynak:** [Paradox of the Active User](https://lawsofux.com/paradox-of-the-active-user/); [Onboarding for Active Users](https://lawsofux.com/articles/2024/onboarding-for-active-users/).

## Familiar vs Novel

**Uygulama sentezi:** Her sıradışı etkileşim için görev faydasını, beklenen öğrenme maliyetini, erişilebilir eşdeğeri ve başarı ölçütünü yaz. İşlemsel panelde doğruluk ve hızlı öğrenmeyi; deneyimsel tanıtım sitesinde keşif amacını değerlendir. Temel navigasyon ve erişimi her iki bağlamda da doğrula. Makale; farklılaşma, yeni teknoloji veya sürpriz hedeflerinde yeniliğe alan tanırken hedef kitle araştırmasını ister. Rakipten farklı görünmeyi tek başına kullanıcı faydası sayma. Tanıdık ve yeni alternatifi aynı görevle karşılaştır; ilk kullanım maliyeti ile sonraki kullanım kazancını ayrı ölç. Makaledeki ürünleri tarihsel örnek olarak kullan; güncel özellik iddiası gerekiyorsa yeniden doğrula.

**Kaynak:** [Familiar vs Novel](https://lawsofux.com/articles/2024/familiar-vs-novel/).

## Onboarding for Active Users

**Uygulama sentezi:** Önce yapılacak gerçek görevi belirle; ilk başarı için gerekmeyen eğitimi ilgili adıma taşı. Yardımı atlama, kapatma ve yeniden bulmayı destekle. Makale bağlamsal ipuçlarını, aşamalı öğrenmeyi ve tekrar açılabilen başlangıç alanlarını örnekler. İlk kullanım, deneyimli kullanıcı ve turu atlayan kullanıcı için ayrı kabul ölçütleri yaz. Eğitim tamamlama oranını tek amaç yapma; ilk gerçek görev başarısını, hata kurtarmayı ve sonraki kullanımda hatırlamayı ölç. Araç ipucunu klavye ve dokunmayla erişilebilir kıl; sürekli gerekli bilgiyi görünür bırak. Her kullanıcıyı aynı sırada eğitmek yerine yardımın iş sırasında bulunmasını sağla.

**Kaynak:** [Onboarding for Active Users](https://lawsofux.com/articles/2024/onboarding-for-active-users/).

## Designing with Occam’s Razor

**Uygulama sentezi:** Ekleme ve kaldırma önerilerinin ikisinden de görev gerekçesi iste. Makaledeki yaklaşımı izleyerek en basit yeterli çözümle başla; karmaşıklığı somut ihtiyaç oluştuğunda ekle. Görünür sadelik, davranışın anlaşılmasını veya geri alınabilmesini bozuyorsa öneriyi yeniden tasarla. Alternatifleri aynı görev, veri ve kullanıcı grubuyla karşılaştır. Tasarım eleştirisinde her öğenin hangi ihtiyacı karşıladığını ve daha yalın eşdeğerinin bulunup bulunmadığını tartış. “Daha temiz görünüyor” ifadesini kabul ölçütü yapma. Sadeleştirmenin ardından bilgi bulma, önemli durumları anlama ve hata kurtarma başarısını tekrar kontrol et. Gereksiz görseli silmekle gerekli açıklamayı silmeyi ayır.

**Kaynak:** [Designing with Occam’s Razor](https://lawsofux.com/articles/2017/designing-with-occams-razor/).
