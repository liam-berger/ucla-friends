import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { palette, radii, shadows } from "../theme/palette";
import AppButton from "../ui/AppButton";

type Props = {
  email: string;
  password: string;
  isSaving: boolean;
  isConfigured: boolean;
  rememberMe: boolean;
  onChangeEmail: (value: string) => void;
  onChangePassword: (value: string) => void;
  onSignIn: () => void;
  onCreateAccount: () => void;
  onResendConfirmation: () => void;
  onForgotPassword: () => void;
  onToggleRememberMe: (next: boolean) => void;
};

export default function OnboardingScreen({
  email,
  password,
  isSaving,
  isConfigured,
  rememberMe,
  onChangeEmail,
  onChangePassword,
  onSignIn,
  onCreateAccount,
  onResendConfirmation,
  onForgotPassword,
  onToggleRememberMe
}: Props) {
  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.centerWrap}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
      <View style={styles.orbitStage}>
        <View style={[styles.orbitRing, styles.orbitRingOuter]} />
        <View style={[styles.orbitRing, styles.orbitRingInner]} />
        <View style={[styles.orbitDot, styles.dotOne]}>
          <Text style={styles.orbitDotText}>21</Text>
        </View>
        <View style={[styles.orbitDot, styles.dotTwo]}>
          <Text style={styles.orbitDotText}>LA</Text>
        </View>
        <View style={[styles.orbitDot, styles.dotThree]}>
          <Text style={styles.orbitDotText}>U</Text>
        </View>
        <View style={styles.logoBubble}>
          <Text style={styles.logoEmoji}>*</Text>
        </View>
      </View>
      <Text style={styles.brandKicker}>friends at UCLA</Text>
      <Text style={styles.brandTitle}>Delightful campus plans</Text>
      <Text style={styles.brandSubtitle}>Start here</Text>

      <View style={styles.authCard}>
        <Text style={styles.inputLabel}>UCLA Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={onChangeEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          returnKeyType="next"
          placeholder="username@g.ucla.edu"
          placeholderTextColor={palette.muted}
        />

        <Text style={styles.inputLabel}>Password</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={onChangePassword}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={onSignIn}
          placeholder="••••••••"
          placeholderTextColor={palette.muted}
        />

        <Pressable
          onPress={() => onToggleRememberMe(!rememberMe)}
          disabled={isSaving}
          style={styles.rememberRow}
          hitSlop={8}
        >
          <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
            {rememberMe ? <Text style={styles.checkmark}>✓</Text> : null}
          </View>
          <Text style={styles.rememberLabel}>Stay signed in</Text>
        </Pressable>

        <AppButton label={isSaving ? "Working..." : "Sign In"} onPress={onSignIn} disabled={isSaving || !isConfigured} />
        <AppButton
          label={isSaving ? "Working..." : "Create Account"}
          variant="secondary"
          onPress={onCreateAccount}
          disabled={isSaving || !isConfigured}
        />
        <Pressable
          disabled={isSaving || !isConfigured}
          onPress={onForgotPassword}
          style={styles.resendLinkWrap}
        >
          <Text style={[styles.resendLink, (isSaving || !isConfigured) && styles.resendLinkDisabled]}>
            Forgot password?
          </Text>
        </Pressable>
        <Pressable
          disabled={isSaving || !isConfigured}
          onPress={onResendConfirmation}
          style={styles.resendLinkWrap}
        >
          <Text style={[styles.resendLink, (isSaving || !isConfigured) && styles.resendLinkDisabled]}>
            Resend confirmation email
          </Text>
        </Pressable>
      </View>

      <Text style={styles.eduNote}>Requires a UCLA email ending in `@ucla.edu` or `@g.ucla.edu`.</Text>
      {!isConfigured ? (
        <Text style={styles.eduNote}>Add your Supabase URL and anon key in `.env` before signing in.</Text>
      ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: palette.background
  },
  centerWrap: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 24,
    gap: 10,
    backgroundColor: palette.background
  },
  orbitStage: {
    width: 280,
    height: 280,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6
  },
  orbitRing: {
    position: "absolute",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.74)"
  },
  orbitRingOuter: {
    width: 252,
    height: 252,
    borderRadius: 126
  },
  orbitRingInner: {
    width: 132,
    height: 132,
    borderRadius: 66
  },
  orbitDot: {
    position: "absolute",
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.86)",
    ...shadows.soft
  },
  dotOne: {
    top: 52,
    backgroundColor: "#D9E8FF"
  },
  dotTwo: {
    right: 24,
    top: 98,
    backgroundColor: "#FFD8D2"
  },
  dotThree: {
    left: 30,
    bottom: 58,
    backgroundColor: palette.sage
  },
  orbitDotText: {
    color: palette.foreground,
    fontWeight: "900"
  },
  logoBubble: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.68)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.9)"
  },
  logoEmoji: {
    fontSize: 54,
    color: palette.accent,
    fontWeight: "900"
  },
  brandKicker: {
    textAlign: "center",
    color: palette.muted,
    fontSize: 20,
    fontWeight: "900",
    opacity: 0.55
  },
  brandTitle: {
    textAlign: "center",
    fontSize: 31,
    fontWeight: "900",
    color: palette.foreground,
    marginTop: 2
  },
  brandSubtitle: {
    textAlign: "center",
    color: "#718CFF",
    fontSize: 28,
    fontWeight: "900",
    marginBottom: 18
  },
  authCard: {
    backgroundColor: "rgba(255,255,255,0.68)",
    borderRadius: radii.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: palette.border,
    gap: 8,
    ...shadows.soft
  },
  inputLabel: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: "700",
    color: palette.foreground
  },
  input: {
    backgroundColor: "rgba(239, 237, 239, 0.92)",
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: palette.foreground
  },
  eduNote: {
    textAlign: "center",
    color: palette.muted,
    fontSize: 12,
    marginTop: 4
  },
  resendLink: {
    color: palette.accent,
    fontSize: 13,
    fontWeight: "800",
    textAlign: "center"
  },
  resendLinkWrap: {
    paddingVertical: 8
  },
  resendLinkDisabled: {
    color: palette.muted
  },
  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 6,
    marginTop: 4
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: palette.border,
    backgroundColor: "rgba(239, 237, 239, 0.92)",
    alignItems: "center",
    justifyContent: "center"
  },
  checkboxChecked: {
    backgroundColor: palette.accent,
    borderColor: palette.accent
  },
  checkmark: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
    lineHeight: 14
  },
  rememberLabel: {
    color: palette.foreground,
    fontSize: 14,
    fontWeight: "600"
  }
});
