import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { router, Stack } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Alert,
  LayoutAnimation,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View
} from "react-native";

// ✅ IMPORT FIREBASE
import { collection, deleteDoc, doc, getDocs, query, updateDoc, where } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ✅ TYPE ID BISA NUMBER (DARI KAMU) ATAU STRING (DARI FIREBASE)
type Notif = {
  id: number | string;
  title: string;
  tag: string;
  message: string;
  icon: any;
  color: string;
  read: boolean;
  group: string;
  isFirebase?: boolean;
  rawDate?: number;
}

export default function Notifikasi() {
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [expanded, setExpanded] = useState<number | string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<Notif | null>(null);

  useFocusEffect(
    useCallback(() => {
      const loadNotifs = async () => {
        try {
          const deletedStr = await AsyncStorage.getItem("deleted_notifs");
          const deletedIds = deletedStr ? JSON.parse(deletedStr) : [];
          const statusStr = await AsyncStorage.getItem("status_pengajuan_baru");
          const status = statusStr ? parseInt(statusStr) : 0;

          let allNotifs: Notif[] = [];

          // 1. DATA ASLI DARI KAMU (100% SAMA, TIDAK DIHAPUS)
          if (status >= 4) {
            allNotifs.push({ id: 104, title: "Dana Telah Disalurkan", tag: "Transaksi", message: "Dana Rp8.500.000 telah berhasil disalurkan ke rekening RS Mitra Husada.", icon: "cash", color: "#2263BE", read: false, group: "Terbaru" });
          }
          if (status >= 3) {
            allNotifs.push({ id: 103, title: "Pengajuan Disetujui", tag: "Pengajuan", message: "Selamat! Pengajuan pinjaman Anda sebesar Rp8.500.000 telah disetujui oleh tim CARESIO.", icon: "checkmark-circle", color: "#16A34A", read: false, group: "Terbaru" });
          }
          if (status >= 1) {
            allNotifs.push({ id: 101, title: "Pengajuan Sedang Diproses", tag: "Pengajuan", message: "Pengajuan pinjaman Anda sedang dalam tahap verifikasi data oleh tim kami. Mohon tunggu informasi selanjutnya.", icon: "time", color: "#D97706", read: true, group: "Terbaru" });
          }

          allNotifs.push({ id: 1, title: "Jatuh Tempo 3 Hari Lagi", tag: "Tagihan", message: "Cicilan Anda sebesar Rp533.333 untuk RS Mitra Husada akan jatuh tempo pada 01 Mei 2026. Segera lakukan pembayaran.", icon: "alert-circle", color: "#DC2626", read: false, group: "Bulan Ini" });

          const history = [
            { id: 2, title: "Pembayaran Berhasil", tag: "Transaksi", message: "Terima kasih, pembayaran cicilan Rp233.333 pada 14 Apr 2026 telah diterima.", icon: "checkmark-done", color: "#16A34A", read: true, group: "April 2026" },
            { id: 20, title: "Top-Up Berhasil", tag: "Top-Up", message: "Isi saldo sebesar Rp500.000 dari transfer Bank Mandiri telah berhasil masuk ke E-Wallet Anda.", icon: "wallet", color: "#16A34A", read: true, group: "April 2026" },
            { id: 3, title: "Jatuh Tempo 3 Hari Lagi", tag: "Tagihan", message: "Cicilan Rp233.333 untuk RSUD Kota Tasikmalaya akan jatuh tempo pada 15 Apr 2026.", icon: "alert-circle", color: "#DC2626", read: true, group: "April 2026" },

            { id: 4, title: "Pembayaran Berhasil", tag: "Transaksi", message: "Terima kasih, pembayaran cicilan Rp533.333 pada 29 Mar 2026 telah diterima.", icon: "checkmark-done", color: "#16A34A", read: true, group: "Maret 2026" },
            { id: 6, title: "Pembayaran Berhasil", tag: "Transaksi", message: "Terima kasih, pembayaran cicilan Rp233.333 pada 13 Mar 2026 telah diterima.", icon: "checkmark-done", color: "#16A34A", read: true, group: "Maret 2026" },
            { id: 21, title: "Top-Up Berhasil", tag: "Top-Up", message: "Isi saldo sebesar Rp1.000.000 dari transfer Bank BCA telah berhasil masuk ke E-Wallet Anda.", icon: "wallet", color: "#16A34A", read: true, group: "Maret 2026" },
            { id: 5, title: "Jatuh Tempo 3 Hari Lagi", tag: "Tagihan", message: "Cicilan Rp533.333 untuk RS Mitra Husada akan jatuh tempo pada 01 Apr 2026.", icon: "alert-circle", color: "#DC2626", read: true, group: "Maret 2026" },
            { id: 7, title: "Jatuh Tempo 3 Hari Lagi", tag: "Tagihan", message: "Cicilan Rp233.333 untuk RSUD Kota Tasikmalaya akan jatuh tempo pada 15 Mar 2026.", icon: "alert-circle", color: "#DC2626", read: true, group: "Maret 2026" },

            { id: 8, title: "Pembayaran Berhasil", tag: "Transaksi", message: "Terima kasih, pembayaran cicilan Rp533.333 pada 27 Feb 2026 telah diterima.", icon: "checkmark-done", color: "#16A34A", read: true, group: "Februari 2026" },
            { id: 10, title: "Pembayaran Berhasil", tag: "Transaksi", message: "Terima kasih, pembayaran cicilan Rp233.333 pada 14 Feb 2026 telah diterima.", icon: "checkmark-done", color: "#16A34A", read: true, group: "Februari 2026" },
            { id: 22, title: "Top-Up Berhasil", tag: "Top-Up", message: "Isi saldo sebesar Rp1.000.000 dari transfer Bank BNI telah berhasil masuk ke E-Wallet Anda.", icon: "wallet", color: "#16A34A", read: true, group: "Februari 2026" },
            { id: 9, title: "Jatuh Tempo 3 Hari Lagi", tag: "Tagihan", message: "Cicilan Rp533.333 untuk RS Mitra Husada akan jatuh tempo pada 01 Mar 2026.", icon: "alert-circle", color: "#DC2626", read: true, group: "Februari 2026" },
            { id: 11, title: "Jatuh Tempo 3 Hari Lagi", tag: "Tagihan", message: "Cicilan Rp233.333 untuk RSUD Kota Tasikmalaya akan jatuh tempo pada 15 Feb 2026.", icon: "alert-circle", color: "#DC2626", read: true, group: "Februari 2026" },

            { id: 12, title: "Pembayaran Berhasil", tag: "Transaksi", message: "Terima kasih, pembayaran cicilan Rp533.333 pada 30 Jan 2026 telah diterima.", icon: "checkmark-done", color: "#16A34A", read: true, group: "Januari 2026" },
            { id: 14, title: "Pembayaran Berhasil", tag: "Transaksi", message: "Terima kasih, pembayaran cicilan Rp233.333 pada 12 Jan 2026 telah diterima.", icon: "checkmark-done", color: "#16A34A", read: true, group: "Januari 2026" },
            { id: 23, title: "Top-Up Berhasil", tag: "Top-Up", message: "Isi saldo sebesar Rp1.000.000 dari transfer Bank BRI telah berhasil masuk ke E-Wallet Anda.", icon: "wallet", color: "#16A34A", read: true, group: "Januari 2026" },
            { id: 13, title: "Jatuh Tempo 3 Hari Lagi", tag: "Tagihan", message: "Cicilan Rp533.333 untuk RS Mitra Husada akan jatuh tempo pada 01 Feb 2026.", icon: "alert-circle", color: "#DC2626", read: true, group: "Januari 2026" },
            { id: 15, title: "Jatuh Tempo 3 Hari Lagi", tag: "Tagihan", message: "Cicilan Rp233.333 untuk RSUD Kota Tasikmalaya akan jatuh tempo pada 15 Jan 2026.", icon: "alert-circle", color: "#DC2626", read: true, group: "Januari 2026" },

            { id: 32, title: "Dana Telah Disalurkan", tag: "Transaksi", message: "Dana sebesar Rp1.850.000 telah berhasil disalurkan ke rekening RSUD Kota Tasikmalaya.", icon: "cash", color: "#2263BE", read: true, group: "Agustus 2025" },
          ];

          allNotifs = [...allNotifs, ...history];

          // 2. AMBIL DATA DARI FIREBASE DAN GABUNGKAN
          if (auth.currentUser) {
            try {
              const q = query(collection(db, "notifications"), where("userId", "==", auth.currentUser.uid));
              const snapshot = await getDocs(q);
              
              const firebaseNotifs: Notif[] = [];
              snapshot.forEach((docSnap) => {
                const data = docSnap.data();
                
                let icon = "notifications";
                let color = "#2263BE";
                let tag = "Info";

                // ✅ FIX: TAMBAH PENANGKAP NOTIF PENCAIRAN ("loan_disbursed") DARI HALAMAN CPINJAM
                if(data.type === "loan_pending") { icon = "time"; color = "#D97706"; tag = "Pengajuan"; }
                if(data.type === "loan_approved") { icon = "checkmark-circle"; color = "#16A34A"; tag = "Disetujui"; }
                if(data.type === "loan_rejected") { icon = "close-circle"; color = "#DC2626"; tag = "Ditolak"; }
                if(data.type === "loan_disbursed") { icon = "cash"; color = "#2263BE"; tag = "Pencairan"; }

                firebaseNotifs.push({
                  id: docSnap.id,
                  title: data.title,
                  tag: tag,
                  message: data.message,
                  icon: icon,
                  color: color,
                  read: data.isRead || false,
                  group: "Terbaru",
                  isFirebase: true,
                  rawDate: data.createdAt ? data.createdAt.toMillis() : Date.now()
                });
              });

              firebaseNotifs.sort((a, b) => (b.rawDate || 0) - (a.rawDate || 0));
              allNotifs = [...firebaseNotifs, ...allNotifs];
            } catch (err) {
              console.log("Error Firebase Notif:", err);
            }
          }

          // 3. FILTER YANG SUDAH DIHAPUS
          const finalNotifs = allNotifs.filter(n => !deletedIds.includes(n.id));
          setNotifs(finalNotifs);

        } catch (error) {
          console.log(error);
        }
      };
      loadNotifs();
    }, [])
  );

  const groups = Array.from(new Set(notifs.map(n => n.group)));

  const markRead = async (id: number | string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setNotifs(n => n.map(item => item.id === id ? { ...item, read: true } : item));
    setExpanded(expanded === id ? null : id);

    const clickedItem = notifs.find(n => n.id === id);
    if (clickedItem && clickedItem.isFirebase && !clickedItem.read) {
      try {
        await updateDoc(doc(db, "notifications", id.toString()), { isRead: true });
      } catch (error) {
        console.log("Update read error:", error);
      }
    }
  };

  const deleteNotif = (id: number | string) => {
    Alert.alert(
      "Hapus Notifikasi",
      "Apakah Anda yakin ingin menghapus notifikasi ini?",
      [
        { text: "Batal", style: "cancel" },
        { 
          text: "Hapus", 
          style: "destructive",
          onPress: async () => {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            
            const itemToDelete = notifs.find(n => n.id === id);
            setNotifs(n => n.filter(item => item.id !== id));
            
            if (itemToDelete?.isFirebase) {
              try {
                await deleteDoc(doc(db, "notifications", id.toString()));
              } catch (error) {
                console.log("Delete error:", error);
              }
            } else {
              const deletedStr = await AsyncStorage.getItem("deleted_notifs");
              const deletedIds = deletedStr ? JSON.parse(deletedStr) : [];
              deletedIds.push(id);
              await AsyncStorage.setItem("deleted_notifs", JSON.stringify(deletedIds));
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifikasi</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {groups.map(group => {
          const items = notifs.filter(n => n.group === group);
          if (items.length === 0) return null;

          return (
            <View key={group}>
              <View style={styles.groupRow}>
                <Text style={styles.groupTitle}>{group}</Text>
                <View style={styles.line} />
                <Text style={styles.groupCount}>{items.length} item</Text>
              </View>

              {items.map(item => (
                <TouchableOpacity key={item.id} style={styles.card} activeOpacity={0.8} onPress={() => markRead(item.id)}>
                  <View style={[styles.iconBox, { backgroundColor: item.color + "20" }]}>
                    <Ionicons name={item.icon} size={20} color={item.color} />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{item.title}</Text>
                    <View style={[styles.tag, { backgroundColor: item.color + "20" }]}>
                      <Text style={[styles.tagText, { color: item.color }]}>{item.tag}</Text>
                    </View>
                    <Text style={styles.message} numberOfLines={2}>{item.message}</Text>

                    {expanded === item.id && (
                      <View style={styles.buttonRow}>
                        <TouchableOpacity 
                          style={styles.detailBtn} 
                          onPress={() => setSelectedDetail(item)}
                        >
                          <Text style={styles.detailText}>Lihat Detail</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteNotif(item.id)}>
                          <Text style={styles.deleteText}>Hapus</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                  {!item.read && <View style={styles.blueDot} />}
                </TouchableOpacity>
              ))}
            </View>
          );
        })}
      </ScrollView>

      {/* ================= MODAL DETAIL NOTIFIKASI ================= */}
      <Modal visible={!!selectedDetail} animationType="fade" transparent={true} onRequestClose={() => setSelectedDetail(null)} statusBarTranslucent={true}>
        <View style={styles.modalOverlay}>
          {selectedDetail && (
            <View style={styles.modalCardCenter}>
              
              <TouchableOpacity style={styles.closeIconTop} onPress={() => setSelectedDetail(null)}>
                <Ionicons name="close" size={24} color="#9CA3AF" />
              </TouchableOpacity>

              <View style={[styles.modalIconCircle, { backgroundColor: selectedDetail.color + "15" }]}>
                <Ionicons name={selectedDetail.icon} size={40} color={selectedDetail.color} />
              </View>
              
              <View style={[styles.modalTagBadge, { backgroundColor: selectedDetail.color + "20" }]}>
                <Text style={[styles.modalTagText, { color: selectedDetail.color }]}>{selectedDetail.tag.toUpperCase()}</Text>
              </View>

              <Text style={styles.modalTitle}>{selectedDetail.title}</Text>
              <Text style={styles.modalDateText}>{selectedDetail.group}</Text>
              
              <View style={styles.modalDivider} />
              
              <Text style={styles.modalMessage}>{selectedDetail.message}</Text>

              {selectedDetail.tag === "Tagihan" ? (
                <TouchableOpacity 
                  style={[styles.modalActionButton, {backgroundColor: selectedDetail.color}]}
                  onPress={() => {
                    setSelectedDetail(null); 
                    router.push("/Cpinjam/bayar-tagihan" as any); 
                  }}
                >
                  <Text style={styles.modalActionButtonText}>Bayar Tagihan</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity 
                  style={styles.modalBackBtnCenter}
                  onPress={() => setSelectedDetail(null)}
                >
                  <Text style={styles.modalBackBtnTextCenter}>Tutup Detail</Text>
                </TouchableOpacity>
              )}

            </View>
          )}
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F4F6" },
  header: { backgroundColor: "#2E64B3", paddingTop: 50, paddingBottom: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, borderBottomLeftRadius: 15, borderBottomRightRadius: 15 },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  groupRow: { flexDirection: "row", alignItems: "center", marginTop: 20, marginHorizontal: 20 },
  groupTitle: { fontWeight: "bold", color: "#666" },
  line: { flex: 1, height: 1, backgroundColor: "#DDD", marginHorizontal: 10 },
  groupCount: { color: "#888", fontSize: 12 },
  card: { backgroundColor: "#fff", marginHorizontal: 20, marginTop: 10, padding: 15, borderRadius: 15, flexDirection: "row", alignItems: "flex-start", elevation: 1 },
  iconBox: { width: 40, height: 40, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 10 },
  title: { fontWeight: "bold", fontSize: 15, color: "#111827" },
  tag: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, marginTop: 6, marginBottom: 4 },
  tagText: { fontSize: 11, fontWeight: "700" },
  message: { marginTop: 4, color: "#4B5563", fontSize: 13, lineHeight: 18 },
  buttonRow: { flexDirection: "row", marginTop: 12, gap: 8 },
  detailBtn: { backgroundColor: "#E2E8F0", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  detailText: { color: "#334155", fontWeight: "700", fontSize: 12 },
  deleteBtn: { borderWidth: 1, borderColor: "#CBD5E1", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  deleteText: { color: "#475569", fontWeight: "700", fontSize: 12 },
  blueDot: { width: 8, height: 8, borderRadius: 5, backgroundColor: "#2263BE", marginLeft: 10, marginTop: 5 },

  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", paddingHorizontal: 20 },
  modalCardCenter: { backgroundColor: "#fff", borderRadius: 24, padding: 24, alignItems: "center", shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 15, elevation: 10, width: "100%", position: "relative" },
  closeIconTop: { position: "absolute", top: 16, right: 16, zIndex: 10, padding: 4 },
  modalIconCircle: { width: 70, height: 70, borderRadius: 35, justifyContent: "center", alignItems: "center", marginBottom: 12, marginTop: 10 },
  modalTagBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10, marginBottom: 12 },
  modalTagText: { fontSize: 11, fontWeight: "800" },
  modalTitle: { fontSize: 20, fontWeight: "800", color: "#111827", textAlign: "center", marginBottom: 4 },
  modalDateText: { fontSize: 13, color: "#6B7280", marginBottom: 16 },
  modalDivider: { width: "100%", height: 1, backgroundColor: "#E5E7EB", marginBottom: 16 },
  modalMessage: { fontSize: 15, color: "#4B5563", lineHeight: 24, textAlign: "center", marginBottom: 24 },
  modalActionButton: { width: "100%", paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  modalActionButtonText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  modalBackBtnCenter: { width: "100%", paddingVertical: 14, borderRadius: 12, alignItems: "center", backgroundColor: "#F3F4F6" },
  modalBackBtnTextCenter: { color: "#4B5563", fontWeight: "700", fontSize: 15 }
});