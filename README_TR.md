# Laws of UX Agent Skill (`lawofux`)

[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg?style=flat-square)](LICENSE)
[![Validate](https://github.com/CycleChain/lawofux-skill/actions/workflows/validate.yml/badge.svg?style=flat-square)](https://github.com/CycleChain/lawofux-skill/actions/workflows/validate.yml)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-SKILL.md-5b5bd6?style=flat-square)](SKILL.md)
[![Kapsam](https://img.shields.io/badge/Laws%20of%20UX-30%20ilke-2ea44f?style=flat-square)](references/sources-and-evidence.md)

- [🇬🇧 English](README.md)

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
- **Kanıt etiketleme, uçtan uca örnekler ve otomatik doğrulama:** *Gözlem*, *Ölçüm*, *Hipotez* ve *Doğrulanamadı* türlerini ayırır; uçtan uca örnek denetimler ([`examples/`](examples/checkout-audit.md)), değerlendirme senaryoları ([`evals/cases.json`](evals/cases.json)) ve CI doğrulaması ([`scripts/validate_skill.mjs`](scripts/validate_skill.mjs)) içerir.

## Depo Yapısı

```text
.
├── SKILL.md                                  # İngilizce ana skill talimatları, yönlendirme, 30 ilke haritası ve kontrol listesi
├── agents/
│   └── openai.yaml                           # Codex / ChatGPT / OpenAI Agents yapılandırması
├── assets/
│   └── icon.svg                              # Skill ikonu
├── examples/
│   ├── checkout-audit.md                     # Uçtan uca sentetik ödeme akışı denetimi, kod yaması ve kabul ölçütleri
│   └── ai-assistant-audit.md                 # Uçtan uca sentetik AI ajan arayüzü denetimi ve kontrol noktası tasarımı
├── evals/
│   └── cases.json                            # Tetikleme, tetiklememe ve epistemik kırmızı çizgi test senaryoları
├── scripts/
│   ├── dom_ux_probe.js                       # Bağımlılıksız tarayıcı DOM / ESM UX ölçüm sondası
│   ├── dom_ux_probe.test.mjs                 # Kontrast ve hedef boyutu geometrisi için Node yerleşik birim testleri
│   └── validate_skill.mjs                    # Frontmatter, bağlantı, başlık çapası, ikon, hijyen ve eval şema doğrulayıcısı
├── .github/workflows/
│   └── validate.yml                          # Her push ve PR'da sonda testlerini ve skill doğrulamasını çalıştıran CI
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
- `/lawofux Bu AI ajan iş akışını aşırı güven, kaynak gösterimi, durdurma/geri alma ve onay noktaları açısından incele.`
- `/lawofux Audit this signup form for cognitive load, error recovery, and mobile ergonomics with acceptance criteria.`

### Canlı DOM UX Sondası ve Doğrulama

**Playwright**, **ego-browser** veya **Chrome/Firefox DevTools** üzerinde canlı bir sayfayı denetlerken [`scripts/dom_ux_probe.js`](scripts/dom_ux_probe.js) modülünü masaüstü ve `320px` görünüm boyutlarında yükleyip `window.runDomUxProbe()` çağırarak hedef boyutu, kontrast, eksik etiket ve yatay taşma kontrollerini *Doğrulanamadı* yerine *Ölçüm* düzeyine çıkarabilirsiniz:

```js
// Playwright (veya ego-browser / DevTools içinde modül yükleyip window.runDomUxProbe() çağırın)
await page.setViewportSize({ width: 320, height: 568 });
await page.addScriptTag({ path: 'scripts/dom_ux_probe.js', type: 'module' });
const measurements = await page.evaluate(() => window.runDomUxProbe());
```

Bağımlılıksız birim testlerini ve depo doğrulamasını yerelde çalıştırın (Node 20+):

```bash
node --test scripts/dom_ux_probe.test.mjs
node scripts/validate_skill.mjs
```

## Uçtan Uca Örnekler

- [E-Ticaret Ödeme Akışı Denetimi](examples/checkout-audit.md) — gizli abonelik ücreti, döngülü sahte geri sayım, `18×18 px` kapatma ikonu, hatada form sıfırlama ve confirmshaming içeren sentetik örnek → tam `lawofux` denetimi, kod yaması ve kabul ölçütleri.
- [AI Operasyon Asistanı Denetimi](examples/ai-assistant-audit.md) — onaysız dış eylem, kaynaksız akıcı özet, durdurma/geri alma eksikliği ve dalkavuk yönlendirme içeren sentetik örnek → kontrol noktalı durum tasarımı ve doğrulama planı.

## Katkı ve Dil Politikası

- **İngilizce çekirdek:** Küresel katkıcıların ve kodlama ajanlarının doğrudan okuyup geliştirebilmesi için `SKILL.md`, `agents/openai.yaml`, `scripts/`, `examples/`, `evals/` ve `README.md` İngilizce sürdürülür.
- **Derin referans modülleri:** `references/` altındaki ayrıntılı başvuru dosyaları şu an Türkçe yazılmıştır (Laws of UX ilke adları İngilizce korunur) ve ajan tarafından herhangi bir yanıt dilinde uygulanabilir.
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
