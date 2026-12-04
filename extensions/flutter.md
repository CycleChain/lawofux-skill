# `flutter` Extension Adapter

Adapts [`lawofux`](../SKILL.md) audits and implementations to Flutter (Material 3 and Cupertino cross-platform apps). Follow the ownership and precedence contract in [`README.md`](README.md).

## Detection

- **Manifest & source:** `pubspec.yaml` (`sdk: flutter`), `lib/main.dart`, `test/*_test.dart`.
- **Framework imports & themes:** `import 'package:flutter/material.dart'` or `package:flutter/cupertino.dart`, `ThemeData(useMaterial3: true)`, `ColorScheme.fromSeed`, `Theme.of(context).colorScheme`.
- **Platform boundary:** Skia/Impeller canvas rendering (no web DOM); [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) does not apply.

## Component & Token Rules

| UX Invariant | Idiomatic Flutter Primitive / Token | Mechanism & Guardrail |
| --- | --- | --- |
| Touch hit targets | `MaterialTapTargetSize.padded` + `minimumSize: Size(48, 48)` on `FilledButton`/`OutlinedButton`/`IconButton` | Meets Material 3 `≥ 48×48 dp` (`44×44 pt` iOS) floor to prevent FFitts mis-taps. |
| Assistive semantics | `Semantics(label:, button:, liveRegion:)` + `Tooltip` on icon buttons | Exposes clear names, roles, and live error announcements to TalkBack and VoiceOver. |
| `TextScaler` & narrow reflow | `Flexible`, `Expanded`, `Wrap`, `SingleChildScrollView` | Prevents `RenderFlex` overflow and clipping at `200%` text scaling; never pin text in fixed `SizedBox(height:)`. |
| Irreversible vs. reversible overlay | `AlertDialog` (explicit non-destructive default) vs. `showModalBottomSheet` | Separates destructive commits from quick sheets (Flow vs. safety). See [`flutter-checkout-confirm.dart`](../examples/components/flutter-checkout-confirm.dart). |
| Persistent blocking errors | `InputDecoration.errorText` + persistent inline error banner | Never rely on `SnackBar` alone for checkout, auth, or form failures (Selective Attention). |
| Semantic color tokens | `Theme.of(context).colorScheme` (`onSurface`, `onSurfaceVariant`, `error`, `onErrorContainer`) | Maintains light/dark contrast consistency without hardcoded hex colors. |

Minimal accessible error banner, form input, and `48×48 dp` icon target pattern:

```dart
final cs = Theme.of(context).colorScheme;
Semantics(
  liveRegion: true,
  child: Container(
    color: cs.errorContainer,
    padding: const EdgeInsets.all(12),
    child: Text('Fix Work email below. Your other inputs were kept.', style: TextStyle(color: cs.onErrorContainer)),
  ),
);
TextFormField(decoration: InputDecoration(labelText: 'Work email', errorText: emailError));
IconButton(tooltip: 'Clear filter', constraints: const BoxConstraints(minWidth: 48, minHeight: 48), icon: const Icon(Icons.close), onPressed: onClear);
```

## Framework Pitfalls

- **`shrinkWrap` / `VisualDensity.compact` targets:** setting `MaterialTapTargetSize.shrinkWrap` or `VisualDensity.compact` shrinks icon buttons below `48×48 dp`, causing FFitts mis-taps and failing `androidTapTargetGuideline`.
- **Unlabeled `GestureDetector` / `InkWell`:** wrapping icons or containers in `GestureDetector` / `InkWell` without `Semantics(button: true, label: ...)` hides actions from TalkBack and VoiceOver.
- **Auto-dismissing `SnackBar` for blocking errors:** transient `SnackBar` messages drop checkout, payment, and form failures before recovery; keep blocking errors in `InputDecoration.errorText` or a persistent `Semantics(liveRegion: true)` banner.
- **`RenderFlex overflowed` under scaling:** rows or button bars lacking `Expanded`, `Flexible`, or `Wrap` overflow at `TextScaler.linear(2.0)` or `320dp` narrow widths.
- **Low-contrast `onSurfaceVariant`:** custom `ColorScheme` overrides can push `onSurfaceVariant` or disabled text below `4.5:1`; verify with `textContrastGuideline`.
- **Platform boundary:** [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) is **Not applicable** to Flutter Canvas/Impeller views—use [`ui_vision_probe.py`](../scripts/ui_vision_probe.py) (`--dpr 2` / `--dpr 3`) plus `WidgetTester` `meetsGuideline` checks.

## Verification

- **Flutter accessibility guideline tests:** run `flutter test` with `WidgetTester` assertions for `androidTapTargetGuideline`, `iOSTapTargetGuideline`, `labeledTapTargetGuideline`, and `textContrastGuideline` to upgrade **Unverified** items to **Measurement**.
- **Screen-reader traversal:** verify TalkBack (Android) and VoiceOver (iOS) focus order, button labels, and live-region error announcements on emulator or real device.
- **Scaling & motion resilience:** render screens under `MediaQuery` with `TextScaler.linear(2.0)` at `320dp` width and `disableAnimations: true` to confirm zero `RenderFlex` overflow and halted motion.
- **Captured-frame visual probe:** run [`ui_vision_probe.py`](../scripts/ui_vision_probe.py) with `--dpr 2` (or `--dpr 3`) on rendered screenshots to inspect outer safe margins, container nesting/padding, clutter, and small-target visual candidates.
