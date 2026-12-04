# `swiftui` Extension Adapter

Adapts [`lawofux`](../SKILL.md) audits and implementations to Apple SwiftUI (iOS, iPadOS, macOS, visionOS). Follow the ownership and precedence contract in [`README.md`](README.md).

## Detection

- **Imports & views:** `import SwiftUI`, types conforming to `View` with `var body: some View`, `@Environment(\.dynamicTypeSize)`, `@Environment(\.accessibilityReduceMotion)`, `@Environment(\.colorSchemeContrast)`.
- **Project manifests:** `Package.swift`, `*.xcodeproj`, `*.xcworkspace`, and `Assets.xcassets` semantic color sets.
- **Platform boundary:** native Apple rendering (no web DOM); [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) does not apply.

## Component & Token Rules

| UX Invariant | Idiomatic SwiftUI API / Token | Mechanism & Guardrail |
| --- | --- | --- |
| Touch & pointer hit targets | `.frame(minWidth: 44, minHeight: 44).contentShape(Rectangle())` | Meets FFitts + Apple HIG `≥ 44×44 pt` hit-area floor even for compact SF Symbols. |
| Irreversible confirmation | `.confirmationDialog` / `.alert` with `role: .destructive` + neutral `role: .cancel` | Zero confirmshaming; clear escape path (Flow vs. safety). See [`swiftui-mobile-action-sheet.swift`](../examples/components/swiftui-mobile-action-sheet.swift). |
| Dynamic Type resilience | `@ScaledMetric`, `ViewThatFits`, `ScrollView` | Reflows cleanly up to Accessibility XXL (`AX5`); never pin text rows with fixed `.frame(height:)`. |
| Assistive labels & traits | `.accessibilityLabel`, `.accessibilityHint`, `.accessibilityAddTraits` | Gives VoiceOver and Voice Control unambiguous names on icon-only buttons and custom controls. |
| Semantic colors & preferences | `Color.primary`, `.secondary`, `Color(uiColor: .systemBackground)` + `.accessibilityReduceMotion` & `.colorSchemeContrast` | Preserves Light/Dark Mode, Increase Contrast, and Reduce Motion automatically. |

Minimal accessible touch target, scaled spacing, and destructive confirm pattern:

```swift
@Environment(\.accessibilityReduceMotion) private var reduceMotion
@ScaledMetric(relativeTo: .body) private var rowSpacing = 12
Button { showConfirm = true } label: {
    Image(systemName: "trash").accessibilityHidden(true)
}
.frame(minWidth: 44, minHeight: 44)
.contentShape(Rectangle())
.accessibilityLabel("Delete draft")
.confirmationDialog("Delete this draft?", isPresented: $showConfirm, titleVisibility: .visible) {
    Button("Delete draft", role: .destructive, action: deleteDraft)
    Button("Cancel", role: .cancel) {}
}
```

## Framework Pitfalls

- **Unexpanded icon frames:** sizing an SF Symbol to `.frame(width: 20, height: 20)` without a `44×44 pt` outer frame and `.contentShape(Rectangle())` causes frequent FFitts mis-taps on touch screens.
- **Fixed-height text truncation:** applying fixed `.frame(height:)` or rigid `HStack` rows without `ViewThatFits` / `ScrollView` clips Accessibility XXL Dynamic Type copy.
- **`.onTapGesture` replacing `Button`:** attaching `.onTapGesture` to `Text`, `Image`, or `HStack` strips native button accessibility traits, VoiceOver hints, and Full Keyboard Access focus; use `Button` with a custom `ButtonStyle`.
- **Hardcoded colors:** `Color.white`, `Color.black`, or fixed hex literals break Dark Mode and `colorSchemeContrast == .increased`; prefer system semantic colors or adaptive `Assets.xcassets` color sets.
- **Platform boundary:** [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) is web-only and **Not applicable** to native SwiftUI—use [`ui_vision_probe.py`](../scripts/ui_vision_probe.py) (`--dpr 2` or `--dpr 3`) on captured frames alongside Xcode Accessibility Inspector.

## Verification

- **Simulator / device accessibility pass:** run VoiceOver, Full Keyboard Access, and Xcode Accessibility Inspector in Simulator or on device to verify hit areas (`≥ 44×44 pt`), labels, traits, and focus order—keep live accessibility and hit-area checks **Unverified** until run on Simulator/device.
- **Dynamic Type & display modes:** inspect views at Accessibility XXL Dynamic Type, Light + Dark Mode, Increase Contrast, and Reduce Motion (`accessibilityReduceMotion`) to confirm zero clipping, color collapse, or unwanted animation.
- **Captured-frame visual probe:** run [`ui_vision_probe.py`](../scripts/ui_vision_probe.py) with `--dpr 2` (or `--dpr 3` on 3x devices) on captured frames to measure outer safe margins, container nesting/padding, clutter, and small-target pixel candidates (report as visual heuristics; verify text contrast with Xcode Accessibility Inspector).
- **Destructive recovery check:** exercise `.confirmationDialog` and `.alert` cancel/confirm flows to confirm neutral cancel wording and intact state when backing out.
