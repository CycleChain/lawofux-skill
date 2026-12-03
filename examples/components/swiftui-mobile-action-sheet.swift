// lawofux Example — Mobile Subscription Action Sheet (SwiftUI)
//
// Before: hidden auto-renewal fine print, confirmshaming decline copy, sub-44pt touch icons.
// Principles & Research:
// - FFitts Law (Bi et al., CHI 2013) & Apple HIG: >=44x44 pt hit targets with .contentShape(Rectangle()).
// - Mobile Reach (Hoober grip observations — observational ergonomic guidance, not dogma):
//   bottom-anchored primary CTA stays reachable one-handed while upper billing details scroll at large text sizes.
// - Transparent Pricing & Neutral Exit (Mathur et al., CSCW 2019): explicit recurring terms, zero confirmshaming.
// - Dynamic Type & VoiceOver: @ScaledMetric spacing + explicit accessibilityLabel / accessibilityHint.

import SwiftUI

struct SubscriptionPlanSummary {
    let planName: String
    let dueToday: String
    let recurringPrice: String
    let renewalDate: String
}

struct SubscriptionActionSheet: View {
    let plan: SubscriptionPlanSummary
    let onKeepAndRenew: () -> Void
    let onConfirmCancel: () -> Void
    let onDismiss: () -> Void

    @State private var isConfirmingCancel = false
    @ScaledMetric(relativeTo: .body) private var sectionSpacing: CGFloat = 16
    @ScaledMetric(relativeTo: .body) private var controlMinHeight: CGFloat = 48

    private var targetHeight: CGFloat { max(44, controlMinHeight) }

    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Text("Manage Subscription").font(.headline).accessibilityAddTraits(.isHeader)
                Spacer()
                Button(action: onDismiss) {
                    Image(systemName: "xmark")
                        .font(.body.weight(.semibold))
                        .frame(minWidth: 44, minHeight: 44)
                        .contentShape(Rectangle())
                }
                .accessibilityLabel("Close subscription sheet")
                .accessibilityHint("Returns without changing your plan.")
            }
            .padding(.horizontal).padding(.top, 8)

            Divider()

            ScrollView {
                VStack(alignment: .leading, spacing: sectionSpacing) {
                    Text(plan.planName).font(.title3.weight(.semibold))

                    VStack(alignment: .leading, spacing: 8) {
                        summaryRow("Due today", plan.dueToday)
                        summaryRow("Recurring price", plan.recurringPrice)
                        summaryRow("Next renewal", plan.renewalDate)
                    }
                    .padding()
                    .background(Color(.secondarySystemBackground), in: RoundedRectangle(cornerRadius: 12))

                    Text("Renews automatically unless canceled 24 hours before renewal. Access stays active through the end of the paid period.")
                        .font(.subheadline).foregroundStyle(.secondary)
                        .fixedSize(horizontal: false, vertical: true)

                    // Spatially separated destructive action: neutral label, equal clarity, zero confirmshaming.
                    Divider().padding(.top, 6)

                    if isConfirmingCancel {
                        VStack(alignment: .leading, spacing: 12) {
                            Text("Cancel \(plan.planName)? Access continues until \(plan.renewalDate).")
                                .font(.subheadline.weight(.medium))
                            HStack(spacing: 12) {
                                Button(role: .destructive, action: onConfirmCancel) {
                                    Text("Confirm Cancellation")
                                        .frame(maxWidth: .infinity, minHeight: targetHeight)
                                        .contentShape(Rectangle())
                                }
                                .buttonStyle(.borderedProminent)
                                .accessibilityHint("Stops automatic renewal on \(plan.renewalDate).")

                                Button { isConfirmingCancel = false } label: {
                                    Text("Keep Plan")
                                        .frame(minWidth: 44, minHeight: targetHeight)
                                        .contentShape(Rectangle())
                                }
                                .buttonStyle(.bordered)
                            }
                        }
                    } else {
                        Button(role: .destructive) { isConfirmingCancel = true } label: {
                            Text("Cancel Subscription")
                                .frame(maxWidth: .infinity, minHeight: targetHeight)
                                .contentShape(Rectangle())
                        }
                        .buttonStyle(.bordered)
                        .accessibilityLabel("Cancel \(plan.planName) subscription")
                        .accessibilityHint("Opens confirmation to stop future renewals.")
                    }
                }
                .padding()
            }

            Divider()

            // Bottom-anchored primary action in comfortable reach (Hoober ergonomic guidance).
            Button(action: onKeepAndRenew) {
                Text("Keep \(plan.planName) (\(plan.recurringPrice))")
                    .font(.body.weight(.semibold))
                    .frame(maxWidth: .infinity, minHeight: targetHeight)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.borderedProminent)
            .accessibilityLabel("Keep \(plan.planName) at \(plan.recurringPrice)")
            .accessibilityHint("Confirms your active plan and closes this sheet.")
            .padding()
            .background(.regularMaterial)
        }
    }

    private func summaryRow(_ label: String, _ value: String) -> some View {
        HStack(alignment: .firstTextBaseline) {
            Text(label).foregroundStyle(.secondary)
            Spacer(minLength: 12)
            Text(value).fontWeight(.semibold).multilineTextAlignment(.trailing)
        }
        .font(.body)
        .accessibilityElement(children: .combine)
    }
}
