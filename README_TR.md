# Laws of UX Agent Skill (`lawofux`)

[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg?style=flat-square)](LICENSE)
[![Validate](https://github.com/CycleChain/lawofux-skill/actions/workflows/validate.yml/badge.svg?style=flat-square)](https://github.com/CycleChain/lawofux-skill/actions/workflows/validate.yml)
[![Canlı Demo](https://img.shields.io/badge/demo-GitHub%20Pages-0f172a?style=flat-square)](https://cyclechain.github.io/lawofux-skill/)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-SKILL.md-5b5bd6?style=flat-square)](SKILL.md)
[![Kapsam](https://img.shields.io/badge/Laws%20of%20UX-30%20ilke-2ea44f?style=flat-square)](references/sources-and-evidence.md)

- [🌐 Etkileşimli Canlı Demo ve DOM Sondası](https://cyclechain.github.io/lawofux-skill/)
- [🇬🇧 English](README.md)

![Laws of UX Agent Skill genel görünüm](assets/social-preview.png)

> **Yapay zekâ kodlama ajanları için 30 Laws of UX ilkesini, güncel HCI araştırmalarını, karanlık örüntü kontrollerini, AI/ajan arayüz rehberlerini ve canlı DOM UX ölçümünü kapsayan kanıt temelli UI/UX tasarım ve denetim skill'i.**

`lawofux`, küresel kullanım için sade bir İngilizce çekirdek (`SKILL.md`, `scripts/`, `examples/`, `evals/`) ile çalışan ve çıktı dilini kullanıcının istemiyle otomatik eşleştiren (ör. Türkçe isteme Türkçe yanıt) açık kaynaklı bir Agent Skill'dir. Laws of UX ilke adlarını kaynaklarla doğrudan karşılaştırılabilmesi için İngilizce korur; ajanları görev odaklı denetimler, ödünleşim çözümlemeleri, erişilebilirlik kontrolleri, canlı DOM ölçümleri ve gözlenebilir kabul ölçütleri boyunca yönlendirir.

---

## Neleri Kapsar?

- **30 Laws of UX ilkesi ve 8 makale:** Birincil araştırmalar, kanıt sınırları ve sık yapılan yanlış yorumlarla birlikte dizinlenmiştir.
- **Hakemli HCI ve 2024–2026 arXiv dayanağı:** Dokunmatik hedefler için FFitts Yasası, menülerde görsel arama vs Hick-Hyman ayrımı, ters estetik–kullanılabilirlik bulgusu, birincil Gestalt temelleri, hesaplamalı rasyonellik ve etkileşimli Peak-End çalışmaları.
- **Aldatıcı tasarım (Dark Patterns) denetim protokolü:** Ticari, WCAG/EAA erişilebilirlik kesişimli ve diyalog/LLM karanlık örüntü kontrolleri (Mathur ve diğerleri CSCW 2019, Gray ve diğerleri CHI 2024, Pellkvist ve diğerleri 2026, Shi ve diğerleri CHI 2026).
- **İnsan–AI ve otonom ajan (Agentic UI) arayüz rehberi:** Aşırı güven ve doğrulama maliyet–fayda dengesi (Amershi ve diğerleri CHI 2019, Buçinca ve diğerleri CSCW 2021, Vasconcelos ve diğerleri CSCW 2023), 12 insan–ajan etkileşim arızası ve otonomi kontrol noktaları (Wang ve diğerleri 2026), sohbet yorgunluğu ve şema sınırlı üretken UI.
- **Kapsayıcı, bilişsel ve mobil ergonomi:** W3C COGA rehberi, WCAG 2.2 mobil/bilişsel sınırları, dokunma hedefi rehberleri, başparmak bölgesi kanıt sınırları ve RTL / Türkçe metin genişlemesi ([`references/inclusive-and-mobile-ux.md`](references/inclusive-and-mobile-ux.md)).
- **UX araştırma ve deney protokolleri:** Yönlendirmesiz kullanılabilirlik görev senaryoları, ölçüm ölçekleri (SEQ, UMUX-Lite, SUS, NASA-TLX) ve A/B deney koruma kuralları ([`references/research-and-experiments.md`](references/research-and-experiments.md)).
- **Bağımlılıksız canlı DOM UX sondası:** Hedef boyutu, metin kontrastı, eksik erişilebilir etiket ve `320px` yatay taşma kontrollerini *Doğrulanamadı* yerine *Ölçüm* düzeyine taşır ([`scripts/dom_ux_probe.js`](scripts/dom_ux_probe.js)).
- **OpenCV görsel ekran ayrıştırıcısı:** Statik ekran görüntülerini ve yerel uygulama karelerini (ör. Dear ImGui, mobil yakalamalar) dış çerçeve (chrome), kenarlıklı kutular, iç içe derinlik, iç dolgu (padding), içerik blokları, odak/salience noktaları ve kırpılmış parçalara ayırır ([`scripts/ui_vision_probe.py`](scripts/ui_vision_probe.py)).
- **Birleştirilebilir UI yığını uzantıları (`/lawofux --extend <stack>`):** Denetim ve kod üretimini `shadcn`, `bootstrap`, `imgui` veya kurulu harici herhangi bir UI skill'ine uyarlar; `lawofux` erişilebilirlik ve veri bütünlüğü sınırlarını korur ([`extensions/README.md`](extensions/README.md)).
- **Kanıt etiketleme, uçtan uca örnekler ve otomatik doğrulama:** *Gözlem*, *Ölçüm*, *Hipotez* ve *Doğrulanamadı* türlerini ayırır; uçtan uca örnek denetimler ([`examples/`](examples/checkout-audit.md)), değerlendirme senaryoları ([`evals/cases.json`](evals/cases.json)) ve CI doğrulaması ([`scripts/validate_skill.mjs`](scripts/validate_skill.mjs)) içerir.

## Depo Yapısı

```text
.
├── SKILL.md                                  # İngilizce ana skill talimatları, yönlendirme, 30 ilke haritası ve kontrol listesi
├── agents/
│   └── openai.yaml                           # Codex / ChatGPT / OpenAI Agents yapılandırması
├── assets/
│   ├── icon.svg                              # Skill ikonu
│   └── social-preview.png                    # 1280x640 sosyal önizleme kapağı
├── docs/
│   └── index.html                            # GitHub Pages etkileşimli Önce/Sonra vitrini ve canlı DOM sondası
├── examples/
│   ├── README.md                             # Örnek denetim ve çok-dilli kopyala-yapıştır bileşen dizini
│   ├── checkout-audit.md                     # Uçtan uca sentetik ödeme akışı denetimi, kod yaması ve kabul ölçütleri
│   ├── ai-assistant-audit.md                 # Uçtan uca sentetik AI ajan arayüzü denetimi ve kontrol noktası tasarımı
│   └── components/
│       ├── accessible-form-recovery.html     # Tek dosya HTML/CSS/JS hata koruyan erişilebilir form
│       ├── shadcn-ai-checkpoint.tsx          # React/Tailwind shadcn tarzı 4 durumlu AI ajan onay kapısı
│       ├── imgui-inspector-panel.cpp         # C++20 Dear ImGui DPI ölçekli araç paneli, Undo ve Danger Zone
│       └── swiftui-mobile-action-sheet.swift # SwiftUI 44pt FFitts/HIG başparmak bölgesi eylem ekranı
├── evals/
│   └── cases.json                            # Tetikleme, tetiklememe, uzantı ve epistemik kırmızı çizgi senaryoları (13)
├── extensions/
│   ├── README.md                             # /lawofux --extend <stack> sözleşmesi, otomatik algılama ve öncelik kuralları
│   ├── _template.md                          # Yeni UI çerçeveleri için 4 bölümlü asgari adaptör şablonu
│   ├── shadcn.md                             # shadcn/ui (Radix/Base UI + Tailwind) bileşenleri, tokenları ve tuzakları
│   ├── bootstrap.md                          # Bootstrap 5.3+ form, modal, koyu tema ve kontrast tuzakları
│   └── imgui.md                              # Dear ImGui C++ DPI ölçekleme, klavye navigasyonu, Danger Zone ve görsel sonda
├── scripts/
│   ├── dom_ux_probe.js                       # Bağımlılıksız çift-modlu UMD/Node DOM UX ölçüm sondası
│   ├── dom_ux_probe.test.mjs                 # Node 20/22 yerleşik birim ve VM testleri (16/16 geçer)
│   ├── ui_vision_probe.py                    # OpenCV + NumPy ekran görüntüsü çerçeve/border/içerik ayrıştırıcısı
│   ├── test_ui_vision_probe.py               # OpenCV görsel ayrıştırıcı için deterministik unittest paketi
│   └── validate_skill.mjs                    # Frontmatter, bağlantı, çapa, ikon, hijyen, eval ve uzantı doğrulayıcısı
├── .github/workflows/
│   ├── validate.yml                          # Node 20 & 22 matrisiyle sonda testlerini ve skill doğrulamasını çalıştıran CI
│   └── pages.yml                             # docs/index.html + scripts/dom_ux_probe.js'yi GitHub Pages'e yayınlar
└── references/
    ├── cognition-and-action.md               # 10 ilke (Aesthetic-Usability → Hick's Law) + 2 makale
    ├── perception-and-mental-models.md       # 10 ilke (Jakob's Law → Paradox of the Active User) + 3 makale
    ├── behavior-and-complexity.md            # 10 ilke (Pareto Principle → Zeigarnik Effect) + 2 makale
    ├── interface-playbook.md                 # Ürün örüntüleri (AI/ajan UI dahil), durumlar, WCAG 2.2, INP ve aktarım
    ├── hci-research-and-ai-ux.md             # Modern HCI sınırları, karanlık örüntüler, AI/ajan UX ve LLM denetim kör noktaları
    ├── inclusive-and-mobile-ux.md            # Bilişsel/nöroçeşitli erişilebilirlik (COGA), mobil dokunma, başparmak bölgesi ve RTL
    ├── research-and-experiments.md           # Kullanılabilirlik görev şablonu, UX metrikleri ve A/B deney koruma kuralları
    └── sources-and-evidence.md               # Kaynak dizini, birincil çalışmalar, arXiv/HCI kaydı ve kanıt sınıfları
```

## Kurulum

### Agent Skills CLI ile

```bash
npx skills add CycleChain/lawofux-skill
```

### Manuel Kurulum

Depoyu kullandığınız ajanın skill dizinine `lawofux` adıyla klonlayın:

```bash
# Evrensel (.agents)
git clone https://github.com/CycleChain/lawofux-skill.git ~/.agents/skills/lawofux

# Antigravity
git clone https://github.com/CycleChain/lawofux-skill.git ~/.gemini/config/skills/lawofux

# Codex
git clone https://github.com/CycleChain/lawofux-skill.git ~/.codex/skills/lawofux

# Claude Code
git clone https://github.com/CycleChain/lawofux-skill.git ~/.claude/skills/lawofux
```

## Kullanım

Skill'i doğrudan `/lawofux` veya `$lawofux` komutuyla çağırabilir ya da kullanılabilirlik, tasarım veya UX araştırması sorduğunuzda ajanın otomatik tetiklemesini sağlayabilirsiniz.

Örnek istemler:

- `/lawofux Bu ödeme akışını görev tamamlama, hata toparlanması, karanlık örüntüler ve erişilebilirlik açısından denetle.`
- `/lawofux --extend shadcn Bu yıkıcı abonelik silme modalını ve satır içi hata bildirimlerini mevcut shadcn/ui bileşenleriyle yeniden tasarla.`
- `/lawofux --extend bootstrap Bu Bootstrap 5 kayıt formunu floating-label kesilmesi, kontrast ve toast hataları açısından denetle.`
- `/lawofux Bu AI ajan iş akışını aşırı güven, kaynak gösterimi, durdurma/geri alma ve onay noktaları açısından incele.`
- `/lawofux Audit this signup form for cognitive load, error recovery, and mobile ergonomics with acceptance criteria.`

### OpenCV Ekran Görüntüsü Ayrıştırıcısı (`scripts/ui_vision_probe.py`)

DOM erişimi olmayan statik ekran görüntülerinde veya yerel masaüstü/mobil karelerde [`scripts/ui_vision_probe.py`](scripts/ui_vision_probe.py) (`opencv-python-headless` + `numpy`) çalıştırarak dış çerçeve (chrome), kenarlıklı kutu derinliği, iç dolgu (padding), içerik blokları, dikkat odakları, işaretli önizleme ve kırpılmış dilimler çıkarabilirsiniz:

```bash
python3 scripts/ui_vision_probe.py ekran.png --dpr 2.0 --out-dir /tmp/ux-vision --crop
python3 -m unittest discover -s scripts -p "test_*.py" -v
```

### Canlı DOM UX Sondası ve Doğrulama

**Playwright**, **ego-browser** veya **Chrome/Firefox DevTools** üzerinde canlı bir sayfayı denetlerken [`scripts/dom_ux_probe.js`](scripts/dom_ux_probe.js) modülünü masaüstü ve `320px` görünüm boyutlarında yükleyip `window.runDomUxProbe()` çağırarak hedef boyutu, kontrast, eksik etiket ve yatay taşma kontrollerini *Doğrulanamadı* yerine *Ölçüm* düzeyine çıkarabilirsiniz:

```js
// Klasik <script>, DevTools, Playwright, ego-browser veya Node 20/22 import ile çalışır
await page.setViewportSize({ width: 320, height: 568 });
await page.addScriptTag({ path: 'scripts/dom_ux_probe.js' });
const measurements = await page.evaluate(() => window.runDomUxProbe());
// İsteğe bağlı kapsam: window.runDomUxProbe(document, window, document.querySelector('#checkout'))
```

Bağımlılıksız birim testlerini ve depo doğrulamasını yerelde çalıştırın (Node 20 ve 22):

```bash
node --test scripts/dom_ux_probe.test.mjs
node scripts/validate_skill.mjs
```

## Uçtan Uca Örnekler ve Çok-Dilli Bileşenler

Tüm örnekler [examples/README.md](examples/README.md) dizininde, canlı etkileşimli vitrin https://cyclechain.github.io/lawofux-skill/ adresindedir:

- [E-Ticaret Ödeme Akışı Denetimi](examples/checkout-audit.md) — gizli abonelik ücreti, sahte geri sayım, `18×18 px` kapatma ikonu, hatada form sıfırlama ve confirmshaming → tam `lawofux` denetimi ve kod yaması.
- [AI Operasyon Asistanı Denetimi](examples/ai-assistant-audit.md) — onaysız dış eylem, kaynaksız özet, durdurma/geri alma eksikliği ve dalkavuk yönlendirme → kontrol noktalı durum tasarımı.
- [HTML/CSS Erişilebilir Form Kurtarma](examples/components/accessible-form-recovery.html) — sunucu hatasında geçerli girdileri koruyan tek dosya HTML/CSS/JS form (`1280px` ve `320px` canlı sonda `0` hata).
- [React / shadcn AI Onay Kapısı](examples/components/shadcn-ai-checkpoint.tsx) — kaynak rozetli, bilişsel zorlamalı, Durdur ve Geri Al destekli 4 durumlu kopyala-yapıştır bileşen.
- [Dear ImGui C++20 Araç Paneli](examples/components/imgui-inspector-panel.cpp) — DPI ölçekli Fitts hedefleri, Undo anlık görüntüsü, engellemesiz durum çubuğu ve ayrılmış Danger Zone.
- [SwiftUI Mobil Eylem Ekranı](examples/components/swiftui-mobile-action-sheet.swift) — FFitts + Apple HIG `>= 44×44 pt` hedefler, başparmak bölgesi birincil eylem ve Dynamic Type / VoiceOver etiketleri.

## Katkı ve Dil Politikası

- **İngilizce çekirdek:** Küresel katkıcıların ve kodlama ajanlarının doğrudan okuyup geliştirebilmesi için `SKILL.md`, `references/hci-research-and-ai-ux.md`, `agents/openai.yaml`, `scripts/`, `examples/`, `evals/`, `docs/` ve `README.md` İngilizce sürdürülür.
- **Türkçe derin referanslar:** `references/` altındaki diğer 7 ayrıntılı başvuru dosyası şu an Türkçe yazılmıştır (Laws of UX ilke adları İngilizce korunur) ve ajan tarafından herhangi bir yanıt dilinde uygulanabilir.
- **Katkı çağrısı:** Doğrulanmış birincil HCI kaynakları, yeni DOM sonda kontrolleri, örnek denetimler, değerlendirme senaryoları veya `references/*.md` için İngilizce çeviri PR'ları memnuniyetle kabul edilir.
- **PR açmadan önce:** Tüm kontrolleri yerelde doğrulayın:

```bash
node --test scripts/dom_ux_probe.test.mjs && node scripts/validate_skill.mjs
```

## Kaynak Gösterimi ve Kapsam

Bu skill, Jon Yablonski'nin [Laws of UX](https://lawsofux.com/) kaynağını (inceleme tarihi: 15 Kasım 2026) ve ilgili birincil akademik araştırmaları, [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [web.dev INP](https://web.dev/articles/inp) ve [IAB RFC 9413](https://www.rfc-editor.org/rfc/rfc9413.html) rehberlerini referans alır.

- Bu proje Laws of UX'ın **resmî ürünü** veya kitabının çevirisi değildir.
- `lawsofux.com` üzerindeki özgün metinler, illüstrasyonlar ve posterler **CC BY-NC-ND 4.0** ile lisanslıdır ve bu depoda yeniden üretilmez.
- Bu depodaki denetim iş akışı, karar tabloları, uygulama rehberi, sonda betikleri, örnekler ve kabul ölçütleri [CycleChain](https://cyclechain.io) tarafından hazırlanmış özgün sentezdir.

## Lisans

MIT Lisansı — ayrıntılar için [LICENSE](LICENSE) dosyasına bakın.
