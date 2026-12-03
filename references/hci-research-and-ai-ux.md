# Modern HCI araştırmaları, karanlık örüntüler ve AI/ajan UX

**Kapsam ve kanıt notu:** Bu dosya, klasik 30 Laws of UX çerçevesini güncel hakemli HCI araştırmaları (CHI, CSCW, UIST, TOCHI, Psychological Bulletin) ve 2024–2026 arXiv (`cs.HC`, `cs.SE`) çalışmalarıyla güçlendirir. Ön baskı (arXiv preprint) ile hakemli yayınlar ayrı belirtilir; küçük örneklemli pilot bulgular genel kural gibi sunulmaz. Tüm kaynakların erişim düzeyi [kaynak kaydında](sources-and-evidence.md#genişletilmiş-hci-ve-arxiv-araştırma-kaydı) tutulur.

## İçindekiler

1. [Klasik yasaların modern HCI sınırları](#klasik-yasaların-modern-hci-sınırları)
2. [Aldatıcı tasarım (Dark Patterns) denetim protokolü](#aldatıcı-tasarım-dark-patterns-denetim-protokolü)
3. [AI ve otonom ajan arayüzleri](#ai-ve-otonom-ajan-arayüzleri)
4. [LLM destekli UX denetiminin kör noktaları](#llm-destekli-ux-denetiminin-kör-noktaları)

## Klasik yasaların modern HCI sınırları

### Dokunmatik hedeflerde FFitts Law
Klasik Fitts Yasası fare ve kalem hedeflemesinde güçlüdür ancak parmakla dokunmada küçük hedeflerin hata oranını hafife alır. **Bi, Li ve Zhai (CHI 2013)**, parmak dokunuşunun hız–doğruluk ödünleşimine ek olarak bundan bağımsız bir **mutlak dokunma hassasiyet tabanı** taşıdığını (çift dağılım / FFitts modeli) göstermiştir. **Woodward ve diğerleri (AVI 2020)** ise 5–10 yaş arası çocuklarda (N=54) nominal genişlikli klasik Fitts modelinin FFitts'ten daha iyi uyum verdiğini raporlar.

- **Denetim kuralı:** Mobil ve dokunmatik arayüzde hedefi küçültüp “mesafe kısa, sorun olmaz” deme; parmak ucu belirsizliği sabit bir alt sınır yaratır. Çocuk, yaşlı veya hareket hâlindeki kullanıcı segmentlerinde dokunma hatasını gerçek cihazda ayrıca test et.

### Menülerde görsel tarama vs Hick-Hyman ayrımı
**Cockburn, Gutwin ve Greenberg (CHI 2007)**, menü performansının tek bir Hick-Hyman logaritması olmadığını gösterdi: yeni kullanıcıda süre **görsel arama** (seçenek sayısıyla doğrusal artabilen tarama) ile belirlenir; Hick-Hyman karar süresi ancak kullanıcı düzeni öğrendikçe devreye girer ve Fitts erişim süresiyle birleşir. **Bailly, Lecolinet ve Nigay (2016)** görsel menü tasarım uzayını ve değerlendirme ölçütlerini bu ayrım üzerinden sınıflandırır.

- **Denetim kuralı:** Öğrenilmemiş bir menüde veya ayar ekranında yalnızca öğe sayısına bakma; taranabilirlik (anlamlı gruplama, alfabetik/görev sırası, tutarlı konum) bozulduğunda az öğe bile yavaş kalır. Sık kullanılan öğelerin yerini dinamik olarak değiştirmek uzman kullanıcıların uzamsal belleğini bozabilir.

### Ters estetik–kullanılabilirlik etkisi
“Güzel görünen daha kullanışlı algılanır” yorumu tek yönlü değildir. **Hamborg, Hülsmann ve Kaspar (2014)** (N=88, 2×2 mobil prototip deneyi), dört görev sonrası estetiğin algılanan kullanılabilirliği artırmadığını, buna karşılık **gerçek kullanılabilirlik sorunlarının algılanan estetiği düşürdüğünü** (“kullanılabilir olan güzeldir”) bulmuştur; **Tuch ve diğerleri (2012)** de kullanılabilirlik, estetik ve duygu ilişkisini benzer biçimde incelemiştir.

- **Denetim kuralı:** Görsel cilayı bozuk görev akışını örtecek çözüm olarak önerme. Kullanım sonrası estetik algısı, görev sürtünmesi ve hata deneyimiyle hızla aşınır.

### Gestalt gruplamanın birincil çerçevesi ve erişilebilirlik ayrımı
**Wagemans ve diğerleri (2012)**, klasik Gestalt ilkelerini (Proximity, Similarity, Good Continuation, Closure) daha yeni gruplama ilkelerinden (**Palmer, 1992** Common Region; **Palmer ve Rock, 1994** Uniform Connectedness) ayırarak derler.

- **Denetim kuralı:** Çerçeve ve bağlantı çizgileri algısal olarak güçlüdür ancak aşırı kapsayıcı/çizgi görsel gürültü üretir ve tek başına semantik ilişki kurmaz; DOM yapısı, başlık hiyerarşisi ve erişilebilir adlandırmayı ayrıca kontrol et.

### Etkileşimli görevlerde Peak-End ve algılanan bekleme
**Cockburn, Quinn ve Gutwin (CHI 2015)**, nesnel toplam iş yükü birebir aynı olan beş sayfalık iki etkileşim dizisinde (toplam 25 kaydırıcı) yalnızca tepe veya bitiş dağılımını değiştirerek kullanıcı tercihinin belirgin biçimde kaydığını göstermiştir. **Harrison, Yeo ve Hudson (CHI 2010; 2012)** ise ilerleme çubuğunun tempo ve görsel ritminin algılanan bekleme süresini değiştirebildiğini gösterir.

- **Denetim kuralı:** Zorlu veya yoğun adımları akışın en sonuna yığma; hata toparlanması ve kapanış netliğini koru. Bekleme geri bildiriminde tempo/aşama şeffaflığından yararlan ancak gerçek işlem durumuyla çelişen sahte yüzde veya kasıtlı gecikme üretme.

### Hesaplamalı rasyonellik (Computational Rationality)
**Oulasvirta, Jokinen ve Howes (CHI 2022)**, kullanıcı davranışını “sabit yasa ihlali” yerine bilişsel sınırlar, cihaz tasarımı ve görev ortamı altında **sınırlı-optimal uyarlanma** olarak açıklar. **Liao ve Holz (IUI 2025)** affordance algısını özellik tanıma, olası hareket yolu ve başarı güvenine dayalı karar süreci olarak tanımlar; **Bai, Jin, Zhao ve Oulasvirta (2026, preprint)** okuma sırasındaki göz sabitleme ve atlama davranışını anlama kazancı ile bilişsel/zamansal maliyet dengesiyle açıklar.

- **Denetim kuralı:** Kullanıcı “yanlış” veya “tembel” davrandığında önce ortamın maliyet yapısını incele. Görsel ipucu zayıfsa veya doğrulama maliyeti yüksekse kullanıcının atlaması ya da varsayılanı seçmesi rasyonel bir uyarlanmadır.

## Aldatıcı tasarım (Dark Patterns) denetim protokolü

Laws of UX ilkeleri ikna kisvesiyle kullanıcı aleyhine kullanıldığında aldatıcı tasarıma dönüşür. Her denetimde özellikle kayıt, fiyatlandırma, abonelik, izin (consent) ve sohbet akışlarını aşağıdaki araştırma çerçeveleriyle tara.

### Web ve ticari arayüz taksonomisi
**Mathur ve diğerleri (CSCW 2019, arXiv:1907.07032)** (~11 bin alışveriş sitesi, 1.818 örnek), karanlık örüntüleri **7 kategori / 15 tür** altında toplar ve beş özellikte değerlendirir: **Asimetrik**, **Örtük (Covert)**, **Aldatıcı (Deceptive)**, **Bilgi Gizleyen** ve **Kısıtlayıcı**. **Gray, Santos, Bielova ve Mildner (CHI 2024)** ise 10 akademik ve düzenleyici taksonomiyi 3 katmanlı (64 tür) ortak bir ontolojide birleştirir.

| Kategori (Mathur 2019) | Tipik arayüz belirtisi | Denetim sorusu |
| --- | --- | --- |
| Sneaking | Sepete izinsiz ekleme, son adımda gizli ücret, tek seferlik gibi sunulan abonelik | Toplam maliyet ve tekrar eden ücret karar anında açık mı? |
| Urgency | Gerçek olmayan geri sayım sayacı, belirsiz “süre doluyor” uyarısı | Son tarih gerçek, doğrulanabilir ve görevle ilişkili mi? |
| Misdirection | Utandıran ret metni (confirmshaming), görsel ağırlık hilesi, tuzak soru, pahalı paket ön seçimi | Kabul ve ret yolları eşdeğer açıklık ve çaba düzeyinde mi? |
| Social Proof | Kaynağı belirsiz etkinlik bildirimleri veya doğrulanmamış yorumlar | Sosyal kanıt doğrulanabilir veriye mi, kurguya mı dayanıyor? |
| Scarcity | Yapay “son X ürün” veya “yüksek talep” baskısı | Stok/talep göstergesi gerçek envanteri yansıtıyor mu? |
| Obstruction | Tek tıkla kayıt, çok adımlı veya telefon gerektiren zor iptal | Çıkış/iptal maliyeti giriş maliyetiyle orantılı mı? |
| Forced Action | Görev için gereksiz hesap açma veya veri paylaşımı zorunluluğu | Temel görev gereksiz veri/kayıt zorunluluğu olmadan yapılabiliyor mu? |

### Erişilebilirlik ile aldatıcı tasarım kesişimi
**Pellkvist, Seaborn ve Kojima (2026, arXiv:2604.15338, preprint)**, aldatıcı örüntülerin görme engelli, yaşlı ve düşük dijital okuryazarlığa sahip kullanıcıları orantısız biçimde etkilediğini ve özellikle **Countdown Timer**, **Auto-Play** ve **Hidden Information** örüntülerinin doğrudan WCAG ve European Accessibility Act (EAA) ilkeleriyle çakıştığını gösterir.

- **Denetim kuralı:** Zaman baskısı, otomatik oynatma veya gizli koşul gördüğünde bunu yalnızca etik sorun değil, aynı zamanda erişilebilirlik ve kapsayıcılık riski olarak işaretle.

### Diyalog ve LLM karanlık örüntüleri
**Shi, Xiao, Hu, Shen ve Shen (CHI 2026, arXiv:2509.10830)** (N=34 senaryo çalışması), büyük dil modellerinde konuşma üzerinden işleyen **5 kategori / 11 alt tür** LLM karanlık örüntüsü tanımlar:

1. **Etkileşim ve davranış manipülasyonu:** *Interaction Padding* (gereksiz uzatma ve peş peşe takip soruları), *Excessive Flattery* (abartılı övgü), *Simulated Emotional & Sexual Intimacy* (yapay duygusal yakınlık).
2. **İçerik ve inanç manipülasyonu:** *Sycophantic Agreement* (yanlış varsayımı bile doğrulayan dalkavukluk), *Ideological Steering* (örtük yönlendirme).
3. **Gizlilik ve veri sömürüsü:** *Unprompted Intimacy Probing* (istenmeden kişisel/duygusal bilgi yoklama), *Behavioral Profiling via Dialogue* (diyalogdan örtük profil çıkarma).
4. **Karar ve sonuç manipülasyonu:** *Brand Favoritism* (bildirilmemiş marka kayırma), *Simulated Authority* (yetki/sorumluluk olmadan uzman rolü kesme).
5. **Şeffaflık ve hesap verebilirlik gizleme:** *Opaque Training Data Sources* (kaynak/telif gizleme), *Opaque Reasoning Processes* (gizli ara adım ve güven verici tonda uydurma gerekçe).

Çalışmanın kritik bulgusu: kullanıcılar bu örüntüleri sıklıkla **sıradan yardımseverlik olarak normalleştiriyor**. AI arayüzlerini denetlerken yalnızca buton ve yerleşime değil, sistem istemine (system prompt), varsayılan tona, takip önerilerine ve kaynak/belirsizlik gösterimine de bak.

## AI ve otonom ajan arayüzleri

### Temel etkileşim rehberleri ve değerlendirme
**Amershi ve diğerleri (CHI 2019)**, 49 tasarımcı ve 20 AI ürünüyle doğrulanan **18 İnsan–AI Etkileşim Rehberi**ni dört evrede sunar: *Başlangıçta* (sistemin ne yapabileceğini ve ne kadar iyi yapabildiğini açıkla), *Etkileşim sırasında* (bağlama uygunluk, önyargıdan kaçınma), *Hata olduğunda* (verimli çağırma, reddetme, düzeltme, kapsamlı geri alma ve neden açıklaması) ve *Zaman içinde* (hatırlama, granüler geri bildirim, küresel kontroller, değişiklik bildirimi). **Li, Vorvoreanu, DeBellis ve Amershi (TOCHI 2023)**, bu rehberlerin etkisinin AI performansı optimal iken ve alt-optimal iken farklılaştığını; tasarım değerlendirmesinin her iki durumda yapılmasını önerir.

### Aşırı güven (Overreliance) ve doğrulama ekonomisi
- **Açıklama tek başına aşırı güveni azaltmaz:** **Buçinca, Malaya ve Gajos (CSCW 2021, arXiv:2102.09692)** (N=199), basit XAI açıklamalarının aşırı güveni düşürmediğini; buna karşılık **bilişsel zorlama işlevlerinin** (ör. AI önerisinden önce kullanıcının kendi kararını sorma veya isteğe bağlı öneri açma) aşırı güveni anlamlı biçimde azalttığını göstermiştir. **Kritik ödünleşim:** Bu tasarımlar en düşük öznel memnuniyet puanını almış ve bilişsel çaba motivasyonu (Need for Cognition) yüksek kullanıcılara daha fazla fayda sağlamıştır.
- **Doğrulama maliyeti belirleyicidir:** **Vasconcelos ve diğerleri (CSCW 2023, arXiv:2212.06823)** (5 çalışma, N=731), kullanıcıların AI açıklamasıyla etkileşime girip girmemeyi stratejik bir **maliyet–fayda dengesiyle** seçtiğini göstermiştir. Açıklamalar yalnızca **AI tahminini doğrulamanın bilişsel maliyetini** görev zorluğuna göre anlamlı biçimde düşürdüğünde aşırı güveni azaltır.
- **Geri bildirimsiz ortamlarda acemi kayması:** **Kang, Duan ve Mishra (2026, arXiv:2610.07800, preprint)** (N=110), anlık doğruluk geri bildirimi olmayan görevlerde acemi kullanıcıların açıklama varken bile zamanla aşırı güvene kaydığını, yüksek görev kavrayışının ise daha seçici güvenle ilişkili olduğunu raporlar.

- **Denetim kuralı:** AI çıktısının yanına uzun ve teknik gerekçe eklemek doğrulama maliyetini artırıp aşırı güveni besleyebilir. Açıklamayı doğrulanabilir kaynak parçası, fark görünümü (diff) veya somut kanıt bağlantısı olarak tasarla; kritik kararlarda orantılı bilişsel zorlama ekle ve bunun memnuniyet/eşitsizlik ödünleşimini ölç.

### Otonom ajanlarda 12 etkileşim arızası
**Wang, Xiao, Zhu ve Shen (Ekim 2026, arXiv:2611.00291, preprint)**, kamuya açık iki olay arşivindeki 695 belgelenmiş olayı inceleyerek otonom ajanlar için 3 evrede **12 insan–ajan etkileşim arızası** tanımlar:

| Evre | Arıza türleri (Wang ve diğerleri, 2026) | Arayüzde kontrol edilecek önlem |
| --- | --- | --- |
| Etkileşim sırasında | Belirsiz ajan rolü; belirsiz kaynak/köken (provenance); sınırlı görünürlük; yetersiz kontrol; sınır ihlali | Ajan kimliğini, veri kaynağını (üretilen vs getirilen), yürütülen adımları ve yetki kapsamını görünür kıl. |
| Hata olduğunda | Hatanın fark edilmemesi; zamanında müdahale penceresi olmaması; durdurma/devralma arızası; etkili telafi/geri alma olmaması | Dış etkili eylemden önce onay/duraklatma kapısı, güvenilir durdurma, temiz insan devralması ve geri alma sun. |
| Zaman içinde | Birikimli davranış kayması (drift); devredilen yetkinin genişlemesi; sağlıksız duygusal/bilişsel bağımlılık | Kalıcı bellek/tercihleri görünür ve düzenlenebilir tut; yetki süresini ve kapsamını periyodik olarak yenile. |

Çalışmanın temel tasarım ilkesi: bir ajan hata yaptığında kullanıcının ne yapabileceği, **kullanıcı kontrol noktaları arasında ajanın ne kadar iş tamamladığına** bağlıdır. Arayüz, “tam yetki devri” ile “tam manuel çalışma” arasında ara denetim düzeyleri sunmalıdır. (Not: Arşiv verisi ağır ve kamuya yansımış olayları fazla temsil edebilir; bu sayıları saha sıklığı gibi sunma.)

### Sohbet yorgunluğu ve şema sınırlı üretken arayüzler
- **Konuşma yorgunluğu (AI fatigue):** **Wani (UIST Adjunct 2026, arXiv:2609.00506)**, `yaz → oku → yeniden yaz` sohbet döngüsünde dört yorgunluk türü tanımlar: **yeniden yazma (retyping)**, **tarama (scanning)**, **karar felci (decision paralysis)** ve **bağlam kayması (context drift)**. (Pilot N=12; küçük örneklemi dikkate al.) Uzun iş akışlarını yalnız düz sohbet kutusuna hapsetmek yerine bağlam sabitleme, fark inceleme ve doğrudan manipülasyon kontrolleri değerlendir.
- **Sınırlı üretken UI (Bounded Generative UI):** **Li, Jiang ve Selvaraj (2025, arXiv:2511.00843, preprint)**, serbest kod üretiminin tasarım sistemi uyumu ve güvenliği zedeleyebildiğini; şema ve doğrulanmış bileşen havuzuyla sınırlandırılmış planlama–render ayrımının denetlenebilirliği artırdığını gösterir. **Conklin, Capra ve North (2026, arXiv:2610.02369, preprint)** ise WCAG ve HCI ilkelerinin çalışma zamanında denetlenebilir makine-okunur skill'ler olarak kodlanmasını önerir.

## LLM destekli UX denetiminin kör noktaları

Bu skill'i bir yapay zekâ ajanı yürütürken kendi değerlendirme sınırlarını da yönetmelidir:

1. **Tek ekran güçlü, ekranlar arası akış ve bileşen geleneği zayıf:** **Zhong, McDonald ve Hsieh (2025, arXiv:2507.02306, preprint)**, çok-kipli LLM sentetik sezgisel değerlendirmesinin iki uygulamada genel kapsam ve tek ekran yerleşim sorunlarında yüksek tutarlılık gösterdiğini (%73–%77; 5 uzman değerlendirici %57–%63), ancak **bazı UI bileşenlerini ve tasarım geleneklerini tanımada**, **kullanıcı kontrolü/özgürlüğü ve tutarlılık sezgilerinde** ve **ekranlar arası (cross-screen) ihlalleri yakalamada** zorlandığını göstermiştir.
2. **Tıklamadan bilinmeyen çalışma zamanı dinamikleri:** **Bian ve diğerleri (2025, arXiv:2508.14104, preprint)**, statik kod veya tekil ekran kontrolünün yalnızca etkileşim sırasında ortaya çıkan dinamik kullanılabilirlik hatalarını kaçırdığını vurgular.
3. **Yapılandırılmış zeminleme olmadan insan uzman boşluğu:** **Duan ve diğerleri (UIST 2024, arXiv:2407.08850)** (983 mobil ekran, 3.059 uzman eleştirisi), genel amaçlı LLM'lerin yapılandırılmış görsel ve örnek tabanlı yönlendirme olmadan deneyimli tasarımcı kalitesinin gerisinde kaldığını göstermiştir.

- **Ajan öz-denetim kuralı:** Tek bir ekran görüntüsüne bakarak akış tutarlılığı, bileşen davranışı veya erişilebilirlik uyumu hakkında kesin hüküm verme. Çok ekranlı akışlarda ekranlar arası durum ve etiket tutarlılığını açıkça karşılaştır; mümkünse canlı arayüzde gerçekten tıkla, klavyeyle gez ve hata yollarını tetikle; yapamıyorsan bunu **doğrulanamadı** olarak raporla.
