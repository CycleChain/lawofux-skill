// lawofux Example — Native Asset Inspector Panel (C++20 + Dear ImGui)
//
// Platform Boundary: Dear ImGui is a native immediate-mode UI (not web DOM). Audit against native
// keyboard/gamepad nav (ImGuiConfigFlags_NavEnableKeyboard), DPI scaling (GetFontSize()/GetFrameHeight()),
// active-theme contrast, and Fitts target separation—never web HTML/ARIA rules.
//
// Before (Flawed): hardcoded pixel sizes shrink on HiDPI; Delete sits beside Save; fake progress; no Undo.
// lawofux Principles: Fitts's Law (DPI targets + destructive separation), Tesler's Law (editable defaults + Undo),
// Doherty Threshold (honest async stage + Cancel), Flow vs. Safety (inline two-step Delete, no modal spam).

#include "imgui.h"
#include <algorithm>
#include <array>
#include <cstdio>
#include <string>

struct InspectorSnapshot {
    std::array<char, 128> asset_name{};
    float lod_bias = 0.0f;
    int compression_preset = 1; // 0 = Uncompressed, 1 = BC7 Balanced, 2 = BC7 Fast
};

struct InspectorState {
    InspectorSnapshot current{{"hero_armor_albedo.uasset"}, 0.0f, 1};
    InspectorSnapshot pending_edit{};
    InspectorSnapshot undo_snapshot{};
    bool has_undo = false;

    // Non-blocking async job state updated by engine worker/poll loop.
    bool job_running = false;
    bool cancel_requested = false;
    int job_step = 0;
    int job_total_steps = 0;
    std::string job_stage = "Idle";

    bool confirm_delete_open = false;
    bool save_requested = false;
    bool delete_confirmed = false;
    std::string status_message;
};

inline void CommitUndo(InspectorState& state, const InspectorSnapshot& before) {
    state.undo_snapshot = before;
    state.has_undo = true;
}

inline void RestoreUndo(InspectorState& state) {
    if (!state.has_undo) return;
    std::swap(state.current, state.undo_snapshot);
    state.status_message = "Restored previous inspector values.";
}

