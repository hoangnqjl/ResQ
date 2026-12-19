import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { requestJson } from "../../api";
import { colors, fontSizes } from "../../theme";

const RESQ_LOGO = require("../../../assets/design/resq-food-logo.png");

export type AuthUser = {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  role: "buyer" | "seller" | "admin";
  is_incognito: boolean;
  dietary_preferences: string[];
  allergies: string[];
};

function AuthHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={s.header}>
      <Pressable onPress={onBack} style={s.backBtn} accessibilityLabel="Back">
        <Text style={s.backIcon}>‹</Text>
      </Pressable>
      <Text style={s.headerTitle}>{title}</Text>
      <View style={{ width: 38 }} />
    </View>
  );
}

export function LoginScreen({
  onBack,
  onSuccess,
  onGoSignUp,
  onGoForgot,
}: {
  onBack: () => void;
  onSuccess: (user: AuthUser, token: string) => Promise<void> | void;
  onGoSignUp: () => void;
  onGoForgot: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await requestJson<{ user: AuthUser; token: string }>("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      await onSuccess(result.user, result.token);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <AuthHeader title="Sign In" onBack={onBack} />
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <View style={s.brandBlock}>
          <Image source={RESQ_LOGO} style={s.logo} resizeMode="contain" />
          <Text style={s.title}>Welcome back</Text>
          <Text style={s.subtitle}>Sign in to rescue fresh meals and manage your orders.</Text>
        </View>

        {error ? (
          <View style={s.errorBox}>
            <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
            <Text style={s.errorText}>{error}</Text>
          </View>
        ) : null}

        <Text style={s.label}>Email</Text>
        <View style={s.inputWrap}>
          <Ionicons name="mail-outline" size={18} color={colors.muted} />
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            keyboardType="email-address"
            style={s.input}
          />
        </View>

        <Text style={s.label}>Password</Text>
        <View style={s.inputWrap}>
          <Ionicons name="lock-closed-outline" size={18} color={colors.muted} />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            placeholderTextColor={colors.muted}
            secureTextEntry={!showPassword}
            style={s.input}
          />
          <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
            <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={18} color={colors.muted} />
          </Pressable>
        </View>

        <Pressable onPress={onGoForgot} style={s.forgotRow}>
          <Text style={s.linkText}>Forgot password?</Text>
        </Pressable>

        <Pressable disabled={busy} onPress={() => void handleLogin()} style={[s.primaryBtn, busy && { opacity: 0.7 }]}>
          {busy ? <ActivityIndicator color={colors.white} /> : <Text style={s.primaryBtnText}>Sign In</Text>}
        </Pressable>

        <View style={s.footerRow}>
          <Text style={s.footerMuted}>Don&apos;t have an account? </Text>
          <Pressable onPress={onGoSignUp}>
            <Text style={s.linkText}>Create account</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function SignUpScreen({
  onBack,
  onSuccess,
  onGoLogin,
}: {
  onBack: () => void;
  onSuccess: (user: AuthUser, token: string) => Promise<void> | void;
  onGoLogin: () => void;
}) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"buyer" | "seller">("buyer");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSignUp = async () => {
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanName || !cleanEmail || password.length < 6) {
      setError("Please enter your name, a valid email, and a password (at least 6 characters).");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await requestJson<{ user: AuthUser; token: string }>("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: cleanName,
          email: cleanEmail,
          phone: phone.trim() || undefined,
          password,
          role,
        }),
      });
      await onSuccess(result.user, result.token);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to create account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <AuthHeader title="Create Account" onBack={onBack} />
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <View style={s.brandBlock}>
          <Image source={RESQ_LOGO} style={s.logo} resizeMode="contain" />
          <Text style={s.title}>Join ResQ Food</Text>
          <Text style={s.subtitle}>Save good meals, protect your privacy, and cut food waste.</Text>
        </View>

        {error ? (
          <View style={s.errorBox}>
            <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
            <Text style={s.errorText}>{error}</Text>
          </View>
        ) : null}

        <Text style={s.label}>Account type</Text>
        <View style={s.roleRow}>
          <Pressable onPress={() => setRole("buyer")} style={[s.roleChip, role === "buyer" && s.roleChipActive]}>
            <Ionicons name="person-outline" size={16} color={role === "buyer" ? colors.white : colors.ink} />
            <Text style={[s.roleChipText, role === "buyer" && s.roleChipTextActive]}>Buyer</Text>
          </Pressable>
          <Pressable onPress={() => setRole("seller")} style={[s.roleChip, role === "seller" && s.roleChipActive]}>
            <Ionicons name="storefront-outline" size={16} color={role === "seller" ? colors.white : colors.ink} />
            <Text style={[s.roleChipText, role === "seller" && s.roleChipTextActive]}>Seller / Store</Text>
          </Pressable>
        </View>

        <Text style={s.label}>Full name</Text>
        <View style={s.inputWrap}>
          <Ionicons name="person-outline" size={18} color={colors.muted} />
          <TextInput value={fullName} onChangeText={setFullName} placeholder="Nguyen Van A" placeholderTextColor={colors.muted} style={s.input} />
        </View>

        <Text style={s.label}>Email</Text>
        <View style={s.inputWrap}>
          <Ionicons name="mail-outline" size={18} color={colors.muted} />
          <TextInput value={email} onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor={colors.muted} autoCapitalize="none" keyboardType="email-address" style={s.input} />
        </View>

        <Text style={s.label}>Phone (optional)</Text>
        <View style={s.inputWrap}>
          <Ionicons name="call-outline" size={18} color={colors.muted} />
          <TextInput value={phone} onChangeText={setPhone} placeholder="+84 90 123 4567" placeholderTextColor={colors.muted} keyboardType="phone-pad" style={s.input} />
        </View>

        <Text style={s.label}>Password</Text>
        <View style={s.inputWrap}>
          <Ionicons name="lock-closed-outline" size={18} color={colors.muted} />
          <TextInput value={password} onChangeText={setPassword} placeholder="At least 6 characters" placeholderTextColor={colors.muted} secureTextEntry style={s.input} />
        </View>

        <Pressable disabled={busy} onPress={() => void handleSignUp()} style={[s.primaryBtn, busy && { opacity: 0.7 }]}>
          {busy ? <ActivityIndicator color={colors.white} /> : <Text style={s.primaryBtnText}>Create Account</Text>}
        </Pressable>

        <View style={s.footerRow}>
          <Text style={s.footerMuted}>Already have an account? </Text>
          <Pressable onPress={onGoLogin}>
            <Text style={s.linkText}>Sign In</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function ForgotPasswordScreen({
  onBack,
  onDone,
}: {
  onBack: () => void;
  onDone: () => void;
}) {
  const [step, setStep] = useState<"request" | "reset">("request");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");

  const requestReset = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    setBusy(true);
    setError("");
    setInfo("");
    try {
      const result = await requestJson<{ success: boolean; resetCode?: string; message?: string }>("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });
      if (result.resetCode) {
        setCode(result.resetCode);
        setInfo(`Demo reset code: ${result.resetCode} (valid 15 min).`);
      } else {
        setInfo(result.message ?? "If the email exists, a reset code was generated.");
      }
      setStep("reset");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to request password reset.");
    } finally {
      setBusy(false);
    }
  };

  const confirmReset = async () => {
    if (!code.trim() || newPassword.length < 6) {
      setError("Enter the 6-digit code and a new password (min 6 characters).");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await requestJson("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          token: code.trim(),
          newPassword,
        }),
      });
      Alert.alert("Password Updated", "You can now sign in with your new password.", [
        { text: "Sign In", onPress: onDone },
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to reset password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <AuthHeader title="Forgot Password" onBack={onBack} />
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <View style={s.brandBlock}>
          <Image source={RESQ_LOGO} style={s.logo} resizeMode="contain" />
          <Text style={s.title}>{step === "request" ? "Reset your password" : "Enter reset code"}</Text>
          <Text style={s.subtitle}>
            {step === "request"
              ? "Enter your account email and we will generate a 6-digit verification code."
              : "Enter the 6-digit code and choose a new password."}
          </Text>
        </View>

        {error ? (
          <View style={s.errorBox}>
            <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
            <Text style={s.errorText}>{error}</Text>
          </View>
        ) : null}

        {info ? (
          <View style={s.infoBox}>
            <Ionicons name="checkmark-circle-outline" size={16} color={colors.primary} />
            <Text style={s.infoText}>{info}</Text>
          </View>
        ) : null}

        <Text style={s.label}>Email</Text>
        <View style={s.inputWrap}>
          <Ionicons name="mail-outline" size={18} color={colors.muted} />
          <TextInput
            value={email}
            onChangeText={setEmail}
            editable={step === "request"}
            placeholder="you@example.com"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            keyboardType="email-address"
            style={s.input}
          />
        </View>

        {step === "reset" && (
          <>
            <Text style={s.label}>6-digit reset code</Text>
            <View style={s.inputWrap}>
              <Ionicons name="key-outline" size={18} color={colors.muted} />
              <TextInput value={code} onChangeText={setCode} placeholder="123456" placeholderTextColor={colors.muted} keyboardType="number-pad" style={s.input} />
            </View>

            <Text style={s.label}>New password</Text>
            <View style={s.inputWrap}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.muted} />
              <TextInput value={newPassword} onChangeText={setNewPassword} placeholder="At least 6 characters" placeholderTextColor={colors.muted} secureTextEntry style={s.input} />
            </View>
          </>
        )}

        <Pressable
          disabled={busy}
          onPress={() => void (step === "request" ? requestReset() : confirmReset())}
          style={[s.primaryBtn, busy && { opacity: 0.7 }]}
        >
          {busy ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={s.primaryBtnText}>{step === "request" ? "Send Reset Code" : "Update Password"}</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  header: {
    height: 56,
    paddingHorizontal: 16,
    paddingTop: 4,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.white,
  },
  backBtn: {
    height: 38,
    width: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.line,
    justifyContent: "center",
    alignItems: "center",
  },
  backIcon: { fontSize: 24, color: colors.ink, marginTop: -3 },
  headerTitle: { color: colors.ink, fontSize: fontSizes.bodyLarge, fontWeight: "800", flex: 1, textAlign: "center" },
  content: { paddingHorizontal: 22, paddingTop: 24, paddingBottom: 40 },
  brandBlock: { alignItems: "center", marginBottom: 20 },
  logo: { width: 72, height: 72, marginBottom: 12, borderRadius: 16 },
  title: { color: colors.ink, fontSize: fontSizes.header, fontWeight: "800", textAlign: "center" },
  subtitle: { color: colors.muted, fontSize: fontSizes.bodySmall, textAlign: "center", marginTop: 6, lineHeight: 20, maxWidth: 300 },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#fdecec", borderRadius: 12, padding: 12, marginBottom: 12 },
  errorText: { color: colors.danger, fontSize: fontSizes.caption, flex: 1 },
  infoBox: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.pale, borderRadius: 12, padding: 12, marginBottom: 12 },
  infoText: { color: colors.primary, fontSize: fontSizes.caption, flex: 1, fontWeight: "600" },
  label: { color: colors.ink, fontSize: fontSizes.bodySmall, fontWeight: "700", marginBottom: 6, marginTop: 12 },
  inputWrap: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.white,
  },
  input: { flex: 1, color: colors.ink, fontSize: fontSizes.body, paddingVertical: 10 },
  roleRow: { flexDirection: "row", gap: 10 },
  roleChip: {
    flex: 1,
    minHeight: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.white,
  },
  roleChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  roleChipText: { color: colors.ink, fontSize: fontSizes.bodySmall, fontWeight: "600" },
  roleChipTextActive: { color: colors.white },
  forgotRow: { alignItems: "flex-end", marginTop: 10 },
  primaryBtn: {
    minHeight: 50,
    borderRadius: 25,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
  },
  primaryBtnText: { color: colors.white, fontSize: fontSizes.body, fontWeight: "700" },
  footerRow: { flexDirection: "row", justifyContent: "center", alignItems: "center", marginTop: 18 },
  footerMuted: { color: colors.muted, fontSize: fontSizes.bodySmall },
  linkText: { color: colors.primary, fontSize: fontSizes.bodySmall, fontWeight: "700" },
});
