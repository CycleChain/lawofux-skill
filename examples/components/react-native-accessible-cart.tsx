// lawofux Example — Accessible Checkout Cart (React Native + TypeScript)
// Platform Boundary: Native iOS/Android views (not web DOM). Audit visuals via ui_vision_probe.py
// and test VoiceOver / TalkBack focus order & font scaling natively—never run web dom_ux_probe.js.
// Before: 28px remove traps, hidden shipping drip fee, modal spam, fixed-height text clipping, wiped promo.
// Principles: FFitts (>=48pt + hitSlop), Flow + Undo banner, Reduce Motion, upfront totals, preserved promo.

import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, Platform, Pressable, ScrollView,
  StyleSheet, Switch, Text, TextInput, View,
} from 'react-native';

export interface CartItem { id: string; name: string; priceUsd: number; }
interface Props { initialItems: CartItem[]; flatShippingUsd?: number; onPay: (totalUsd: number) => void; }
const fmt = (n: number) => `$${n.toFixed(2)}`;

export function AccessibleCart({ initialItems, flatShippingUsd = 6.0, onPay }: Props) {
  const [items, setItems] = useState<CartItem[]>(initialItems);
  const [removed, setRemoved] = useState<{ item: CartItem; index: number } | null>(null);
  const [giftWrap, setGiftWrap] = useState(false); // Unchecked by default: zero pre-checked add-ons.
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState<string | null>(null);
  const [discountUsd, setDiscountUsd] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const promoRef = useRef<TextInput>(null);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (mounted) setReduceMotion(v); });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => { mounted = false; sub.remove(); };
  }, []);

  const subtotal = items.reduce((sum, item) => sum + item.priceUsd, 0);
  const shipping = items.length > 0 ? flatShippingUsd : 0;
  const total = Math.max(0, subtotal + shipping + (giftWrap && items.length > 0 ? 4.0 : 0) - discountUsd);
  const pressStyle = (pressed: boolean) => (pressed && !reduceMotion ? s.pressed : undefined);

  const removeItem = (index: number) => {
    const target = items[index];
    setItems((prev) => prev.filter((_, i) => i !== index));
    setRemoved({ item: target, index });
    AccessibilityInfo.announceForAccessibility(`Removed ${target.name}. Undo available.`);
  };
  const undoRemove = () => {
    if (!removed) return;
    setItems((prev) => { const next = [...prev]; next.splice(Math.min(removed.index, next.length), 0, removed.item); return next; });
    AccessibilityInfo.announceForAccessibility(`Restored ${removed.item.name}.`);
    setRemoved(null);
  };
  const applyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'SAVE10') {
      setDiscountUsd(10); setPromoError(null);
      AccessibilityInfo.announceForAccessibility('Promo SAVE10 applied. $10.00 off.');
    } else {
      // Preserve promoInput so users fix a typo instead of retyping from scratch.
      setPromoError(code ? `"${promoInput.trim()}" is not valid. Try SAVE10 or edit your code.` : 'Enter a promo code first.');
      promoRef.current?.focus();
    }
  };

  return (
    <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
      <Text allowFontScaling accessibilityRole="header" style={s.heading}>Your Cart</Text>
      {/* Flow + Undo: instant reversible removal without disruptive confirmation modal spam. */}
      {removed && (
        <View style={s.undoBanner} accessibilityLiveRegion="polite">
          <Text allowFontScaling style={s.flexText}>Removed {removed.item.name}.</Text>
          <Pressable onPress={undoRemove} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Undo removing ${removed.item.name}`} accessibilityHint="Restores item to your cart." style={({ pressed }) => [s.btn, s.secondaryBtn, pressStyle(pressed)]}>
            <Text allowFontScaling style={s.secondaryBtnText}>Undo</Text>
          </Pressable>
        </View>
      )}
      {items.length === 0 && <Text allowFontScaling style={s.meta}>Your cart is empty.</Text>}
      {items.map((item, idx) => (
        <View key={item.id} style={s.card}>
          <View style={s.itemInfo}>
            <Text allowFontScaling style={s.itemName}>{item.name}</Text>
            <Text allowFontScaling style={s.meta}>{fmt(item.priceUsd)}</Text>
          </View>
          <Pressable onPress={() => removeItem(idx)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Remove ${item.name}`} accessibilityHint="Removes item with an Undo banner." style={({ pressed }) => [s.btn, s.secondaryBtn, pressStyle(pressed)]}>
            <Text allowFontScaling style={s.secondaryBtnText}>Remove</Text>
          </Pressable>
        </View>
      ))}
      <View style={s.switchRow}>
        <Text allowFontScaling style={s.flexText}>Add gift wrap (+$4.00, optional)</Text>
        <Switch value={giftWrap} onValueChange={setGiftWrap} accessibilityRole="switch" accessibilityLabel="Add gift wrap for four dollars" accessibilityState={{ checked: giftWrap }} />
      </View>

      <View style={s.promoBlock}>
        <Text allowFontScaling style={s.label}>Promo code</Text>
        <View style={s.rowWrap}>
          <TextInput
            ref={promoRef} value={promoInput} onChangeText={(t) => { setPromoInput(t); setPromoError(null); }}
            placeholder="e.g. SAVE10" autoCapitalize="characters" allowFontScaling
            accessibilityLabel="Promo code" accessibilityHint="Type a discount code then press Apply."
            style={[s.input, promoError ? s.inputError : null]}
          />
          <Pressable onPress={applyPromo} hitSlop={8} accessibilityRole="button" accessibilityLabel="Apply promo code" style={({ pressed }) => [s.btn, s.secondaryBtn, pressStyle(pressed)]}>
            <Text allowFontScaling style={s.secondaryBtnText}>Apply</Text>
          </Pressable>
        </View>
        {promoError && <Text allowFontScaling accessibilityLiveRegion="polite" accessibilityRole="alert" style={s.errorText}>{promoError}</Text>}
      </View>

      {/* Transparent totals upfront: zero surprise shipping drip fees at final step. */}
      <View style={s.summary}>
        <Text allowFontScaling style={s.meta}>Subtotal: {fmt(subtotal)}  |  Shipping: {fmt(shipping)}</Text>
        {discountUsd > 0 && <Text allowFontScaling style={s.meta}>Promo discount: -{fmt(discountUsd)}</Text>}
        <Text allowFontScaling style={s.total}>Total: {fmt(total)}</Text>
      </View>

      <Pressable
        disabled={items.length === 0} onPress={() => onPay(total)} hitSlop={8}
        accessibilityRole="button" accessibilityLabel={`Pay ${fmt(total)}`}
        accessibilityHint="Charges the itemized total shown above." accessibilityState={{ disabled: items.length === 0 }}
        style={({ pressed }) => [s.btn, s.primaryBtn, items.length === 0 && s.disabled, pressStyle(pressed)]}
      ><Text allowFontScaling style={s.primaryBtnText}>Pay {fmt(total)}</Text></Pressable>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { padding: 16, gap: 12 }, heading: { fontSize: 22, fontWeight: '700', color: '#111827' },
  // Zero fixed height + flexShrink: 1 + flexWrap prevents clipping at 200% font scale.
  card: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#D1D5DB' },
  itemInfo: { flexShrink: 1, flexGrow: 1, minWidth: 140 }, itemName: { fontSize: 16, fontWeight: '600', color: '#111827' },
  meta: { fontSize: 14, color: '#374151' }, flexText: { flexShrink: 1, flexGrow: 1, fontSize: 15, color: '#111827' },
  undoBanner: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, padding: 12, borderRadius: 10, backgroundColor: '#FEF3C7', borderWidth: 1, borderColor: '#B45309' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 48 },
  promoBlock: { gap: 6 }, label: { fontSize: 14, fontWeight: '600', color: '#111827' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  input: { flexGrow: 1, flexShrink: 1, minWidth: 160, minHeight: 48, borderWidth: 1, borderColor: '#6B7280', borderRadius: 8, paddingHorizontal: 12, fontSize: 16, color: '#111827' },
  inputError: { borderColor: '#B91C1C', borderWidth: 2 }, errorText: { fontSize: 14, color: '#B91C1C', fontWeight: '600' },
  summary: { gap: 4, paddingVertical: 8, borderTopWidth: 1, borderColor: '#E5E7EB' }, total: { fontSize: 18, fontWeight: '700', color: '#111827' },
  btn: { minHeight: 48, minWidth: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 10 },
  primaryBtn: { backgroundColor: '#1D4ED8' }, primaryBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  secondaryBtn: { borderWidth: 1, borderColor: '#374151' }, secondaryBtnText: { color: '#111827', fontSize: 15, fontWeight: '600' },
  disabled: { opacity: 0.45 }, pressed: { opacity: Platform.OS === 'ios' ? 0.72 : 0.85 },
});
