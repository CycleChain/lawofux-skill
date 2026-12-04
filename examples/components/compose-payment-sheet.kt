// lawofux Example — Accessible Payment Confirmation Sheet (Jetpack Compose + Material 3)
//
// Platform Boundary: Android Jetpack Compose is a native Canvas/Semantics UI (not web DOM).
// Audit screenshots with ui_vision_probe.py --dpr 2/--dpr 3 and verify Compose semantics /
// TalkBack focus traversal and 200% fontScale natively—never run web dom_ux_probe.js.
//
// Before (Flawed): 32dp close icon, pre-checked upsell, biometric-only gate blocking paste,
// fixed-height sheet clipping at 200% fontScale, Snackbar-only rejection wiping input.
// lawofux Principles: FFitts Law / Material 3 (>=48dp targets), WCAG 2.2 SC 3.3.8 (biometric +
// paste-friendly password/passkey fallback), transparent pricing (Mathur 2019), preserved input.

package dev.lawofux.examples.compose

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun PaymentConfirmSheet(
    planName: String = "Pro License (one-time)",
    basePriceUsd: Double = 49.00,
    protectionPriceUsd: Double = 9.00,
    onBiometricConfirm: (totalUsd: Double, includeProtection: Boolean) -> Unit,
    onPasskeyConfirm: (totalUsd: Double, includeProtection: Boolean) -> Unit,
    onPasswordConfirm: (password: String, totalUsd: Double, includeProtection: Boolean) -> String?,
    onDismiss: () -> Unit,
) {
    // Unchecked optional add-on (no sneak-into-basket); rememberSaveable preserves input across rotation.
    var includeProtection by rememberSaveable { mutableStateOf(false) }
    var usePasswordFallback by rememberSaveable { mutableStateOf(false) }
    var password by rememberSaveable { mutableStateOf("") }
    var fieldError by rememberSaveable { mutableStateOf<String?>(null) }
    var bannerError by rememberSaveable { mutableStateOf<String?>(null) }
    val passwordFocus = remember { FocusRequester() }

    val totalUsd = basePriceUsd + if (includeProtection) protectionPriceUsd else 0.0
    val totalLabel = String.format(Locale.US, "\$%.2f", totalUsd)
    val baseLabel = String.format(Locale.US, "\$%.2f", basePriceUsd)
    val addOnLabel = String.format(Locale.US, "+\$%.2f", protectionPriceUsd)
    val colors = MaterialTheme.colorScheme
    val minTarget = Modifier.minimumInteractiveComponentSize().heightIn(min = 48.dp)

    LaunchedEffect(usePasswordFallback) { if (usePasswordFallback) passwordFocus.requestFocus() }

    ModalBottomSheet(onDismissRequest = onDismiss, containerColor = colors.surface) {
        // Scrollable Column with zero fixed height prevents clipping at 200% Android fontScale.
        Column(
            modifier = Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(horizontal = 20.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                Text("Confirm Payment", style = MaterialTheme.typography.titleLarge, modifier = Modifier.weight(1f).semantics { heading() })
                TextButton(onClick = onDismiss, modifier = minTarget) { Text("Close") }
            }

            // Transparent price breakdown upfront (zero drip fees or hidden auto-renewal).
            Surface(color = colors.surfaceVariant, shape = MaterialTheme.shapes.medium) {
                Column(Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("$planName — $baseLabel", style = MaterialTheme.typography.bodyLarge)
                    Text("Total due today: $totalLabel (one-time, no auto-renewal)", style = MaterialTheme.typography.titleMedium, color = colors.onSurfaceVariant)
                }
            }

            // Single merged >=48dp touch & TalkBack target for unchecked optional add-on.
            Row(
                modifier = Modifier.fillMaxWidth().heightIn(min = 48.dp)
                    .toggleable(value = includeProtection, role = Role.Checkbox, onValueChange = { includeProtection = it }),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Checkbox(checked = includeProtection, onCheckedChange = null, modifier = Modifier.minimumInteractiveComponentSize())
                Text("Add invoice archive protection ($addOnLabel one-time, optional)", style = MaterialTheme.typography.bodyMedium, modifier = Modifier.weight(1f))
            }

            // Persistent inline live-region alert (never Snackbar-only, survives until resolved).
            bannerError?.let { msg ->
                Surface(
                    color = colors.errorContainer, contentColor = colors.onErrorContainer,
                    shape = MaterialTheme.shapes.small,
                    modifier = Modifier.fillMaxWidth().semantics { liveRegion = LiveRegionMode.Polite },
                ) {
                    Text(msg, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.padding(12.dp))
                }
            }

            // WCAG 2.2 SC 3.3.8: Biometric shortcut WITH paste-friendly password & passkey fallback.
            if (usePasswordFallback) {
                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it; fieldError = null }, // Never block paste or password managers.
                    label = { Text("Account password") },
                    visualTransformation = PasswordVisualTransformation(),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
                    singleLine = true,
                    isError = fieldError != null,
                    supportingText = { Text(fieldError ?: "Paste from your password manager is supported.") },
                    modifier = Modifier.fillMaxWidth().focusRequester(passwordFocus),
                )
            }

            // Wrapping action bar keeps >=48dp FFitts targets intact at 200% font scale.
            FlowRow(
                modifier = Modifier.fillMaxWidth().padding(bottom = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                if (!usePasswordFallback) {
                    Button(onClick = { bannerError = null; onBiometricConfirm(totalUsd, includeProtection) }, modifier = minTarget) { Text("Pay $totalLabel with Biometrics") }
                    OutlinedButton(onClick = { bannerError = null; onPasskeyConfirm(totalUsd, includeProtection) }, modifier = minTarget) { Text("Use Passkey") }
                    OutlinedButton(onClick = { usePasswordFallback = true; bannerError = null }, modifier = minTarget) { Text("Use Password") }
                } else {
                    Button(
                        onClick = {
                            if (password.isBlank()) {
                                fieldError = "Enter your password to authorize $totalLabel."
                                bannerError = "Payment not sent. Fix the highlighted field; your input was kept."
                                passwordFocus.requestFocus()
                            } else {
                                val err = onPasswordConfirm(password, totalUsd, includeProtection)
                                fieldError = err; bannerError = err // Preserves typed password on rejection.
                                if (err != null) passwordFocus.requestFocus()
                            }
                        },
                        modifier = minTarget,
                    ) { Text("Confirm & Pay $totalLabel") }
                    OutlinedButton(onClick = { usePasswordFallback = false; fieldError = null; bannerError = null }, modifier = minTarget) { Text("Back to Biometrics") }
                }
            }
        }
    }
}
