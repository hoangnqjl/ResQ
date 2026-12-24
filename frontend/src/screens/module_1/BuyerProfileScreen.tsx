import { BottomNavBar } from "../../components/BottomNavBar";
import { BlurContentTarget } from "../../components/BlurSurface";
import { useRef, useState, type ComponentRef } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, fontSizes } from "../../theme";
import { foodPhoto, capybaraProfilePhoto } from "../../data/designPhotos";

type Props = {
  userName?: string;
  phone?: string;
  address?: string;
  mealsRescued?: number;
  reviewsCount?: number;
  trustScore?: string;
  rescuedPhotos?: string[];
  isIncognito?: boolean;
  isGuest?: boolean;
  onBack?: () => void;
  onOpenMenu?: () => void;
  onNavigateQuickAction?: (action: "allergies" | "diet" | "radius" | "route" | "privacy") => void;
  onEditProfile?: () => void;
  onReport?: () => void;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
};

export default function BuyerProfileScreen({
  userName = "User",
  phone,
  address,
  mealsRescued = 0,
  reviewsCount = 0,
  trustScore = "—",
  rescuedPhotos = [],
  isIncognito = false,
  isGuest = false,
  onBack,
  onOpenMenu,
  onNavigateQuickAction,
  onEditProfile,
  onReport,
  activeTab = "Profile",
  onTabChange,
}: Props) {
  const [activeSubTab, setActiveSubTab] = useState<"grid" | "saved">("grid");
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState({
    title: "Link copied",
    sub: "Profile link has been copied to clipboard.",
  });
  const blurTargetRef = useRef<ComponentRef<typeof View> | null>(null);
  const [showMenu, setShowMenu] = useState(false);

  const handleShare = () => {
    setToastMessage({
      title: "Link copied",
      sub: "Profile link has been copied to clipboard.",
    });
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  const handleReport = () => {
    onReport?.();
    setToastMessage({
      title: "Report submitted",
      sub: "Thank you for helping keep ResQ safe.",
    });
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  const displayName = isIncognito ? "Anonymous Buyer" : userName;
  const displayAddress = isIncognito
    ? "********************"
    : (address || "No address set");
  const displayPhone = isIncognito ? "********************" : (phone || "No phone set");

  return (
    <View style={s.root}>
      <BlurContentTarget targetRef={blurTargetRef} style={{ flex: 1 }}>
      {/* Top Header */}
      <View style={s.header}>
        {onBack ? (
          <Pressable onPress={onBack} style={s.roundButton} hitSlop={8}>
            <Text style={s.backIcon}>‹</Text>
          </Pressable>
        ) : (
          <Pressable onPress={onOpenMenu} style={s.roundButton} hitSlop={8}>
            <Ionicons name="menu-outline" size={20} color={colors.ink} />
          </Pressable>
        )}
        <Text style={s.headerTitle}>Profile</Text>
        <Pressable
          onPress={() => setShowMenu(true)}
          style={s.roundButton}
          hitSlop={8}
        >
          <Text style={s.moreIcon}>···</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {/* User Info Row */}
        <View style={s.profileTopRow}>
          {/* Avatar with capybara */}
          <View style={s.avatarWrap}>
            <Image
              source={capybaraProfilePhoto}
              style={s.avatarImage}
            />
            {!isGuest && (
              <View style={s.avatarPlusBadge}>
                <Ionicons name="add" size={14} color="#ffffff" />
              </View>
            )}
          </View>

          {/* 3 Stats */}
          <View style={s.statsContainer}>
            <View style={s.statItem}>
              <Text style={s.statValue}>{String(mealsRescued)}</Text>
              <Text style={s.statLabel}>Meals rescued</Text>
            </View>
            <View style={s.statItem}>
              <Text style={s.statValue}>{String(reviewsCount)}</Text>
              <Text style={s.statLabel}>Reviews</Text>
            </View>
            <View style={s.statItem}>
              <Text style={s.statValue}>{trustScore}</Text>
              <Text style={s.statLabel}>Trust score</Text>
            </View>
          </View>
        </View>

        {/* User Details */}
        <View style={s.nameBlock}>
          <View style={s.nameTitleRow}>
            <Text style={s.userName}>{isGuest ? (userName || "Tran Minh Anh") : displayName}</Text>
            {isGuest && (
              <View style={s.trustedBadge}>
                <Ionicons name="shield-checkmark" size={12} color="#176b49" />
                <Text style={s.trustedText}>Trusted</Text>
              </View>
            )}
          </View>
          {isGuest ? (
            <Text style={s.userDetail}>Đà Nẵng</Text>
          ) : (
            <>
              <Text style={s.userDetail}>{displayAddress}</Text>
              <Text style={s.userDetail}>{displayPhone}</Text>
            </>
          )}
        </View>

        {/* Buttons Row: Guest Mode vs Owner Mode */}
        {isGuest ? (
          <View style={s.actionsRow}>
            <Pressable onPress={handleShare} style={s.guestShareButton}>
              <Text style={s.guestButtonText}>Share profile</Text>
            </Pressable>

            <Pressable onPress={handleReport} style={s.guestReportButton}>
              <Ionicons name="flag-outline" size={15} color={colors.primary} />
              <Text style={s.guestButtonText}>Report</Text>
            </Pressable>
          </View>
        ) : (
          <View style={s.actionsRow}>
            <Pressable onPress={onEditProfile} style={s.editButton}>
              <Text style={s.editButtonText}>Edit profile</Text>
            </Pressable>

            <Pressable onPress={handleShare} style={s.shareButton}>
              <Text style={s.shareButtonText}>Share profile</Text>
            </Pressable>

            <Pressable style={s.iconUserButton}>
              <Ionicons name="person-outline" size={18} color={colors.ink} />
            </Pressable>
          </View>
        )}

        {/* 5 Circular Quick Navigation Shortcuts (Hidden in Guest Mode) */}
        {!isGuest && (
          <View style={s.quickNavRow}>
          <Pressable
            onPress={() => onNavigateQuickAction?.("allergies")}
            style={s.quickNavItem}
          >
            <View style={s.quickCircle}>
              <Ionicons name="warning-outline" size={20} color={colors.primary} />
            </View>
            <Text style={s.quickLabel}>Allergies</Text>
          </Pressable>

          <Pressable
            onPress={() => onNavigateQuickAction?.("diet")}
            style={s.quickNavItem}
          >
            <View style={s.quickCircle}>
              <Ionicons name="restaurant-outline" size={20} color={colors.primary} />
            </View>
            <Text style={s.quickLabel}>Diet</Text>
          </Pressable>

          <Pressable
            onPress={() => onNavigateQuickAction?.("radius")}
            style={s.quickNavItem}
          >
            <View style={s.quickCircle}>
              <Ionicons name="locate-outline" size={20} color={colors.primary} />
            </View>
            <Text style={s.quickLabel}>Radius</Text>
          </Pressable>

          <Pressable
            onPress={() => onNavigateQuickAction?.("route")}
            style={s.quickNavItem}
          >
            <View style={s.quickCircle}>
              <Ionicons name="git-branch-outline" size={20} color={colors.primary} />
            </View>
            <Text style={s.quickLabel}>Route</Text>
          </Pressable>

          <Pressable
            onPress={() => onNavigateQuickAction?.("privacy")}
            style={s.quickNavItem}
          >
            <View style={s.quickCircle}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.primary} />
            </View>
            <Text style={s.quickLabel}>Privacy</Text>
          </Pressable>
        </View>
        )}

        {/* Sub Tabs: Grid ⊞ vs Star ☆ */}
        <View style={s.subTabsWrap}>
          <Pressable
            onPress={() => setActiveSubTab("grid")}
            style={[s.subTab, activeSubTab === "grid" && s.subTabActive]}
          >
            <Ionicons
              name="grid-outline"
              size={20}
              color={activeSubTab === "grid" ? colors.primary : colors.muted}
            />
          </Pressable>
          <Pressable
            onPress={() => setActiveSubTab("saved")}
            style={[s.subTab, activeSubTab === "saved" && s.subTabActive]}
          >
            <Ionicons
              name="star-outline"
              size={22}
              color={activeSubTab === "saved" ? colors.primary : colors.muted}
            />
          </Pressable>
        </View>

        {/* 3-Column Photo Grid (Visible in Normal Mode) */}
        {!isIncognito ? (
          rescuedPhotos.length > 0 ? (
            <View style={s.gridContainer}>
              {rescuedPhotos.map((uri, idx) => (
                <View key={idx} style={s.gridItem}>
                  <Image source={{ uri }} style={s.gridPhoto} resizeMode="cover" />
                </View>
              ))}
            </View>
          ) : (
            <View style={{ alignItems: "center", paddingVertical: 36, gap: 6 }}>
              <Ionicons name="leaf-outline" size={28} color={colors.muted} />
              <Text style={{ color: colors.ink, fontWeight: "700", fontSize: fontSizes.body }}>No rescued meals yet</Text>
              <Text style={{ color: colors.muted, fontSize: fontSizes.caption }}>Your rescued meals will appear here.</Text>
            </View>
          )
        ) : (
          <View style={s.emptyIncognitoFeed} />
        )}
      </ScrollView>

      {/* Toast Notification */}
      {showToast && (
        <View style={s.toast}>
          <View style={s.toastIconCircle}>
            <Ionicons name="checkmark" size={16} color="#ffffff" />
          </View>
          <View style={s.toastTextCol}>
            <Text style={s.toastTitle}>{toastMessage.title}</Text>
            <Text style={s.toastSub}>{toastMessage.sub}</Text>
          </View>
        </View>
      )}

      </BlurContentTarget>

      {/* Bottom Tab Bar */}
      {onTabChange && (
        <BottomNavBar activeTab={activeTab} onTabChange={onTabChange} floating blurTarget={blurTargetRef} />
      )}
      {/* 3-Dot Dropdown Menu Modal */}
      {showMenu && (
        <Modal
          visible={showMenu}
          transparent
          animationType="fade"
          onRequestClose={() => setShowMenu(false)}
        >
          <Pressable
            style={s.menuOverlay}
            onPress={() => setShowMenu(false)}
          >
            <View style={s.menuDropdown}>
              {isGuest ? (
                <>
                  <Pressable
                    style={s.menuItem}
                    onPress={() => {
                      setShowMenu(false);
                      handleShare();
                    }}
                  >
                    <Ionicons name="share-outline" size={17} color={colors.ink} />
                    <Text style={s.menuItemText}>Share profile</Text>
                  </Pressable>

                  <Pressable
                    style={s.menuItem}
                    onPress={() => {
                      setShowMenu(false);
                      handleReport();
                    }}
                  >
                    <Ionicons name="flag-outline" size={17} color={colors.ink} />
                    <Text style={s.menuItemText}>Report user</Text>
                  </Pressable>
                </>
              ) : !isIncognito ? (
                <>
                  <Pressable
                    style={s.menuItem}
                    onPress={() => {
                      setShowMenu(false);
                      onEditProfile?.();
                    }}
                  >
                    <Ionicons name="pencil-outline" size={17} color={colors.ink} />
                    <Text style={s.menuItemText}>Edit profile</Text>
                  </Pressable>

                  <Pressable
                    style={s.menuItem}
                    onPress={() => {
                      setShowMenu(false);
                      handleShare();
                    }}
                  >
                    <Ionicons name="share-outline" size={17} color={colors.ink} />
                    <Text style={s.menuItemText}>Share profile</Text>
                  </Pressable>

                  <Pressable
                    style={s.menuItem}
                    onPress={() => {
                      setShowMenu(false);
                      onNavigateQuickAction?.("privacy");
                    }}
                  >
                    <Ionicons name="lock-closed-outline" size={17} color={colors.ink} />
                    <Text style={[s.menuItemText, { flex: 1 }]}>Privacy</Text>
                    <Ionicons name="chevron-forward" size={16} color="#9aa79e" />
                  </Pressable>
                </>
              ) : (
                <Pressable
                  style={s.menuItem}
                  onPress={() => {
                    setShowMenu(false);
                    onNavigateQuickAction?.("privacy");
                  }}
                >
                  <Ionicons name="lock-closed-outline" size={17} color={colors.ink} />
                  <Text style={[s.menuItemText, { flex: 1 }]}>Privacy</Text>
                  <Ionicons name="chevron-forward" size={16} color="#9aa79e" />
                </Pressable>
              )}
            </View>
          </Pressable>
        </Modal>
      )}
    </View>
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
  moreIcon: {
    fontSize: fontSizes.title,
    color: colors.ink,
    fontWeight: "700",
    marginTop: -4,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 24,
  },
  profileTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  avatarWrap: {
    position: "relative",
  },
  avatarImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#eaf3ea",
  },
  avatarPlusBadge: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.deepGreen,
    borderWidth: 2,
    borderColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
  },
  statsContainer: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-around",
    marginLeft: 16,
  },
  statItem: {
    alignItems: "center",
    gap: 3,
  },
  statValue: {
    fontSize: fontSizes.title,
    fontWeight: "600",
    color: colors.ink,
  },
  statLabel: {
    fontSize: fontSizes.badge,
    color: colors.muted,
  },
  nameBlock: {
    marginTop: 14,
    gap: 3,
  },
  nameTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  trustedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e8f0eb",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 4,
  },
  trustedText: {
    fontSize: fontSizes.caption,
    fontWeight: "600",
    color: colors.primary,
  },
  guestShareButton: {
    flex: 1,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#eaf3ea",
    alignItems: "center",
    justifyContent: "center",
  },
  guestReportButton: {
    flex: 1,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#eaf3ea",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  guestButtonText: {
    fontSize: fontSizes.bodySmall,
    fontWeight: "700",
    color: colors.primary,
  },
  userName: {
    fontSize: fontSizes.bodyLarge,
    fontWeight: "600",
    color: colors.ink,
  },
  userDetail: {
    fontSize: fontSizes.caption,
    color: colors.muted,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 16,
  },
  editButton: {
    flex: 1,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
  },
  editButtonText: {
    fontSize: fontSizes.bodySmall,
    fontWeight: "700",
    color: colors.ink,
  },
  shareButton: {
    flex: 1,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#eaf3ea",
    alignItems: "center",
    justifyContent: "center",
  },
  shareButtonText: {
    fontSize: fontSizes.bodySmall,
    fontWeight: "700",
    color: colors.primary,
  },
  iconUserButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
  },
  quickNavRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 22,
    paddingHorizontal: 6,
  },
  quickNavItem: {
    alignItems: "center",
    gap: 6,
  },
  quickCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#e1e9e2",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
  },
  quickLabel: {
    fontSize: fontSizes.caption,
    color: colors.ink,
    fontWeight: "500",
  },
  subTabsWrap: {
    flexDirection: "row",
    marginTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#edf2ee",
  },
  subTab: {
    flex: 1,
    alignItems: "center",
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  subTabActive: {
    borderBottomColor: colors.primary,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 4,
    marginHorizontal: -2,
  },
  gridItem: {
    width: "33.333%",
    aspectRatio: 1,
    padding: 2,
  },
  gridPhoto: {
    width: "100%",
    height: "100%",
    borderRadius: 4,
  },
  emptyIncognitoFeed: {
    minHeight: 180,
  },
  toast: {
    position: "absolute",
    bottom: 74,
    left: 16,
    right: 16,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e1e9e2",
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
  },
  toastIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  toastTextCol: {
    flex: 1,
    gap: 2,
  },
  toastTitle: {
    fontSize: fontSizes.bodySmall,
    fontWeight: "600",
    color: colors.ink,
  },
  toastSub: {
    fontSize: fontSizes.badge,
    color: colors.muted,
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: "transparent",
  },
  menuDropdown: {
    position: "absolute",
    top: 56,
    right: 16,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: "#e1e9e2",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
    minWidth: 170,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    gap: 10,
  },
  menuItemText: {
    fontSize: fontSizes.bodyMedium,
    fontWeight: "600",
    color: colors.ink,
  },
});
