# `imgui` Extension Adapter

Adapts [`lawofux`](../SKILL.md) audits and implementations to Dear ImGui native immediate-mode UIs. Follow the ownership and precedence contract in [`README.md`](README.md).

## Detection

- **C/C++ headers & APIs:** `#include "imgui.h"`, `ImGui::Begin` / `ImGui::End`, `ImGuiIO`, `ImGuiStyle`, `imgui_impl_*` renderer/platform backends.
- **Multi-language bindings:** `ImGui.NET` (C#), `imgui-rs` (Rust), `cimgui` (C/Zig/Lua), `imgui-bundle` / `dearpygui` (Python).
- **Build manifests:** `imgui` target in `CMakeLists.txt`, `vcpkg.json`, `conanfile.*`, `Cargo.toml`, or `.csproj`.

## Component & Token Rules

| UX Invariant | Idiomatic Dear ImGui API / Pattern | Mechanism & Guardrail |
| --- | --- | --- |
| DPI-resilient hit targets | `ImGui::GetFrameHeight()` & `ImGui::GetFontSize()` | Scales button height and spacing cleanly across 100%–250% DPI displays (Fitts's Law); avoid hardcoded pixels. |
| Destructive action separation | `ImGui::SeparatorText("Danger Zone")` + inline two-step confirm | Keeps frequent tools reachable while preventing misclicks without modal popup spam (Flow vs. safety). |
| Keyboard & gamepad navigation | `ImGuiConfigFlags_NavEnableKeyboard` (+ `NavEnableGamepad` when relevant) | Enables non-pointer traversal in `ImGuiIO::ConfigFlags`. |
| Scoped widget identity | `ImGui::PushID(...)` / `ImGui::PopID()` or `##unique_id` | Prevents silent ID collisions across loops, rows, and repeated labels. |
| Disabled explanations & Undo | `BeginDisabled()` + `SetItemTooltip()` / inline status; pre-edit `Undo` snapshot | Explains blocked actions; capture snapshot on `IsItemActivated()` and commit on `IsItemDeactivatedAfterEdit()` (Tesler's Law). |
| Honest non-blocking async | Worker poll + stage/step `ImGui::ProgressBar` + working `Cancel` | Keeps frame loop responsive (Doherty Threshold) with zero fabricated percentages. |

Minimal DPI target, scoped ID, and disabled-reason pattern (full reference in [`imgui-inspector-panel.cpp`](../examples/components/imgui-inspector-panel.cpp)):

```cpp
const float btn_h = std::max(ImGui::GetFrameHeight() * 1.35f, ImGui::GetFontSize() * 2.0f);
ImGui::PushID(row_index);
ImGui::BeginDisabled(job_running);
if (ImGui::Button("Apply Defaults", ImVec2(0.0f, btn_h))) { ApplyDefaults(); }
ImGui::EndDisabled();
if (job_running && ImGui::IsItemHovered(ImGuiHoveredFlags_AllowWhenDisabled))
    ImGui::SetTooltip("Wait for the active rebuild to finish or press Cancel.");
ImGui::PopID();
```

## Framework Pitfalls

- **Cramped `SmallButton` clusters near destructive actions:** tiny unpadded `ImGui::SmallButton` rows next to `Delete` or `Reset` trigger misclicks (Fitts's Law); use `GetFrameHeight()`-scaled targets and spatial separation (`SeparatorText("Danger Zone")`).
- **Misapplying web DOM WCAG checks:** Dear ImGui renders an immediate-mode canvas with no DOM or ARIA tree—explicitly mark [`dom_ux_probe.js`](../scripts/dom_ux_probe.js) **Not applicable**. Use [`ui_vision_probe.py`](../scripts/ui_vision_probe.py) on captured frames alongside native DPI, theme contrast, and keyboard checks.
- **Blocking the render thread:** executing disk I/O, network calls, or heavy compilation directly in the frame loop freezes input and violates the Doherty Threshold; offload work and surface honest async progress + `Cancel`.
- **Duplicate widget labels without `##id` / `PushID`:** repeated labels (`"Reset"`, `"Remove"`) in the same window silently collide in Dear ImGui's ID stack, dropping clicks or cross-wiring state.
- **Low-contrast custom `ImGuiStyle` themes:** dim `ImGuiCol_TextDisabled` or translucent `ImGuiCol_FrameBg` values often hide secondary labels and keyboard focus highlights; verify active theme colors under real monitor brightness.

## Verification

- **Keyboard-only navigation pass:** with `ImGuiConfigFlags_NavEnableKeyboard` enabled, complete the panel flow using `Tab`, Arrow keys, `Enter`/`Space`, and `Esc`; confirm visible focus highlights and zero focus dead-ends.
- **DPI scaling check:** compare `100%` against `150%` and `200%` DPI scaling (`FontGlobalScale` / HiDPI framebuffer) to verify zero clipped labels, overlapping columns, or shrinking controls.
- **Captured-frame visual probe:** run [`ui_vision_probe.py`](../scripts/ui_vision_probe.py) on captured tool frames to surface outer chrome, container nesting/padding, clutter, small-widget pixel candidates, and pixel-estimated local contrast in `lowContrastBlocks` (pixel-estimated; verify exact `ImGuiStyle` colors live)—report outputs as visual heuristic measurements, never web WCAG compliance.
- **Real cancel & undo state check:** modify fields and trigger `Undo` (`Ctrl+Z` and button) to verify exact pre-edit restoration; launch a real async job and trigger `Cancel` to confirm non-blocking UI and clean halt.
