import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ScrollViewInstance,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { requestJson } from "../../api";
import { colors } from "../../theme";
import type { Food } from "./HomeScreen";

type ChatMessage = { role: "user" | "assistant"; text: string; foods?: Food[] };

const quickPrompts = ["Món dưới 100k", "Đồ chay gần đây", "Có thể lấy ngay"];
const WELCOME_MESSAGE: ChatMessage = {
  role: "assistant",
  text: "Xin chào! Bạn muốn tìm món gì hôm nay?",
};
const MAX_STORED_MESSAGES = 40;

function cleanChatText(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/^\s*#{1,6}\s*/gm, "")
    .replace(/^\s*[-*•]+\s+/gm, "")
    .replace(/[*_`~]/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export default function FoodChatScreen({
  userId,
  onBack,
  onOpenFood,
}: {
  userId?: string;
  onBack: () => void;
  onOpenFood: (food: Food) => void;
}) {
  const storageKey = `resq.food-chat.${userId || "guest"}`;
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [loaded, setLoaded] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const scroll = useRef<ScrollViewInstance | null>(null);

  useEffect(() => {
    let active = true;
    setLoaded(false);
    void AsyncStorage.getItem(storageKey)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          const parsed = JSON.parse(raw) as unknown;
          if (Array.isArray(parsed) && parsed.length > 0) {
            const valid = parsed
              .filter(
                (item): item is ChatMessage =>
                  Boolean(item) &&
                  typeof item === "object" &&
                  ((item as ChatMessage).role === "user" || (item as ChatMessage).role === "assistant") &&
                  typeof (item as ChatMessage).text === "string",
              )
              .slice(-MAX_STORED_MESSAGES)
              .map((item) => ({
                ...item,
                text: item.role === "assistant" ? cleanChatText(item.text) : item.text,
              }));
            if (valid.length > 0) setMessages(valid);
          }
        }
      })
      .catch(() => {
        // Ignore corrupted chat cache and start fresh
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [storageKey]);

  useEffect(() => {
    if (!loaded) return;
    void AsyncStorage.setItem(
      storageKey,
      JSON.stringify(messages.slice(-MAX_STORED_MESSAGES)),
    ).catch(() => {});
  }, [loaded, messages, storageKey]);

  const clearHistory = () => {
    if (messages.length <= 1) return;
    Alert.alert(
      "Xóa lịch sử chat",
      "Bạn có muốn xóa toàn bộ cuộc trò chuyện này?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: () => {
            setMessages([WELCOME_MESSAGE]);
            void AsyncStorage.removeItem(storageKey).catch(() => {});
          },
        },
      ],
    );
  };

  const send = async (text = draft) => {
    const message = text.trim();
    if (!message || busy) return;
    const previous = messages;
    setDraft("");
    setMessages([...previous, { role: "user", text: message }]);
    setBusy(true);
    try {
      const result = await requestJson<{ answer: string; foods: Food[] }>("/api/food-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history: previous.slice(-8).map(({ role, text: itemText }) => ({ role, text: itemText })),
        }),
      });
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text: cleanChatText(result.answer || "Mình chưa tìm thấy món phù hợp."),
          foods: result.foods ?? [],
        },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text: error instanceof Error ? error.message : "Chatbot chưa thể trả lời lúc này. Bạn thử lại nhé.",
        },
      ]);
    } finally {
      setBusy(false);
      setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 80);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "android" ? 24 : 0}
    >
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.roundButton} accessibilityLabel="Quay lại">
          <Ionicons name="chevron-back" size={20} color={colors.deepGreen} />
        </Pressable>
        <Text style={styles.headerTitle}>Trợ lý ResQ</Text>
        <Pressable
          onPress={clearHistory}
          style={styles.roundButton}
          accessibilityLabel="Xóa lịch sử chat"
          disabled={messages.length <= 1}
        >
          <Ionicons
            name="trash-outline"
            size={18}
            color={messages.length <= 1 ? colors.muted : colors.primary}
          />
        </Pressable>
      </View>

      <ScrollView
        ref={scroll}
        contentContainerStyle={styles.messages}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
      >
        <Text style={styles.date}>HÔM NAY</Text>
        {messages.map((message, index) => (
          <View
            key={`${index}-${message.role}`}
            style={[styles.messageGroup, message.role === "user" && styles.userGroup]}
          >
            <View
              style={[
                styles.bubble,
                message.role === "user" ? styles.userBubble : styles.assistantBubble,
              ]}
            >
              <Text style={[styles.messageText, message.role === "user" && styles.userText]}>
                {message.role === "assistant" ? cleanChatText(message.text) : message.text}
              </Text>
            </View>
            {!!message.foods?.length &&
              message.foods.slice(0, 4).map((food) => (
                <Pressable key={food.id} onPress={() => onOpenFood(food)} style={styles.foodCard}>
                  <View style={styles.foodInfo}>
                    <Text numberOfLines={1} style={styles.foodName}>{food.name}</Text>
                    <Text numberOfLines={1} style={styles.shopName}>{food.shop_name}</Text>
                  </View>
                  <Text style={styles.foodPrice}>
                    {Number(food.current_price).toLocaleString("vi-VN")}₫
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.primary} />
                </Pressable>
              ))}
          </View>
        ))}
        {busy && (
          <View style={[styles.bubble, styles.assistantBubble, styles.loadingBubble]}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.shopName}>Đang tìm món phù hợp…</Text>
          </View>
        )}
        {loaded && messages.length === 1 && (
          <View style={styles.quickSection}>
            <Text style={styles.quickTitle}>Gợi ý nhanh</Text>
            <View style={styles.quickRow}>
              {quickPrompts.map((prompt) => (
                <Pressable key={prompt} onPress={() => void send(prompt)} style={styles.quickChip}>
                  <Text style={styles.quickText}>{prompt}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.composer}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={() => void send()}
          placeholder="Nhập tin nhắn…"
          placeholderTextColor="#77857a"
          style={styles.input}
          returnKeyType="send"
          editable={!busy}
        />
        <Pressable
          onPress={() => void send()}
          disabled={busy || !draft.trim()}
          style={[styles.sendButton, (busy || !draft.trim()) && styles.sendDisabled]}
          accessibilityLabel="Gửi tin nhắn"
        >
          <Ionicons name="send" size={18} color={colors.white} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  header: { height: 58, paddingHorizontal: 18, borderBottomWidth: 1, borderBottomColor: colors.line, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  roundButton: { width: 38, height: 38, borderRadius: 20, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  headerTitle: { color: colors.ink, fontSize: 16, fontWeight: "700" },
  messages: { paddingHorizontal: 18, paddingTop: 20, paddingBottom: 18, flexGrow: 1 },
  date: { alignSelf: "center", color: colors.muted, fontSize: 10, letterSpacing: 0.6, marginBottom: 20 },
  messageGroup: { maxWidth: "84%", alignSelf: "flex-start", gap: 8, marginBottom: 14 },
  userGroup: { alignSelf: "flex-end" },
  bubble: { paddingHorizontal: 14, paddingVertical: 12, borderRadius: 15 },
  assistantBubble: { backgroundColor: colors.pale, borderTopLeftRadius: 5 },
  userBubble: { backgroundColor: colors.primary, borderTopRightRadius: 5 },
  messageText: { color: colors.ink, fontSize: 13, lineHeight: 19 },
  userText: { color: colors.white },
  quickSection: { marginTop: 8 },
  quickTitle: { color: colors.ink, fontSize: 12, fontWeight: "700", marginBottom: 10 },
  quickRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  quickChip: { borderWidth: 1, borderColor: colors.line, borderRadius: 20, paddingHorizontal: 11, paddingVertical: 8 },
  quickText: { color: colors.primary, fontSize: 11, fontWeight: "600" },
  foodCard: { minHeight: 58, width: "100%", maxWidth: 300, borderRadius: 14, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 11, flexDirection: "row", alignItems: "center", gap: 9 },
  foodInfo: { flex: 1 },
  foodName: { color: colors.ink, fontWeight: "700", fontSize: 12 },
  shopName: { color: colors.muted, fontSize: 11, marginTop: 3 },
  foodPrice: { color: colors.deepGreen, fontSize: 12, fontWeight: "700" },
  loadingBubble: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8 },
  composer: { minHeight: 62, paddingHorizontal: 16, paddingTop: 6, paddingBottom: 8, borderTopWidth: 1, borderTopColor: "#f0f2ef", flexDirection: "row", alignItems: "center", gap: 9 },
  input: { height: 42, flex: 1, borderRadius: 22, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 14, color: colors.ink, fontSize: 13 },
  sendButton: { height: 42, width: 42, borderRadius: 22, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  sendDisabled: { opacity: 0.55 },
});
