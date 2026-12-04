// lawofux Example — Native Desktop Inspector & Safe Destructive Confirm (Qt 6 / QML)
// Platform Boundary: Qt Quick renders a native scene graph (not web DOM). Audit HiDPI via
// ui_vision_probe.py --dpr 2 and verify Qt Accessibility / keyboard Tab order—never dom_ux_probe.js.
// Before: hardcoded hex breaking OS High Contrast/Dark Mode, 24px buttons, Delete beside Apply, fake %.
// Principles: Fitts (>=44px + Danger Zone gap), Tesler (Apply + Undo), Doherty (honest steps + Cancel).

import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

Pane {
    id: root; padding: 16; focus: true
    property string assetName: "hero_armor_albedo.uasset"
    property int lodBias: 0
    property var undoSnapshot: null
    property bool jobRunning: false
    property bool cancelRequested: false
    property int jobStep: 0
    property int jobTotalSteps: 0
    property string jobStage: "Idle"
    property bool confirmDeleteOpen: false
    property string statusMessage: ""
    signal applyRequested(string name, int lod)
    signal cancelJobRequested()
    signal deleteConfirmed(string name)

    Accessible.role: Accessible.Pane; Accessible.name: "Asset Inspector"
    Accessible.description: "Edit asset settings, monitor rebuild steps, or confirm deletion."
    Keys.onEscapePressed: (event) => {
        if (root.confirmDeleteOpen) { root.confirmDeleteOpen = false; root.statusMessage = "Deletion cancelled."; event.accepted = true }
    }
    function applyChanges() {
        root.undoSnapshot = { name: root.assetName, lod: root.lodBias }
        root.assetName = nameField.text.trim().length > 0 ? nameField.text.trim() : root.assetName
        root.lodBias = lodSpin.value; root.confirmDeleteOpen = false
        root.statusMessage = "Changes applied. Undo available."; root.applyRequested(root.assetName, root.lodBias)
    }
    function undoChanges() {
        if (!root.undoSnapshot) return
        root.assetName = root.undoSnapshot.name; root.lodBias = root.undoSnapshot.lod
        nameField.text = root.assetName; lodSpin.value = root.lodBias
        root.undoSnapshot = null; root.statusMessage = "Restored previous asset settings."
    }

    ColumnLayout {
        anchors.fill: parent; spacing: 12
        Label {
            text: "Asset Properties"; font.bold: true; font.pointSize: 14; color: root.palette.windowText
            Accessible.role: Accessible.Heading; Accessible.name: text
        }
        GridLayout {
            columns: 2; columnSpacing: 12; rowSpacing: 10; Layout.fillWidth: true; enabled: !root.jobRunning
            Label { text: "Asset Name"; color: root.palette.windowText }
            TextField {
                id: nameField; Layout.fillWidth: true; implicitHeight: 44; implicitWidth: 44; text: root.assetName
                Accessible.role: Accessible.EditableText; Accessible.name: "Asset Name"; Accessible.description: "Editable asset identifier."
            }
            Label { text: "LOD Bias"; color: root.palette.windowText }
            SpinBox {
                id: lodSpin; implicitHeight: 44; implicitWidth: 120; from: -2; to: 2; value: root.lodBias
                Accessible.role: Accessible.SpinBox; Accessible.name: "LOD Bias"; Accessible.description: "Level of detail bias from -2 to 2."
            }
        }
        // Tesler's Law: direct Apply paired with single-click Undo snapshot.
        RowLayout {
            spacing: 10; enabled: !root.jobRunning
            Button {
                text: "Apply"; highlighted: true; implicitHeight: 44; implicitWidth: Math.max(44, implicitContentWidth + 24)
                onClicked: root.applyChanges()
                Accessible.role: Accessible.Button; Accessible.name: "Apply changes"; Accessible.description: "Saves edits and stores an undo snapshot."
            }
            Button {
                text: "Undo"; enabled: root.undoSnapshot !== null; implicitHeight: 44; implicitWidth: Math.max(44, implicitContentWidth + 24)
                onClicked: root.undoChanges()
                Accessible.role: Accessible.Button; Accessible.name: "Undo last apply"; Accessible.description: "Restores previous asset settings."
            }
        }
        // Doherty Threshold: non-blocking BusyIndicator + honest step ProgressBar + Cancel.
        RowLayout {
            visible: root.jobRunning; Layout.fillWidth: true; spacing: 10
            BusyIndicator { running: root.jobRunning; implicitHeight: 44; implicitWidth: 44 }
            ColumnLayout {
                Layout.fillWidth: true; spacing: 4
                Label {
                    color: root.palette.windowText
                    text: root.jobTotalSteps > 0 ? root.jobStage + " (Step " + root.jobStep + " of " + root.jobTotalSteps + ")" : root.jobStage
                    Accessible.role: Accessible.StaticText; Accessible.name: text
                }
                ProgressBar {
                    Layout.fillWidth: true; from: 0; to: Math.max(1, root.jobTotalSteps); value: root.jobStep; indeterminate: root.jobTotalSteps <= 0
                    Accessible.role: Accessible.ProgressBar; Accessible.name: "Rebuild progress"; Accessible.description: root.jobStage
                }
            }
            Button {
                text: root.cancelRequested ? "Stopping..." : "Cancel"; enabled: !root.cancelRequested
                implicitHeight: 44; implicitWidth: Math.max(44, implicitContentWidth + 24)
                onClicked: { root.cancelRequested = true; root.statusMessage = "Cancellation requested at safe checkpoint."; root.cancelJobRequested() }
                Accessible.role: Accessible.Button; Accessible.name: "Cancel rebuild"; Accessible.description: "Requests safe cancellation."
            }
        }
        Label {
            visible: root.statusMessage.length > 0; text: root.statusMessage; wrapMode: Text.WordWrap; color: root.palette.windowText; Layout.fillWidth: true
            Accessible.role: Accessible.AlertMessage; Accessible.name: text
        }
        // Spatially separated Danger Zone using system palette colors (High Contrast & Dark Mode safe).
        Rectangle { Layout.fillWidth: true; Layout.topMargin: 16; implicitHeight: 1; color: root.palette.mid }
        Label { text: "Danger Zone"; font.bold: true; color: root.palette.windowText; Accessible.role: Accessible.Heading; Accessible.name: "Danger Zone" }
        Button {
            visible: !root.confirmDeleteOpen; enabled: !root.jobRunning; text: "Delete Asset..."
            implicitHeight: 44; implicitWidth: Math.max(44, implicitContentWidth + 24); onClicked: root.confirmDeleteOpen = true
            Accessible.role: Accessible.Button; Accessible.name: "Delete Asset"; Accessible.description: "Opens inline two-step delete confirmation."
        }
        ColumnLayout {
            visible: root.confirmDeleteOpen; Layout.fillWidth: true; spacing: 8
            Label {
                text: "Warning: Delete '" + root.assetName + "' permanently? Press Escape or Cancel to keep it."
                wrapMode: Text.WordWrap; font.bold: true; color: root.palette.windowText; Layout.fillWidth: true
                Accessible.role: Accessible.AlertMessage; Accessible.name: text
            }
            RowLayout {
                spacing: 10
                Button {
                    text: "Confirm Delete"; highlighted: true; implicitHeight: 44; implicitWidth: Math.max(44, implicitContentWidth + 24)
                    onClicked: { root.confirmDeleteOpen = false; root.statusMessage = "Asset deletion confirmed."; root.deleteConfirmed(root.assetName) }
                    Accessible.role: Accessible.Button; Accessible.name: "Confirm Delete"; Accessible.description: "Permanently deletes " + root.assetName
                }
                Button {
                    text: "Cancel"; implicitHeight: 44; implicitWidth: Math.max(44, implicitContentWidth + 24)
                    onClicked: { root.confirmDeleteOpen = false; root.statusMessage = "Deletion cancelled." }
                    Accessible.role: Accessible.Button; Accessible.name: "Cancel deletion"; Accessible.description: "Dismisses confirmation without deleting."
                }
            }
        }
    }
}
