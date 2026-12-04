// lawofux Example — Material 3 Checkout Confirmation Card (Flutter / Dart)
// Adapter: extensions/flutter.md
//
// Before: 32dp icon traps, pre-checked upsell, confirmshaming exit, SnackBar-only rejection wiping email.
// Principles: FFitts / Material 3 (>=48x48 dp), TextScaler-safe reflow, Semantics + liveRegion errors,
// transparent one-time pricing (Mathur 2019), neutral Cancel, preserved email & focus transfer on rejection.

import 'dart:ui' show FontFeature;
import 'package:flutter/material.dart';

typedef CheckoutSubmitHandler = Future<String?> Function(String email, bool includeProtection);

class CheckoutConfirmCard extends StatefulWidget {
  const CheckoutConfirmCard({
    super.key, this.planName = 'Pro License (one-time)', this.basePrice = 49.0,
    this.protectionPrice = 9.0, this.onSubmit, this.onCancel,
  });

  final String planName;
  final double basePrice, protectionPrice;
  final CheckoutSubmitHandler? onSubmit;
  final VoidCallback? onCancel;

  @override
  State<CheckoutConfirmCard> createState() => _CheckoutConfirmCardState();
}

class _CheckoutConfirmCardState extends State<CheckoutConfirmCard> {
  final _emailController = TextEditingController();
  final _emailFocus = FocusNode();
  bool _includeProtection = false; // Unchecked by default: zero pre-checked dark patterns.
  bool _submitting = false;
  String? _emailError, _bannerError, _confirmation;

  static const _targetStyle = ButtonStyle(
    minimumSize: WidgetStatePropertyAll<Size>(Size(48, 48)),
    tapTargetSize: MaterialTapTargetSize.padded,
  );

  double get _total => widget.basePrice + (_includeProtection ? widget.protectionPrice : 0.0);

  @override
  void dispose() { _emailController.dispose(); _emailFocus.dispose(); super.dispose(); }

  Future<void> _submit() async {
    final email = _emailController.text.trim();
    if (!RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$').hasMatch(email)) {
      setState(() {
        _confirmation = null;
        _emailError = 'Enter a valid email such as name@company.com.';
        _bannerError = 'Fix Receipt email below. Your add-on selection was preserved.';
      });
      _emailFocus.requestFocus();
      return;
    }
    setState(() { _submitting = true; _emailError = _bannerError = _confirmation = null; });
    final rejection = widget.onSubmit != null ? await widget.onSubmit!(email, _includeProtection) : await _simulateServer(email);
    if (!mounted) return;
    if (rejection != null) {
      // Preserve email text & add-on toggle; surface inline + persistent liveRegion banner (never SnackBar-only).
      setState(() {
        _submitting = false; _emailError = rejection;
        _bannerError = 'Payment not processed. Update Receipt email below; your inputs were kept.';
      });
      _emailFocus.requestFocus();
      return;
    }
    setState(() { _submitting = false; _confirmation = 'Confirmed \$${_total.toStringAsFixed(2)} one-time charge. Receipt sent to $email.'; });
  }

  Future<String?> _simulateServer(String email) async {
    await Future<void>.delayed(const Duration(milliseconds: 120));
    return email.toLowerCase() == 'taken@example.com' ? 'This email is already assigned to another billing account.' : null;
  }

  Widget _priceRow(String label, String amount, TextStyle? style) => Row(children: [
        Flexible(fit: FlexFit.tight, child: Text(label, style: style)),
        const SizedBox(width: 12),
        Text(amount, style: style?.copyWith(fontFeatures: const [FontFeature.tabularFigures()])),
      ]);

  Widget _liveBanner(String text, Color bg, Color fg, TextStyle? style) => Semantics(
        liveRegion: true, container: true,
        child: Container(
          margin: const EdgeInsets.only(bottom: 16), padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(8)),
          child: Text(text, style: style?.copyWith(color: fg)),
        ),
      );

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context), cs = theme.colorScheme;
    final totalLabel = '\$${_total.toStringAsFixed(2)}';
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Card(child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min, children: [
          Semantics(header: true, child: Text('Confirm purchase', style: theme.textTheme.titleLarge)),
          const SizedBox(height: 4),
          Text('One-time charge. No automatic renewal.', style: theme.textTheme.bodyMedium?.copyWith(color: cs.onSurfaceVariant)),
          const SizedBox(height: 16),
          if (_bannerError != null) _liveBanner(_bannerError!, cs.errorContainer, cs.onErrorContainer, theme.textTheme.bodyMedium),
          if (_confirmation != null) _liveBanner(_confirmation!, cs.secondaryContainer, cs.onSecondaryContainer, theme.textTheme.bodyMedium),
          Semantics(
            container: true, label: 'Order summary, total due today $totalLabel one-time',
            child: Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(color: cs.surfaceContainerHighest, borderRadius: BorderRadius.circular(8)),
              child: Column(children: [
                _priceRow(widget.planName, '\$${widget.basePrice.toStringAsFixed(2)}', theme.textTheme.bodyMedium),
                const SizedBox(height: 6),
                _priceRow('Invoice protection (optional)', _includeProtection ? '\$${widget.protectionPrice.toStringAsFixed(2)}' : '\$0.00', theme.textTheme.bodyMedium),
                const Divider(height: 20),
                _priceRow('Total due today', totalLabel, theme.textTheme.titleMedium),
              ]),
            ),
          ),
          const SizedBox(height: 8),
          CheckboxListTile(
            value: _includeProtection,
            onChanged: _submitting ? null : (v) => setState(() => _includeProtection = v ?? false),
            controlAffinity: ListTileControlAffinity.leading, contentPadding: EdgeInsets.zero,
            title: Text('Add invoice protection (+\$${widget.protectionPrice.toStringAsFixed(2)} one-time)'),
            subtitle: const Text('Optional manual invoice reissue and archive.'),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _emailController, focusNode: _emailFocus,
            keyboardType: TextInputType.emailAddress, autofillHints: const [AutofillHints.email],
            decoration: InputDecoration(
              labelText: 'Receipt email', helperText: 'Submit taken@example.com to test server rejection recovery.',
              errorText: _emailError, border: const OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 20),
          // TextScaler-safe Wrap prevents RenderFlex overflow at 200%+ accessibility font sizes.
          Wrap(spacing: 12, runSpacing: 12, children: [
            Semantics(
              hint: 'Charges $totalLabel once with no automatic renewal',
              child: FilledButton(style: _targetStyle, onPressed: _submitting ? null : _submit, child: Text(_submitting ? 'Processing...' : 'Confirm & Pay $totalLabel')),
            ),
            OutlinedButton(style: _targetStyle, onPressed: _submitting ? null : widget.onCancel, child: const Text('Cancel')),
          ]),
        ]),
      )),
    );
  }
}
