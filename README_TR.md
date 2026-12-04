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

`lawofux`, küresel katkıcılar ve token verimliliği için **%100 İngilizce çekirdek** (`SKILL.md`, ASCII çapalı 9 `references/*.md` modülü, `extensions/`, `scripts/`, `examples/`, `evals/`) ile çalışan ve çıktı dilini kullanıcının istemiyle otomatik eşleştiren (ör. Türkçe isteme Türkçe yanıt) açık kaynaklı bir Agent Skill'dir. Laws of UX ilke adlarını kaynaklarla doğrudan karşılaştırılabilmesi için İngilizce korur; ajanları görev odaklı denetimler, ödünleşim çözümlemeleri, erişilebilirlik kontrolleri, canlı DOM ölçümleri ve gözlenebilir kabul ölçütleri boyunca yönlendirir.

---

## Neleri Kapsar?

- **30 Laws of UX ilkesi ve 8 makale:** Birincil araştırmalar, kanıt sınırları ve sık yapılan yanlış yorumlarla birlikte dizinlenmiştir.
- **Hakemli HCI ve 2024–2026 arXiv dayanağı:** Dokunmatik hedefler için FFitts Yasası, menülerde görsel arama vs Hick-Hyman ayrımı, ters estetik–kullanılabilirlik bulgusu, birincil Gestalt temelleri, hesaplamalı rasyonellik ve etkileşimli Peak-End çalışmaları.
- **Aldatıcı tasarım (Dark Patterns) denetim protokolü:** Ticari, WCAG/EAA erişilebilirlik kesişimli ve diyalog/LLM karanlık örüntü kontrolleri (Mathur ve diğerleri CSCW 2019, Gray ve diğerleri CHI 2024, Pellkvist ve diğerleri 2026, Shi ve diğerleri CHI 2026).
- **İnsan–AI ve otonom ajan (Agentic UI) arayüz rehberi:** Aşırı güven ve doğrulama maliyet–fayda dengesi (Amershi ve diğerleri CHI 2019, Buçinca ve diğerleri CSCW 2021, Vasconcelos ve diğerleri CSCW 2023), 12 insan–ajan etkileşim arızası ve otonomi kontrol noktaları (Wang ve diğerleri 2026), sohbet yorgunluğu ve şema sınırlı üretken UI.
- **Kapsayıcı, bilişsel ve mobil ergonomi:** W3C COGA rehberi, WCAG 2.2 mobil/bilişsel sınırları, dokunma hedefi rehberleri, başparmak bölgesi kanıt sınırları ve RTL / Türkçe metin genişlemesi ([`references/inclusive-and-mobile-ux.md`](references/inclusive-and-mobile-ux.md)).
- **Çok-çerçeveli UI bileşen en iyi uygulamaları:** 14 doğrulanmış resmî belgeden (W3C APG, GOV.UK, Apple HIG, React Aria, Base UI, Radix, DaisyUI, Shoelace, PrimeVue, Vuetify, Kobalte, GTK4/Libadwaita, Godot 4, Textual) türetilen 8 bileşen değişmezi ve örüntü matrisi ([`references/component-best-practices.md`](references/component-best-practices.md)).
- **UX araştırma ve deney protokolleri:** Yönlendirmesiz kullanılabilirlik görev senaryoları, ölçüm ölçekleri (SEQ, UMUX-Lite, SUS, NASA-TLX) ve A/B deney koruma kuralları ([`references/research-and-experiments.md`](references/research-and-experiments.md)).
- **Bağımlılıksız canlı DOM UX sondası:** Hedef boyutu (WCAG 2.2 SC 2.5.8 satır içi istisnaları dahil), CSS Color 4 (`oklch()`/`oklab()`/`display-p3`) metin kontrastı, Open Shadow DOM taraması, eksik erişilebilir etiket, `320px` yatay taşma ve birleşik `findings[]` çıktısını *Doğrulanamadı* yerine *Ölçüm* düzeyine taşır ([`scripts/dom_ux_probe.js`](scripts/dom_ux_probe.js)).
- **OpenCV görsel ekran ayrıştırıcısı:** Statik ekran görüntülerini ve yerel uygulama karelerini (ör. Dear ImGui, mobil yakalamalar) PNG `pHYs` Retina otomatik DPR, piksel tahmini WCAG yerel kontrast (`lowContrastBlocks`), `--compare` önce/sonra farkı, dış çerçeve (chrome), kenarlıklı kutular, iç içe derinlik, iç dolgu (padding), içerik blokları, odak/salience noktaları, kırpılmış parçalar ve birleşik `findings[]` olarak ayrıştırır ([`scripts/ui_vision_probe.py`](scripts/ui_vision_probe.py)).
- **Birleştirilebilir UI yığını uzantıları (`/lawofux --extend <stack>`):** Denetim ve kod üretimini 8 yerleşik adaptöre (`shadcn`, `tailwind`, `bootstrap`, `mui`, `antd`, `swiftui`, `flutter`, `imgui`), virgülle ayrılmış çoklu yığınlara veya kurulu harici herhangi bir UI skill'ine uyarlar; `lawofux` erişilebilirlik ve veri bütünlüğü sınırlarını korur ([`extensions/README.md`](extensions/README.md)).
- **Kanıt etiketleme, davranışsal değerlendirme çalıştırıcısı ve CI doğrulaması:** *Gözlem*, *Ölçüm*, *Hipotez* ve *Doğrulanamadı* türlerini ayırır; uçtan uca örnek denetimler ([`examples/`](examples/checkout-audit.md)), 19 değerlendirme senaryosu ([`evals/cases.json`](evals/cases.json)), bağımlılıksız sözleşme ve canlı A/B değerlendirme çalıştırıcısı ([`evals/run_evals.mjs`](evals/run_evals.mjs)) ve CI doğrulaması ([`scripts/validate_skill.mjs`](scripts/validate_skill.mjs)) içerir.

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
│   ├── index.html                            # GitHub Pages etkileşimli Önce/Sonra vitrini ve canlı DOM sondası
│   ├── before-after.html                     # Canlı etkileşimli 18 senaryolu Önce/Sonra galerisi (GitHub Pages)
│   └── before-after-gallery.md               # 18 senaryolu Önce/Sonra ekran görüntüsü galerisi (assets/gallery/)
├── examples/
│   ├── README.md                             # Örnek denetim ve 28 çok-çerçeveli kopyala-yapıştır bileşen dizini
│   ├── checkout-audit.md                     # Uçtan uca sentetik ödeme akışı denetimi, kod yaması ve kabul ölçütleri
│   ├── ai-assistant-audit.md                 # Uçtan uca sentetik AI ajan arayüzü denetimi ve kontrol noktası tasarımı
│   └── components/                           # 28 bağımsız UI bileşeni (CSS/HTMX/Shadow DOM, React, Vue/Svelte/Solid/Angular, Mobil, Masaüstü/Oyun/TUI)
├── evals/
│   ├── cases.json                            # Tetikleme, tetiklememe, uzantı ve epistemik kırmızı çizgi senaryoları (19)
│   ├── run_evals.mjs                         # Bağımlılıksız sözleşme (--mode contract) ve canlı A/B (--mode live) eval çalıştırıcısı
│   ├── defect_fixtures.json                  # 7 gömülü-hatalı UI senaryosu (4 core + 3 zorlu; 42 gerçek hata)
│   ├── blind_benchmark.mjs                   # Çapraz-aile rastgele kör-hakem A/B çalıştırıcısı (--matrix, --suite, --runs N)
│   ├── blind-benchmark-report.md             # 3-modelli Core+Hard kör-hakem matrisi (126 kontrol)
│   ├── blind-benchmark-hard-claude-n3.md     # Zorlu paket N=3 varyans raporu (claude-sonnet-5-5-low / Gemini hakem)
│   ├── blind-benchmark-hard-gemini-n3.md     # Zorlu paket N=3 varyans raporu (gemini-4-neon-medium / Claude hakem)
│   ├── dspy_agy_lm.py                        # Yerel agy CLI destekli özel DSPy BaseLM sarmalayıcısı (API anahtarsız)
│   ├── optimize_skill_dspy.py                # 3'lü ayrım ve sözleşme kapılı DSPy GEPA yansımalı prompt optimize edicisi
│   ├── dspy_holdout_fixtures.json            # 3 görülmemiş held-out senaryo (SwiftUI, Vue 3, AI DB göçü; 18 hata)
│   └── dspy-optimization-report.md           # Görülmemiş held-out kör A/B raporu (GEPA adayı 4/9 vs. 1/9, terfi edildi)
├── extensions/
│   ├── README.md                             # /lawofux --extend <stack> sözleşmesi, otomatik algılama ve öncelik kuralları
│   ├── _template.md                          # Yeni UI çerçeveleri için 4 bölümlü asgari adaptör şablonu
│   ├── shadcn.md                             # shadcn/ui (Radix/Base UI + Tailwind) bileşenleri, tokenları ve tuzakları
│   ├── tailwind.md                           # Yalın Tailwind CSS v3/v4 token, focus-visible, oklch() ve taşma tuzakları
│   ├── bootstrap.md                          # Bootstrap 5.3+ form, modal, koyu tema ve kontrast tuzakları
│   ├── mui.md                                # Material UI v6/v7 TextField, Alert, IconButton ve palet tuzakları
│   ├── antd.md                               # Ant Design v5 Form, Modal, Table, ConfigProvider ve message tuzakları
│   ├── swiftui.md                            # Apple SwiftUI 44pt HIG hedefleri, Dynamic Type, VoiceOver ve görsel sonda
│   ├── flutter.md                            # Flutter Material 3 / Cupertino 48dp hedefler, Semantics ve TextScaler
│   └── imgui.md                              # Dear ImGui C++ DPI ölçekleme, klavye navigasyonu, Danger Zone ve görsel sonda
├── scripts/
│   ├── dom_ux_probe.js                       # Bağımlılıksız UMD/Node DOM UX sondası (oklch(), Shadow DOM, gradyan, SC 2.5.8, findings[])
│   ├── dom_ux_probe.test.mjs                 # Node 22/24 yerleşik birim ve VM testleri (28/28 geçer)
│   ├── ui_vision_probe.py                    # OpenCV + NumPy ayrıştırıcısı (pHYs otomatik DPR, homojen-olmayan arka plan dürüstlüğü, --compare, findings[])
│   ├── test_ui_vision_probe.py               # OpenCV görsel ayrıştırıcı için deterministik unittest paketi (14/14 geçer)
│   ├── sync_local_skill.mjs                  # Yerel kurulu skill kopyası senkronizasyon ve göreli link denetleyicisi (--check)
│   └── validate_skill.mjs                    # Frontmatter, bağlantı, çapa, ikon, hijyen, eval ve uzantı doğrulayıcısı
├── .github/workflows/
│   ├── validate.yml                          # Node 22 & 24 + Actions v7 ile sonda testlerini, skill doğrulamasını ve sözleşme eval'lerini çalıştıran CI
│   └── pages.yml                             # docs/index.html + scripts/dom_ux_probe.js'yi GitHub Pages'e yayınlar
└── references/
    ├── cognition-and-action.md               # 10 ilke (Aesthetic-Usability → Hick's Law) + 2 makale
    ├── perception-and-mental-models.md       # 10 ilke (Jakob's Law → Paradox of the Active User) + 3 makale
    ├── behavior-and-complexity.md            # 10 ilke (Pareto Principle → Zeigarnik Effect) + 2 makale
    ├── interface-playbook.md                 # Ürün örüntüleri (AI/ajan UI dahil), durumlar, WCAG 2.2, INP ve aktarım
    ├── component-best-practices.md           # Çok-çerçeveli bileşen değişmezleri (14 doğrulanmış resmî belge: W3C APG, GOV.UK, Apple HIG, React Aria, Base UI, Radix, DaisyUI, Shoelace, PrimeVue, Vuetify, Kobalte, GTK4/Libadwaita, Godot 4, Textual)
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
- `/lawofux --extend shadcn,tailwind Bu yıkıcı abonelik silme modalını ve satır içi hata bildirimlerini mevcut shadcn/ui bileşenleriyle yeniden tasarla.`
- `/lawofux --extend mui Bu MUI filtre araç çubuğunu size="small" ikon tuzakları, yalnızca Snackbar hataları ve text.secondary kontrastı açısından denetle.`
- `/lawofux --extend swiftui Bu iOS ayar ekranını 44pt HIG hedefleri, Dynamic Type akışı ve VoiceOver etiketleri açısından incele.`
- `/lawofux Bu AI ajan iş akışını aşırı güven, kaynak gösterimi, durdurma/geri alma ve onay noktaları açısından incele.`
- `/lawofux Audit this signup form for cognitive load, error recovery, and mobile ergonomics with acceptance criteria.`

