import { useState } from "react";
import {
  ActivityIndicator,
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
import * as DocumentPicker from "expo-document-picker";
import { Ionicons } from "@expo/vector-icons";
import { API_URL } from "../../api";
import { colors, fontSizes } from "../../theme";

type SelectedImage = {
  uri: string;
  name: string;
  size: string;
  mimeType: string;
  webFile?: File;
};

type Props = {
  initialCertNo?: string;
  initialExpiryDate?: string;
  onBack: () => void;
  onSubmit: (data: {
    url: string;
    fileName: string;
    fileSize: string;
    certNo: string;
    expiryDate: string;
  }) => Promise<void> | void;
};

function formatFileSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return "Image";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDateInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function isValidExpiryDate(value: string): boolean {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim());
  if (!match) return false;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 2000 || year > 2100) {
    return false;
  }
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export default function CertificateScreen({
  initialCertNo = "",
  initialExpiryDate = "",
  onBack,
  onSubmit,
}: Props) {
  const [file, setFile] = useState<SelectedImage | null>(null);
  const [certNo, setCertNo] = useState(initialCertNo);
  const [expiryDate, setExpiryDate] = useState(initialExpiryDate);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handlePickFile = async () => {
    setErrorMessage("");
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/jpeg", "image/png", "image/webp"],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      const mimeType = asset.mimeType || "image/jpeg";
      if (!["image/jpeg", "image/png", "image/webp"].includes(mimeType)) {
        setErrorMessage("Please select a JPG, PNG, or WebP image.");
        return;
      }
      setFile({
        uri: asset.uri,
        name: asset.name || "certificate.jpg",
        size: formatFileSize(asset.size),
        mimeType,
        webFile: (asset as { file?: File }).file,
      });
      setSubmittedSuccess(false);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not open image picker."
      );
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setErrorMessage("");
    setSubmittedSuccess(false);
  };

  const uploadCertificateImage = async (selected: SelectedImage): Promise<string> => {
    const fileRes = await fetch(selected.uri);
    const blob = await fileRes.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("Could not read selected image."));
      };
      reader.onerror = () => reject(new Error("Could not read selected image."));
      reader.readAsDataURL(blob);
    });

    const response = await fetch(`${API_URL}/api/uploads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dataUrl,
        fileName: selected.name,
        mimeType: selected.mimeType,
      }),
    });
    const data = (await response.json().catch(() => ({}))) as {
      url?: string;
      error?: string;
    };
    if (!response.ok || !data.url) {
      throw new Error(data.error || "Unable to upload certificate image.");
    }
    return data.url;
  };

  const handleSubmit = async () => {
    if (submitting) return;
    if (!file) {
      setErrorMessage("Please choose a certificate image first.");
      return;
    }
    if (expiryDate.trim() && !isValidExpiryDate(expiryDate)) {
      setErrorMessage("Expiry date must be in DD/MM/YYYY format.");
      return;
    }
    setErrorMessage("");
    setSubmitting(true);
    try {
      const url = await uploadCertificateImage(file);
      await onSubmit({
        url,
        fileName: file.name,
        fileSize: file.size,
        certNo: certNo.trim(),
        expiryDate: expiryDate.trim(),
      });
      setSubmittedSuccess(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to submit certificate."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={s.header}>
        <Pressable onPress={onBack} style={s.roundButton} hitSlop={8}>
          <Text style={s.backIcon}>‹</Text>
        </Pressable>
        <Text style={s.headerTitle}>Certificate</Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable onPress={() => void handlePickFile()} style={s.uploadBox}>
          {file ? (
            <Image
              source={{ uri: file.uri }}
              style={s.previewImage}
              resizeMode="cover"
            />
          ) : (
            <>
              <View style={s.uploadIconWrap}>
                <Ionicons name="image-outline" size={26} color={colors.ink} />
              </View>
              <Text style={s.uploadTitle}>Upload certificate image</Text>
              <Text style={s.uploadSubtitle}>JPG, PNG, or WebP, max 6 MB</Text>
            </>
          )}
        </Pressable>

        {file && (
          <View style={s.fileCard}>
            <Text numberOfLines={1} style={s.fileName}>
              {file.name}
            </Text>
            <View style={s.fileMetaCol}>
              <Text style={s.fileSize}>{file.size}</Text>
              <Pressable onPress={handleRemoveFile} hitSlop={8}>
                <Ionicons name="trash-outline" size={17} color="#6b7280" />
              </Pressable>
            </View>
          </View>
        )}

        <View style={s.fieldGroup}>
          <Text style={s.fieldLabel}>Certificate no.</Text>
          <TextInput
            style={s.input}
            value={certNo}
            onChangeText={(t) => {
              setCertNo(t);
              setSubmittedSuccess(false);
            }}
            placeholder="e.g. ATVSTP-2026-0457"
            placeholderTextColor="#9aa79e"
          />
        </View>

        <View style={s.fieldGroup}>
          <Text style={s.fieldLabel}>Expiry date</Text>
          <TextInput
            style={s.input}
            value={expiryDate}
            onChangeText={(t) => {
              setExpiryDate(formatDateInput(t));
              setSubmittedSuccess(false);
              setErrorMessage("");
            }}
            placeholder="DD/MM/YYYY (e.g. 31/12/2027)"
            placeholderTextColor="#9aa79e"
            keyboardType="number-pad"
            maxLength={10}
          />
        </View>

        {!!errorMessage && (
          <Text style={s.errorText}>{errorMessage}</Text>
        )}

        <View style={s.spacer} />

        {submittedSuccess && (
          <View style={s.successCard}>
            <View style={s.successCheckCircle}>
              <Ionicons name="checkmark" size={18} color="#ffffff" />
            </View>
            <View style={s.successTextCol}>
              <Text style={s.successTitle}>Certificate submitted</Text>
              <Text style={s.successSubtitle}>
                Your food safety certificate image has been uploaded.
              </Text>
            </View>
          </View>
        )}

        <Pressable
          onPress={() => void handleSubmit()}
          disabled={submitting}
          style={[s.submitButton, submitting && s.submitButtonDisabled]}
        >
          {submitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={s.submitButtonText}>Submit</Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  header: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  roundButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
  },
  headerSpacer: {
    width: 38,
    height: 38,
  },
  backIcon: {
    fontSize: fontSizes.header,
    color: colors.ink,
    marginTop: -2,
  },
  headerTitle: {
    fontSize: fontSizes.subtitle,
    fontWeight: "600",
    color: colors.ink,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
  },
  uploadBox: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#c4d8cc",
    borderRadius: 16,
    backgroundColor: "#ffffff",
    minHeight: 150,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  previewImage: {
    width: "100%",
    height: 200,
  },
  uploadIconWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  uploadTitle: {
    fontSize: fontSizes.bodyMedium,
    fontWeight: "700",
    color: colors.ink,
    marginTop: 6,
  },
  uploadSubtitle: {
    fontSize: fontSizes.caption,
    color: colors.muted,
    marginTop: 4,
  },
  fileCard: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e1e9e2",
    backgroundColor: "#ffffff",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 14,
  },
  fileName: {
    flex: 1,
    fontSize: fontSizes.bodySmall,
    fontWeight: "600",
    color: colors.ink,
  },
  fileMetaCol: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  fileSize: {
    fontSize: fontSizes.caption,
    color: colors.muted,
  },
  fieldGroup: {
    marginTop: 18,
    gap: 6,
  },
  fieldLabel: {
    fontSize: fontSizes.bodySmall,
    fontWeight: "500",
    color: "#64756a",
    marginLeft: 2,
  },
  input: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e1e9e2",
    backgroundColor: "#ffffff",
    paddingHorizontal: 16,
    fontSize: fontSizes.bodyMedium,
    color: colors.ink,
  },
  errorText: {
    marginTop: 12,
    fontSize: fontSizes.caption,
    color: "#b42318",
  },
  spacer: {
    height: 28,
  },
  successCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e1e9e2",
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  successCheckCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.deepGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  successTextCol: {
    flex: 1,
    gap: 2,
  },
  successTitle: {
    fontSize: fontSizes.bodyMedium,
    fontWeight: "600",
    color: colors.ink,
  },
  successSubtitle: {
    fontSize: fontSizes.caption,
    color: "#64756a",
  },
  submitButton: {
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    fontSize: fontSizes.bodyLarge,
    fontWeight: "600",
    color: "#ffffff",
  },
});
