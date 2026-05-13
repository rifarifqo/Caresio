import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// ✅ IMPORT FIREBASE SAKTI
import { collection, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { db } from "../firebaseConfig";

// ✅ DATA DUMMY AKTIVITAS USER
const DUMMY_ADMIN_NOTIFS = [
  {
    id: "d1",
    title: "⭐ Ulasan Baru Masuk",
    message: "Seungmin memberikan ulasan bintang 5: 'Proses pengajuan sangat cepat dan mudah...'",
    type: "review",
    time: "1 Jam yang lalu",
    icon: "star",
    color: "#F59E0B", // Kuning/Emas
    target: "/kelola-pengguna"
  },
  {
    id: "d2",
    title: "💰 Pembayaran Diterima",
    message: "Rosya Dwi N. telah berhasil melakukan pembayaran cicilan sebesar Rp 516.667.",
    type: "payment",
    time: "3 Jam yang lalu",
    icon: "cash",
    color: "#10B981", // Hijau
    target: "/laporan-keuangan"
  },
  {
    id: "d3",
    title: "👤 Pengguna Baru Mendaftar",
    message: "Yoon Jeonghan baru saja mendaftar sebagai pengguna baru.",
    type: "user_register",
    time: "5 Jam yang lalu",
    icon: "person-add",
    color: "#2263BE", // Biru
    target: "/kelola-pengguna"
  },
  {
    id: "d4",
    title: "🏦 Top-Up Saldo Berhasil",
    message: "Giri berhasil melakukan pengisian saldo E-Wallet sebesar Rp 1.000.000 via BCA.",
    type: "topup",
    time: "Kemarin",
    icon: "wallet",
    color: "#7C3AED", // Ungu
    target: "/laporan-keuangan"
  },
  {
    id: "d5",
    title: "✅ Pinjaman Lunas",
    message: "Aliya Nashwa telah melunasi seluruh tagihan pinjamannya (RS Mitra Husada).",
    type: "loan_paid",
    time: "Kemarin",
    icon: "checkmark-done-circle",
    color: "#059669", // Hijau Tua
    target: "/data-aset"
  }
];

export default function NotifikasiAdmin() {
  const [notifs, setNotifs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAdminNotifications = async () => {
    setLoading(true);
    try {
      let combinedNotifs: any[] = [];

      // 1. Ambil data pengajuan yang masih nunggu (pending) dari Firebase
      const qLoans = query(
        collection(db, "loans"),
        where("status", "==", "pending"),
        orderBy("createdAt", "desc"),
        limit(15) 
      );
      const loanSnap = await getDocs(qLoans);
      
      loanSnap.forEach((doc) => {
        const data = doc.data();
        combinedNotifs.push({
          id: doc.id,
          title: "🚨 Pengajuan Pinjaman Baru",
          message: `${data.userName || 'Seseorang'} mengajukan dana sebesar Rp ${parseInt(data.formData?.jumlahPinjaman || "0").toLocaleString('id-ID')} untuk ${data.formData?.tindakan || 'tindakan medis'}.`,
          type: "loan",
          time: data.createdAt ? new Date(data.createdAt.toDate()).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Baru saja',
          icon: "document-text",
          color: "#EF4444", // Merah terang biar di-notice admin
          target: "/verifikasi-pengajuan" 
        });
      });

      // 2. Gabungkan notif asli Firebase dengan Notif Dummy
      // Firebase (Pengajuan baru) ditaruh paling atas, baru disusul dummy
      combinedNotifs = [...combinedNotifs, ...DUMMY_ADMIN_NOTIFS];

      setNotifs(combinedNotifs);
    } catch (error) {
      console.log("Error narik notif admin:", error);
      // Kalau Firebase error, tetep tampilin data dummy
      setNotifs(DUMMY_ADMIN_NOTIFS);
    } finally {
      setLoading(false);
    }
  };

  // Jalankan otomatis pas halaman dibuka
  useEffect(() => {
    fetchAdminNotifications();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifikasi Admin</Text>
        <TouchableOpacity onPress={fetchAdminNotifications}>
            <Ionicons name="refresh" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* LIST NOTIFIKASI */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2263BE" />
          <Text style={styles.loadingText}>Memuat pemberitahuan...</Text>
        </View>
      ) : (
        <FlatList
          data={notifs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity 
                style={styles.card} 
                onPress={() => router.push(item.target as any)}
                activeOpacity={0.8}
            >
              <View style={[styles.iconBox, { backgroundColor: item.color + "15" }]}>
                <Ionicons name={item.icon} size={26} color={item.color} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.cardTop}>
                    <Text style={styles.title}>{item.title}</Text>
                </View>
                <Text style={styles.message}>{item.message}</Text>
                <View style={styles.cardBottom}>
                    <Text style={styles.time}>{item.time}</Text>
                    <Text style={styles.link}>Lihat Detail </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="notifications-off-outline" size={80} color="#CBD5E1" />
              <Text style={styles.emptyText}>Belum ada aktivitas terbaru.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  header: { 
    backgroundColor: "#2263BE", 
    height: 110, 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "space-between", 
    paddingHorizontal: 20, 
    paddingTop: 40, 
    borderBottomLeftRadius: 20, 
    borderBottomRightRadius: 20 
  },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  backBtn: { padding: 4 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 10, color: "#64748B" },
  card: { 
    backgroundColor: "#fff", 
    borderRadius: 16, 
    padding: 16, 
    marginBottom: 15, 
    flexDirection: "row", 
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 }
  },
  iconBox: { width: 50, height: 50, borderRadius: 12, justifyContent: "center", alignItems: "center", marginRight: 15 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  title: { fontWeight: "bold", fontSize: 15, color: "#1E293B" },
  message: { fontSize: 13, color: "#475569", lineHeight: 20 },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  time: { fontSize: 11, color: "#94A3B8", fontWeight: "500" },
  link: { fontSize: 12, color: "#2263BE", fontWeight: "700" },
  empty: { alignItems: "center", marginTop: 100 },
  emptyText: { marginTop: 15, color: "#94A3B8", fontSize: 16, fontWeight: "500" },
});