### UI Yığını Uzantıları (`--extend`)

`--extend <stack>` (veya `shadcn,tailwind` gibi virgülle ayrılmış çoklu yığınlar ya da kurulu harici bir UI skill'i) belirterek `lawofux` UX kurallarını ilgili çerçevenin doğal bileşenleriyle eşleştirebilirsiniz. Tam sözleşme, otomatik algılama tablosu ve öncelik kuralları için [`extensions/README.md`](extensions/README.md) dosyasına bakın.

| Adaptör | Hedef Yığın | Platform Doğrulaması |
| --- | --- | --- |
| [`shadcn`](extensions/shadcn.md) | shadcn/ui (Radix/Base UI + Tailwind) | Web DOM (`dom_ux_probe.js`) |
| [`tailwind`](extensions/tailwind.md) | Yalın Tailwind CSS v3/v4 | Web DOM (`dom_ux_probe.js`) |
| [`bootstrap`](extensions/bootstrap.md) | Bootstrap 5.3+ | Web DOM (`dom_ux_probe.js`) |
| [`mui`](extensions/mui.md) | Material UI v6/v7 (React) | Web DOM (`dom_ux_probe.js`) |
| [`antd`](extensions/antd.md) | Ant Design v5 (React) | Web DOM (`dom_ux_probe.js`) |
| [`swiftui`](extensions/swiftui.md) | Apple SwiftUI (iOS/iPadOS/macOS) | Yerel (`ui_vision_probe.py --dpr 2/3` + VoiceOver / Xcode Inspector) |
| [`flutter`](extensions/flutter.md) | Flutter Material 3 / Cupertino | Yerel (`ui_vision_probe.py --dpr 2/3` + `AccessibilityGuideline`) |
| [`imgui`](extensions/imgui.md) | Dear ImGui (C++/bağlayıcılar) | Yerel (`ui_vision_probe.py` + yerel DPI/klavye kontrolleri) |

### OpenCV Ekran Görüntüsü Ayrıştırıcısı (`scripts/ui_vision_probe.py`)

DOM erişimi olmayan statik ekran görüntülerinde veya yerel masaüstü/mobil karelerde [`scripts/ui_vision_probe.py`](scripts/ui_vision_probe.py) (`opencv-python-headless` + `numpy`) çalıştırarak PNG `pHYs` Retina otomatik DPR algılama, dış çerçeve (chrome), kenarlıklı kutu derinliği, iç dolgu (padding), içerik blokları, piksel tahmini WCAG yerel kontrast (`lowContrastBlocks`), `--compare` önce/sonra farkı, dikkat odakları, birleşik `findings[]`, işaretli önizleme ve kırpılmış dilimler çıkarabilirsiniz:

```bash
python3 scripts/ui_vision_probe.py ekran.png --out-dir /tmp/ux-vision --crop
python3 scripts/ui_vision_probe.py sonra.png --compare once.png
python3 -m unittest discover -s scripts -p "test_*.py" -v
```

### Canlı DOM UX Sondası, Davranışsal Eval ve Doğrulama

**Playwright**, **ego-browser** veya **Chrome/Firefox DevTools** üzerinde canlı bir sayfayı denetlerken [`scripts/dom_ux_probe.js`](scripts/dom_ux_probe.js) modülünü masaüstü ve `320px` görünüm boyutlarında yükleyip `window.runDomUxProbe()` çağırarak hedef boyutu (SC 2.5.8 satır içi istisnaları dahil), CSS Color 4 (`oklch()`/`oklab()`/`display-p3`) kontrast, Open Shadow DOM ağaçları, eksik etiket, yatay taşma ve birleşik `findings[]` kontrollerini *Doğrulanamadı* yerine *Ölçüm* düzeyine çıkarabilirsiniz:

```js
// Klasik <script>, DevTools, Playwright, ego-browser veya Node 20/22 import ile çalışır
await page.setViewportSize({ width: 320, height: 568 });
await page.addScriptTag({ path: 'scripts/dom_ux_probe.js' });
const measurements = await page.evaluate(() => window.runDomUxProbe());
// İsteğe bağlı kapsam: window.runDomUxProbe(document, window, document.querySelector('#checkout'))
```

Bağımlılıksız birim testlerini, OpenCV sonda testlerini, depo doğrulamasını ve deterministik sözleşme eval'lerini yerelde çalıştırın (veya isteğe bağlı `--mode live` gerçek LLM A/B kıyaslamasını kullanın):

```bash
node --test scripts/dom_ux_probe.test.mjs && python3 -m unittest scripts/test_ui_vision_probe.py && node scripts/validate_skill.mjs && node evals/run_evals.mjs --mode contract

# İsteğe bağlı gerçek LLM Taban vs. lawofux A/B kıyaslaması (yerel agy CLI ile API anahtarsız veya OPENAI/ANTHROPIC/GEMINI_API_KEY):
node evals/run_evals.mjs --mode live --provider agy --model gemini-4-hydrogen-low --out evals/benchmark-agy.md
OPENAI_API_KEY=... node evals/run_evals.mjs --mode live --provider openai
```

### Gerçek LLM A/B ve Çapraz-Aile Kör-Hakem Kıyaslamaları (2026-12-04)

Tüm koşular izole tek-tur Taban (skillsiz) ile `lawofux` çıktılarını yerel `agy` CLI üzerinden karşılaştırır. Kör koşularda marka/betik adları gizlenir, X/Y sırası her tekrarda rastgele atanır ve **çapraz-aile hakemler** (Claude Gemini'yi; Gemini Claude'u) jargonsuz değerlendirme ölçütüyle puanlar:

| Kıyaslama Paketi | Kapsam | Taban Yakalama | `lawofux` Yakalama | Taban Kalite | `lawofux` Kalite | Kör Galibiyet (`lawofux` / Taban / Berabere) | Rapor |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Sözleşme ve Uyum A/B** | 18 senaryo (`gemini-4-hydrogen-low`) | `3/18` (%17) | **`18/18` (%100)** | — | — | — | [`benchmark-agy.md`](evals/benchmark-agy.md) |
| **3-Model Core + Hard Matris (`N=1`)** | 3 model × 7 senaryo (`126` hata) | `118/126` (%94) | **`123/126` (%98)** | `113/126` (%90) | **`120/126` (%95)** | **`10`** / `3` / `8` | [`blind-benchmark-report.md`](evals/blind-benchmark-report.md) |
| **Zorlu Paket Varyans (`N=3`, Claude)** | `claude-sonnet-5-5-low` × 3 zorlu (`54` hata) | `53/54` (%98) | `52/54` (%96) | `52/54` (%96) | `52/54` (%96) | **`5`** / `2` / `2` | [`blind-benchmark-hard-claude-n3.md`](evals/blind-benchmark-hard-claude-n3.md) |
| **Zorlu Paket Varyans (`N=3`, Gemini)** | `gemini-4-neon-medium` × 3 zorlu (`54` hata) | `51/54` (%94) | **`53/54` (%98)** | `43/54` (%80) | **`50/54` (%93)** | **`5`** / `0` / `4` | [`blind-benchmark-hard-gemini-n3.md`](evals/blind-benchmark-hard-gemini-n3.md) |
| **Kör-Hakem Genel Toplam** | **39 rastgele çift · 234 hata kontrolü** | `222/234` (%95) | **`228/234` (%97)** | `208/234` (%89) | **`222/234` (%95)** | **`20/39`** vs. `5/39` (`14` berabere) | — |

Yerelde tekrar koşu: `node evals/blind_benchmark.mjs --matrix --suite all --out evals/blind-benchmark-report.md` (varyans için `--suite hard --runs 3` ekleyin).

**Kendi kendini geliştiren DSPy GEPA döngüsü (isteğe bağlı, yerel `agy` CLI):** [`evals/optimize_skill_dspy.py`](evals/optimize_skill_dspy.py), [`AgyLM`](evals/dspy_agy_lm.py) (`dspy.BaseLM`) ile `dspy.GEPA`'yı sıkı 3'lü ayrımla (`4` train / `3` val / [`evals/dspy_holdout_fixtures.json`](evals/dspy_holdout_fixtures.json) içinde `3` görülmemiş held-out) ve sert sözleşme/anti-overfitting kapılarıyla çalıştırır. Terfi edilen GEPA adayı görülmemiş SwiftUI, Vue 3 ve AI göç senaryolarında önceki `SKILL.md`'yi **`4/9` vs. `1/9` (`4` beraberlik, `54/54` yakalama, `47/54` vs. `46/54` kalite)** ile yendi ([`evals/dspy-optimization-report.md`](evals/dspy-optimization-report.md)).

## Önce / Sonra Görsel Galerisi (18 Canlı Sonda Doğrulamalı UI Senaryosu)

`lawofux`'un Karanlık Örüntüler, Form Kurtarma, AI ve Ajan UI, Gösterge Panelleri/Fitts ve Erişilebilirlik/Mobil kategorilerindeki **18 gerçek Önce / Sonra arayüz vakasında** neyi yakalayıp nasıl düzelttiğini görün (11 WCAG 2.2 / W3C APG kuralında **`135` canlı `runDomUxProbe()` bulgusu → `0`**):

- **GitHub Markdown üzerinden 18 görselin tamamını inceleyin:** [`docs/before-after-gallery.md`](docs/before-after-gallery.md)
- **GitHub Pages üzerinde canlı etkileşimle deneyin:** https://cyclechain.github.io/lawofux-skill/before-after.html

[![Ödeme Gizli Ücret ve Sahte Geri Sayım Önce ve Sonra UI görseli: 7 ölçülen DOM bulgusundan 0 bulguya](assets/gallery/checkout-drip-pricing.png)](docs/before-after-gallery.md)

*Ön izleme (`01 / 18`) — [18 Önce / Sonra görselinin tamamı](docs/before-after-gallery.md) için görsele tıklayın veya [GitHub Pages](https://cyclechain.github.io/lawofux-skill/before-after.html) üzerinde canlı deneyin.*

## Uçtan Uca Örnekler ve 28 Çok-Çerçeveli Bileşen

Tüm doğrulama notları [examples/README.md](examples/README.md) dizininde, canlı etkileşimli vitrin https://cyclechain.github.io/lawofux-skill/ adresindedir:

- [E-Ticaret Ödeme Akışı Denetimi](examples/checkout-audit.md) — gizli abonelik ücreti, sahte geri sayım, `18×18 px` kapatma ikonu, hatada form sıfırlama ve confirmshaming → tam `lawofux` denetimi ve kod yaması.
- [AI Operasyon Asistanı Denetimi](examples/ai-assistant-audit.md) — onaysız dış eylem, kaynaksız özet, durdurma/geri alma eksikliği ve dalkavuk yönlendirme → kontrol noktalı durum tasarımı.

| Kategori | Bağımsız Bileşenler (28) | Temel UX Odağı |
| --- | --- | --- |
| **Web — CSS, Hipermedya ve Web Bileşenleri (6)** | [HTML/CSS Form](examples/components/accessible-form-recovery.html), [Bootstrap 5 Fatura](examples/components/bootstrap-billing-form.html), [Tailwind Komut Paleti](examples/components/tailwind-command-palette.html), [DaisyUI Modal](examples/components/daisyui-modal-confirm.html), [HTMX 422 Swap](examples/components/htmx-inline-error-swap.html), [Shoelace Shadow Dialog](examples/components/shoelace-lit-shadow-dialog.html) | Girdi koruyan HTTP 422 kurtarma, yerel `<dialog>` ve Shadow DOM `sl-request-close`, gruplu komutlar, `hx-indicator`, `≥ 44px` hedefler |
| **Web — React ve Headless Primitives (7)** | [shadcn AI Onayı](examples/components/shadcn-ai-checkpoint.tsx), [MUI Filtre](examples/components/mui-data-filter-bar.tsx), [Base UI AlertDialog](examples/components/baseui-alert-dialog.tsx), [React Aria Form](examples/components/react-aria-accessible-form.tsx), [AntD Toplu Tablo](examples/components/antd-bulk-actions-table.tsx), [Chakra Çekmece](examples/components/chakra-accessible-drawer.tsx), [Mantine Adım Sihirbazı](examples/components/mantine-wizard-stepper.tsx) | Ajan onay kapısı, sınırlı filtreler, APG AlertDialog ve GOV.UK hata özeti, güvenli toplu arşiv, kaydedilmemiş değişiklik koruması, kayıpsız adımlar |
| **Web — Vue, Svelte, Solid ve Angular (5)** | [Vue / Nuxt UI Ayarlar](examples/components/vue-nuxtui-settings-form.vue), [PrimeVue ConfirmDialog](examples/components/primevue-confirm-dialog.vue), [Svelte 5 Ödeme](examples/components/svelte-checkout-recovery.svelte), [Solid / Kobalte AlertDialog](examples/components/solid-kobalte-alert-dialog.tsx), [Angular 19+ Form](examples/components/angular-reactive-recovery-form.component.ts) | Reaktif 422 koruması + ilk hatalı alana odak, `defaultFocus: 'reject'` ve yazılı silme kilidi, Postel normalleştirme + Geri Al, şeffaf `tabular-nums` tutar |
| **Mobil — Yerel ve Çapraz Platform (4)** | [SwiftUI Ekran](examples/components/swiftui-mobile-action-sheet.swift), [Jetpack Compose Ödeme](examples/components/compose-payment-sheet.kt), [Flutter M3 Onay](examples/components/flutter-checkout-confirm.dart), [React Native Sepet](examples/components/react-native-accessible-cart.tsx) | FFitts `≥ 44pt`/`48dp` hedefler, Dynamic Type / `%200` yazı ölçeği, biyometrik+parola yedeği, Akış + Geri Al |
| **Masaüstü, Oyun Motoru ve Terminal (6)** | [Dear ImGui (C++20)](examples/components/imgui-inspector-panel.cpp), [egui (Rust)](examples/components/egui-inspector-panel.rs), [Qt 6 / QML](examples/components/qt-qml-destructive-confirm.qml), [GTK4 / Libadwaita](examples/components/gtk4-adwaita-alert-dialog.py), [Godot 4 Menü](examples/components/godot-accessible-menu.gd), [Textual TUI Dağıtım](examples/components/textual-deploy-confirm.py) | DPI/metin ölçekli hedefler, `Adw.AlertDialog` güvenli iptal, 4 yönlü gamepad odak grafiği, `80×24` TUI `ModalScreen`, Undo anlık görüntüsü ve ayrılmış Danger Zone |

## Katkı ve Dil Politikası

- **%100 İngilizce referans çekirdeği:** Küresel katkıcılar ve token verimliliği için `SKILL.md`, `references/` altındaki 9 ayrıntılı başvuru modülünün tamamı (temiz ASCII başlık çapalarıyla), `extensions/`, `agents/openai.yaml`, `scripts/`, `examples/`, `evals/`, `docs/` ve `README.md` İngilizce sürdürülür.
- **Otomatik yanıt dili eşleştirme:** İstem Türkçe, İngilizce veya başka bir dilde yazıldığında `lawofux` yanıtı otomatik olarak istem dilinde üretir; birincil kaynaklarla doğrudan eşleştirme için Laws of UX ilke adlarını İngilizce korur.
- **Katkı çağrısı:** Doğrulanmış birincil HCI kaynakları, yeni sonda kontrolleri, UI yığını adaptörleri, örnek denetimler veya değerlendirme senaryoları ekleyen PR'lar memnuniyetle kabul edilir.
- **PR açmadan önce:** Tüm kontrolleri yerelde doğrulayın:

```bash
node --test scripts/dom_ux_probe.test.mjs && python3 -m unittest scripts/test_ui_vision_probe.py && node scripts/validate_skill.mjs && node evals/run_evals.mjs --mode contract
```

## Kaynak Gösterimi ve Kapsam

Bu skill, Jon Yablonski'nin [Laws of UX](https://lawsofux.com/) kaynağını (inceleme tarihi: 15 Kasım 2026) ve ilgili birincil akademik araştırmaları, [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [web.dev INP](https://web.dev/articles/inp) ve [IAB RFC 9413](https://www.rfc-editor.org/rfc/rfc9413.html) rehberlerini referans alır.

- Bu proje Laws of UX'ın **resmî ürünü** veya kitabının çevirisi değildir.
- `lawsofux.com` üzerindeki özgün metinler, illüstrasyonlar ve posterler **CC BY-NC-ND 4.0** ile lisanslıdır ve bu depoda yeniden üretilmez.
- Bu depodaki denetim iş akışı, karar tabloları, uygulama rehberi, sonda betikleri, örnekler ve kabul ölçütleri [CycleChain](https://cyclechain.io) tarafından hazırlanmış özgün sentezdir.

## Lisans

MIT Lisansı — ayrıntılar için [LICENSE](LICENSE) dosyasına bakın.
