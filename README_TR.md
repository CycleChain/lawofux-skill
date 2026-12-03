# Laws of UX Agent Skill (`lawofux`)

[![License: MIT](https://img.shields.io/badge/license-MIT-yellow.svg?style=flat-square)](LICENSE)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-SKILL.md-5b5bd6?style=flat-square)](SKILL.md)
[![Kapsam](https://img.shields.io/badge/Laws%20of%20UX-30%20ilke-2ea44f?style=flat-square)](references/sources-and-evidence.md)

- [🇬🇧 English](README.md)

> **Yapay zekâ kodlama ajanları için 30 Laws of UX ilkesinin tamamını kapsayan, kanıt temelli UI/UX tasarım, denetim ve doğrulama skill'i.**

`lawofux`, yapay zekâ ajanlarını görev odaklı UX denetimleri, tasarım kararları, ödünleşim çözümlemeleri, erişilebilirlik kontrolleri ve gözlenebilir kabul ölçütleri boyunca yönlendiren açık kaynaklı bir Agent Skill'dir. İlke adlarını kaynaklarla karşılaştırılabilir tutmak için İngilizce korur ve çıktı dilini kullanıcının diliyle eşleştirir.

---

## Neleri Kapsar?

- **30 Laws of UX ilkesi ve 8 makale:** Birincil araştırmalar, kanıt sınırları ve sık yapılan yanlış yorumlarla birlikte dizinlenmiştir.
- **Kanıt etiketleme:** *Gözlem*, *Ölçüm*, *Hipotez* ve *Doğrulanamadı* türlerini ayırır; ajanın ekran görüntüsünden tıklama alanı, ekran okuyucu davranışı veya dönüşüm oranı uydurmasını önler.
- **Yapılandırılmış denetim iş akışı:** Görev akışı çıkarma → ilgili ilkeleri seçme (odaklı 3–5 ilke veya 30 ilkelik derin denetim) → mekanizma temelli öneri → çelişki çözümü → şiddet/kapsam/güven/maliyet ayrımıyla önceliklendirme (`S0–S4`).
- **Uygulama rehberi:** Form, arama, checkout, dashboard, içerik, launcher, arayüz durumları, WCAG 2.2 erişilebilirlik kontrolleri, INP hız değerlendirmesi ve geliştiriciye aktarım ölçütleri.
- **Aşamalı bağlam yükleme:** `SKILL.md` yalnızca görevle ilgili referans dosyalarını açar; bağlam penceresini gereksiz yere doldurmaz.

## Depo Yapısı

```text
.
├── SKILL.md                                  # Ana skill talimatları, karar haritası, iş akışı ve kalite kontrolü
├── agents/
│   └── openai.yaml                           # Codex / ChatGPT / OpenAI Agents yapılandırması
├── assets/
│   └── icon.svg                              # Skill ikonu
└── references/
    ├── cognition-and-action.md               # 10 ilke (Aesthetic-Usability → Hick's Law) + 2 makale
    ├── perception-and-mental-models.md       # 10 ilke (Jakob's Law → Paradox of the Active User) + 3 makale
    ├── behavior-and-complexity.md            # 10 ilke (Pareto Principle → Zeigarnik Effect) + 2 makale
    ├── interface-playbook.md                 # Ürün örüntüleri, durumlar, WCAG 2.2, INP, ölçüm ve aktarım
    └── sources-and-evidence.md               # Kaynak dizini, birincil çalışmalar, kanıt sınıfları ve kurallar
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

Skill'i doğrudan `/lawofux` veya `$lawofux` komutuyla çağırabilir ya da kullanılabilirlik/tasarım değerlendirmesi istediğinizde ajanın otomatik tetiklemesini sağlayabilirsiniz.

Örnek istemler:

- `/lawofux Bu ödeme akışını görev tamamlama, hata toparlanması ve erişilebilirlik açısından denetle.`
- `/lawofux İki dashboard tasarımını karşılaştır; ödünleşimleri ve somut kabul ölçütlerini çıkar.`
- `/lawofux Bu kayıt formundaki sürtünmeleri tespit et ve mevcut bileşen yapısına uygun düzeltme öner.`

## Kaynak Gösterimi ve Kapsam

Bu skill, Jon Yablonski'nin [Laws of UX](https://lawsofux.com/) kaynağını (inceleme tarihi: 15 Kasım 2026) ve ilgili birincil akademik araştırmaları, [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [web.dev INP](https://web.dev/articles/inp) ve [IAB RFC 9413](https://www.rfc-editor.org/rfc/rfc9413.html) rehberlerini referans alır.

- Bu proje Laws of UX'ın **resmî ürünü** veya kitabının çevirisi değildir.
- `lawsofux.com` üzerindeki özgün metinler, illüstrasyonlar ve posterler **CC BY-NC-ND 4.0** ile lisanslıdır ve bu depoda yeniden üretilmez.
- Bu depodaki denetim iş akışı, karar tabloları, uygulama rehberi, kanıt sınıflandırmaları ve kabul ölçütleri [CycleChain](https://cyclechain.io) tarafından hazırlanmış özgün sentezdir.

## Lisans

MIT Lisansı — ayrıntılar için [LICENSE](LICENSE) dosyasına bakın.