inline void RenderAssetInspectorPanel(InspectorState& state) {
    if (!ImGui::Begin("Asset Inspector")) { ImGui::End(); return; }

    // DPI-scaled dimensions (Fitts's Law across 1x..2.5x monitors).
    const float font_px = ImGui::GetFontSize();
    const float btn_h = std::max(ImGui::GetFrameHeight() * 1.35f, font_px * 2.0f);
    const float gap_y = font_px * 0.75f;

    if (ImGui::IsWindowFocused(ImGuiFocusedFlags_RootAndChildWindows) &&
        ImGui::GetIO().KeyCtrl && ImGui::IsKeyPressed(ImGuiKey_Z, false)) {
        RestoreUndo(state);
    }

    ImGui::TextUnformatted("Asset Properties");
    ImGui::Separator();

    // Capture pre-widget state so Undo always restores values from BEFORE the edit.
    const InspectorSnapshot before = state.current;
    ImGui::BeginDisabled(state.job_running);

    ImGui::InputText("Asset Name", state.current.asset_name.data(), state.current.asset_name.size());
    if (ImGui::IsItemActivated()) state.pending_edit = before;
    if (ImGui::IsItemDeactivatedAfterEdit()) CommitUndo(state, state.pending_edit);

    ImGui::SliderFloat("LOD Bias", &state.current.lod_bias, -2.0f, 2.0f, "%.2f");
    if (ImGui::IsItemActivated()) state.pending_edit = before;
    if (ImGui::IsItemDeactivatedAfterEdit()) CommitUndo(state, state.pending_edit);

    constexpr const char* kPresets[] = {"Uncompressed (Lossless)", "BC7 Balanced (Default)", "BC7 Fast"};
    if (ImGui::Combo("Compression", &state.current.compression_preset, kPresets, IM_ARRAYSIZE(kPresets))) {
        CommitUndo(state, before);
    }

    ImGui::Dummy(ImVec2(0.0f, gap_y * 0.5f));

    // Tesler's Law: one-click engine defaults + single-click Undo restoration.
    if (ImGui::Button("Apply Defaults", ImVec2(0.0f, btn_h))) {
        CommitUndo(state, before);
        state.current.lod_bias = 0.0f;
        state.current.compression_preset = 1;
        state.status_message = "Applied engine defaults (Undo available).";
    }
    ImGui::SameLine();
    ImGui::BeginDisabled(!state.has_undo);
    if (ImGui::Button("Undo", ImVec2(font_px * 5.0f, btn_h))) RestoreUndo(state);
    ImGui::EndDisabled();
    ImGui::SameLine();
    if (ImGui::Button("Save & Rebuild", ImVec2(0.0f, btn_h))) {
        state.save_requested = true;
        state.confirm_delete_open = false;
        state.status_message = "Queued non-blocking rebuild.";
    }
    ImGui::EndDisabled();

    // Doherty Threshold: non-blocking async status with honest stage/step counter + Cancel.
    if (state.job_running) {
        ImGui::Dummy(ImVec2(0.0f, gap_y));
        ImGui::Separator();
        char label[160];
        if (state.job_total_steps > 0) {
            std::snprintf(label, sizeof(label), "%s (%d / %d)", state.job_stage.c_str(), state.job_step, state.job_total_steps);
            const float ratio = static_cast<float>(state.job_step) / static_cast<float>(state.job_total_steps);
            ImGui::ProgressBar(std::clamp(ratio, 0.0f, 1.0f), ImVec2(-font_px * 7.0f, btn_h), label);
        } else {
            ImGui::AlignTextToFramePadding();
            ImGui::TextUnformatted(state.job_stage.c_str()); // No fabricated percentage.
        }
        ImGui::SameLine();
        ImGui::BeginDisabled(state.cancel_requested);
        if (ImGui::Button(state.cancel_requested ? "Stopping...##job_cancel" : "Cancel##job_cancel", ImVec2(font_px * 6.5f, btn_h))) {
            state.cancel_requested = true;
            state.status_message = "Cancellation requested; waiting for safe checkpoint.";
        }
        ImGui::EndDisabled();
    }

    if (!state.status_message.empty()) {
        ImGui::Dummy(ImVec2(0.0f, gap_y * 0.5f));
        ImGui::TextWrapped("%s", state.status_message.c_str());
    }

    // Spatially separated destructive zone with explicit inline two-step confirmation bar.
    ImGui::Dummy(ImVec2(0.0f, gap_y * 1.5f));
    ImGui::SeparatorText("Danger Zone");

    if (!state.confirm_delete_open) {
        ImGui::BeginDisabled(state.job_running);
        if (ImGui::Button("Delete Asset...", ImVec2(0.0f, btn_h))) state.confirm_delete_open = true;
        ImGui::EndDisabled();
    } else {
        ImGui::TextWrapped("Delete '%s' from disk? Open scene references will break.", state.current.asset_name.data());
        ImGui::PushStyleColor(ImGuiCol_Button, ImVec4(0.68f, 0.14f, 0.14f, 1.0f));
        ImGui::PushStyleColor(ImGuiCol_ButtonHovered, ImVec4(0.80f, 0.18f, 0.18f, 1.0f));
        ImGui::PushStyleColor(ImGuiCol_Text, ImVec4(1.0f, 1.0f, 1.0f, 1.0f));
        if (ImGui::Button("Confirm Delete", ImVec2(0.0f, btn_h))) {
            state.delete_confirmed = true;
            state.confirm_delete_open = false;
            state.status_message = "Asset deletion confirmed.";
        }
        ImGui::PopStyleColor(3);
        ImGui::SameLine();
        if (ImGui::Button("Cancel##delete_cancel", ImVec2(font_px * 6.0f, btn_h))) state.confirm_delete_open = false;
    }

    ImGui::End();
}
