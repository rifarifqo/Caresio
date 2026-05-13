import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// ✅ 1. IMPORT FIREBASE SAKTI
import { addDoc, collection, doc, getDocs, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../firebaseConfig"; // Sesuaikan titik path-nya kalau error

export default function VerifikasiPengajuan() {
  // State untuk nyimpen data asli dari database
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // ✅ 2. FUNGSI NARIK DATA DARI FIREBASE
  const fetchPendingLoans = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "loans"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      
      const loanData: any[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.status === "pending") {
          // Format data Firebase biar pas sama desain UI kamu
          loanData.push({ 
            id: doc.id,
            userId: data.userId,
            rawAmount: data.formData?.jumlahPinjaman || "0",
            name: data.userName || data.formData?.nama || 'Tanpa Nama',
            amount: `Rp ${parseInt(data.formData?.jumlahPinjaman || "0").toLocaleString('id-ID')}`,
            // Ubah timestamp Firebase jadi teks tanggal, kalau belum ada kasih 'Hari ini'
            date: data.createdAt ? new Date(data.createdAt.toDate()).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Hari ini',
            hospital: data.formData?.tindakan || 'Tindakan Medis', // Ambil dari form tindakan
            asset: data.formData?.jenisAset || 'Tanpa Jaminan'
          });
        }
      });
      setList(loanData);
    } catch (error) {
      console.log("Error narik data pengajuan:", error);
    } finally {
      setLoading(false);
    }
  };

  // Jalankan otomatis pas halaman dibuka
  useEffect(() => {
    fetchPendingLoans();
  }, []);

  // ✅ 3. FUNGSI APPROVE (SETUJUI)
  const handleApprove = (item: any) => {
    Alert.alert(
      "Konfirmasi Verifikasi",
      `Apakah Anda yakin menyetujui pengajuan ${item.name}? Sistem akan otomatis mengirimkan kode aktivasi ke email pengguna.`,
      [
        { text: "Batal", style: "cancel" },
        { 
          text: "Setujui & Kirim Kode", 
          onPress: async () => {
            setProcessingId(item.id);
            try {
              // Update status di tabel loans
              await updateDoc(doc(db, "loans", item.id), {
                status: "approved",
                updatedAt: serverTimestamp()
              });

              // Kirim notifikasi ke User
              await addDoc(collection(db, "notifications"), {
                userId: item.userId,
                title: "Pengajuan Disetujui! 🎉",
                message: `Selamat! Pengajuan dana ${item.amount} Anda telah disetujui. Silakan cek email terdaftar untuk kode aktivasi pencairan.`,
                type: "loan_approved",
                isRead: false,
                createdAt: serverTimestamp(),
              });

              Alert.alert("Berhasil!", `Pengajuan ${item.name} telah disetujui. Kode verifikasi otomatis telah dikirim ke email terdaftar.`);
              // Hapus dari daftar di layar tanpa perlu refresh ulang
              setList(prev => prev.filter(p => p.id !== item.id));

            } catch (error) {
              console.error(error);
              alert("Gagal memproses persetujuan.");
            } finally {
              setProcessingId(null);
            }
          } 
        }
      ]
    );
  };

  // ✅ 4. FUNGSI REJECT (TOLAK)
  const handleReject = (item: any) => {
    Alert.alert(
      "Tolak Pengajuan", 
      `Apakah Anda yakin ingin menolak pengajuan dana dari ${item.name}?`, 
      [
        { text: "Batal", style: "cancel" },
        { 
          text: "Tolak", 
          style: "destructive",
          onPress: async () => {
            setProcessingId(item.id);
            try {
              // Update status di tabel loans
              await updateDoc(doc(db, "loans", item.id), {
                status: "rejected",
                updatedAt: serverTimestamp()
              });

              // Kirim notifikasi ke User
              await addDoc(collection(db, "notifications"), {
                userId: item.userId,
                title: "Pengajuan Ditolak ❌",
                message: `Maaf, pengajuan dana ${item.amount} Anda belum dapat disetujui karena tidak memenuhi syarat kelengkapan dokumen atau aset.`,
                type: "loan_rejected",
                isRead: false,
                createdAt: serverTimestamp(),
              });

              Alert.alert("Ditolak", `Pengajuan ${item.name} telah ditolak.`);
              setList(prev => prev.filter(p => p.id !== item.id));

            } catch (error) {
              console.error(error);
              alert("Gagal memproses penolakan.");
            } finally {
              setProcessingId(null);
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Verifikasi Pengajuan</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.infoText}>Daftar pengajuan pinjaman yang menunggu verifikasi aset dan dokumen.</Text>
        
        {loading ? (
          <View style={styles.empty}>
            <ActivityIndicator size="large" color="#2263BE" />
            <Text style={styles.emptyText}>Mengambil data pengajuan...</Text>
          </View>
        ) : (
          <FlatList
            data={list}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.userName}>{item.name}</Text>
                    <Text style={styles.date}>{item.date}</Text>
                  </View>
                  <Text style={styles.amount}>{item.amount}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.detailRow}>
                  <Ionicons name="medkit" size={16} color="#666" />
                  <Text style={styles.detailText}>{item.hospital}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Ionicons name="document-text" size={16} color="#666" />
                  <Text style={styles.detailText}>Jaminan: {item.asset}</Text>
                </View>

                <View style={styles.actionRow}>
                  <TouchableOpacity 
                    style={[styles.rejectBtn, processingId === item.id && { opacity: 0.5 }]} 
                    onPress={() => handleReject(item)}
                    disabled={processingId !== null}
                  >
                    <Text style={styles.rejectText}>Tolak</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.approveBtn, processingId === item.id && { opacity: 0.5 }]} 
                    onPress={() => handleApprove(item)}
                    disabled={processingId !== null}
                  >
                    {processingId === item.id ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Ionicons name="mail" size={18} color="#fff" style={{marginRight: 8}} />
                        <Text style={styles.approveText}>Setujui & Kirim Kode</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons name="checkmark-done-circle" size={80} color="#ccc" />
                <Text style={styles.emptyText}>Semua pengajuan telah diproses!</Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

// ══════════════════════════════════════════════════════════════
// STYLING DARI KAMU 100% AMAN TIDAK TERSENTUH
// ══════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F4F6" },
  header: { backgroundColor: "#2263BE", height: 110, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 40, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  backBtn: { padding: 4 },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  content: { flex: 1, padding: 20 },
  infoText: { fontSize: 13, color: "#666", marginBottom: 20, lineHeight: 18 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 15, elevation: 3, shadowColor: "#000", shadowOpacity: 0.1, shadowOffset: { width: 0, height: 2 } },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  userName: { fontSize: 16, fontWeight: "bold", color: "#111827" },
  date: { fontSize: 12, color: "#9CA3AF", marginTop: 2 },
  amount: { fontSize: 16, fontWeight: "bold", color: "#2263BE" },
  divider: { height: 1, backgroundColor: "#F3F4F6", marginVertical: 12 },
  detailRow: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  detailText: { fontSize: 13, color: "#4B5563", marginLeft: 8 },
  actionRow: { flexDirection: "row", marginTop: 15, gap: 10 },
  rejectBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: "#EF4444", alignItems: "center", justifyContent: "center" },
  rejectText: { color: "#EF4444", fontWeight: "bold" },
  approveBtn: { flex: 2, backgroundColor: "#2263BE", paddingVertical: 12, borderRadius: 10, flexDirection: "row", justifyContent: "center", alignItems: "center" },
  approveText: { color: "#fff", fontWeight: "bold" },
  empty: { alignItems: "center", marginTop: 100 },
  emptyText: { marginTop: 10, color: "#999", fontSize: 16 }
});