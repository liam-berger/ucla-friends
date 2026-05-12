import * as Haptics from "expo-haptics";

export function softHaptic(): void {
  void Haptics.selectionAsync().catch(() => {
    // Haptics are best-effort and unavailable on some simulators/web targets.
  });
}

export function impactHaptic(): void {
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {
    // Haptics are best-effort and unavailable on some simulators/web targets.
  });
}
