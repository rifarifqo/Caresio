import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

import { collection, doc, getDocs, updateDoc } from "firebase/firestore";
import { db } from "../firebaseConfig";

// ✅ DATA 19 USER DUMMY (Sesuai dengan komentar di Halaman Home + Jeonghan)
const DUMMY_USERS = [
  { id: "dummy-1", name: "Seungmin", nik: "327801234560001", email: "seungmin@gmail.com", phone: "081234560001", status: "Aktif", joinDate: "10 Mei 2026", totalLoan: "Rp 8.500.000", activeLoan: 1 },
  { id: "dummy-2", name: "Bang Chan", nik: "327801234560002", email: "bangchan@gmail.com", phone: "081234560002", status: "Aktif", joinDate: "09 Mei 2026", totalLoan: "Rp 12.000.000", activeLoan: 2 },
  { id: "dummy-3", name: "Hongjoong", nik: "327801234560003", email: "hongjoong@gmail.com", phone: "081234560003", status: "Aktif", joinDate: "08 Mei 2026", totalLoan: "Rp 5.500.000", activeLoan: 1 },
  { id: "dummy-4", name: "Hyunjin", nik: "327801234560004", email: "hyunjin@gmail.com", phone: "081234560004", status: "Aktif", joinDate: "05 Mei 2026", totalLoan: "Rp 0", activeLoan: 0 },
  { id: "dummy-5", name: "San", nik: "327801234560005", email: "san@gmail.com", phone: "081234560005", status: "Aktif", joinDate: "02 Mei 2026", totalLoan: "Rp 15.000.000", activeLoan: 1 },
  { id: "dummy-6", name: "Felix", nik: "327801234560006", email: "felix@gmail.com", phone: "081234560006", status: "Aktif", joinDate: "28 Apr 2026", totalLoan: "Rp 3.000.000", activeLoan: 1 },
  { id: "dummy-7", name: "Seonghwa", nik: "327801234560007", email: "seonghwa@gmail.com", phone: "081234560007", status: "Aktif", joinDate: "25 Apr 2026", totalLoan: "Rp 0", activeLoan: 0 },
  { id: "dummy-8", name: "Lee Know", nik: "327801234560008", email: "leeknow@gmail.com", phone: "081234560008", status: "Aktif", joinDate: "20 Apr 2026", totalLoan: "Rp 7.500.000", activeLoan: 1 },
  { id: "dummy-9", name: "Mingi", nik: "327801234560009", email: "mingi@gmail.com", phone: "081234560009", status: "Aktif", joinDate: "15 Apr 2026", totalLoan: "Rp 20.000.000", activeLoan: 2 },
  { id: "dummy-10", name: "Changbin", nik: "327801234560010", email: "changbin@gmail.com", phone: "081234560010", status: "Aktif", joinDate: "10 Apr 2026", totalLoan: "Rp 4.000.000", activeLoan: 1 },
  { id: "dummy-11", name: "Yunho", nik: "327801234560011", email: "yunho@gmail.com", phone: "081234560011", status: "Aktif", joinDate: "05 Apr 2026", totalLoan: "Rp 0", activeLoan: 0 },
  { id: "dummy-12", name: "Han", nik: "327801234560012", email: "han@gmail.com", phone: "081234560012", status: "Aktif", joinDate: "01 Apr 2026", totalLoan: "Rp 9.000.000", activeLoan: 1 },
  { id: "dummy-13", name: "Yeosang", nik: "327801234560013", email: "yeosang@gmail.com", phone: "081234560013", status: "Aktif", joinDate: "25 Mar 2026", totalLoan: "Rp 2.500.000", activeLoan: 1 },
  { id: "dummy-14", name: "I.N", nik: "327801234560014", email: "in@gmail.com", phone: "081234560014", status: "Aktif", joinDate: "20 Mar 2026", totalLoan: "Rp 6.000.000", activeLoan: 1 },
  { id: "dummy-15", name: "Wooyoung", nik: "327801234560015", email: "wooyoung@gmail.com", phone: "081234560015", status: "Aktif", joinDate: "15 Mar 2026", totalLoan: "Rp 0", activeLoan: 0 },
  { id: "dummy-16", name: "Jongho", nik: "327801234560016", email: "jongho@gmail.com", phone: "081234560016", status: "Aktif", joinDate: "10 Mar 2026", totalLoan: "Rp 11.500.000", activeLoan: 2 },
  { id: "dummy-17", name: "Jaemin", nik: "327801234560017", email: "jaemin@gmail.com", phone: "081234560017", status: "Aktif", joinDate: "05 Mar 2026", totalLoan: "Rp 8.000.000", activeLoan: 1 },
  { id: "dummy-18", name: "Wonwoo", nik: "327801234560018", email: "wonwoo@gmail.com", phone: "081234560018", status: "Aktif", joinDate: "01 Mar 2026", totalLoan: "Rp 5.000.000", activeLoan: 1 },
  { id: "dummy-jeonghan", name: "Yoon Jeonghan", nik: "3278012345678900", email: "jeonghanie@gmail.com", phone: "088757856782", status: "Aktif", joinDate: "15 Agu 2025", totalLoan: "Rp 6.850.000", activeLoan: 2 }
];

export default function KelolaPengguna() {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const fetchUsersAndLoans = async () => {
    setLoading(true);

    try {
      const usersSnap = await getDocs(collection(db, "users"));
      const loansSnap = await getDocs(collection(db, "loans"));
      
      const allLoans: any[] = [];
      loansSnap.forEach(doc => allLoans.push({ id: doc.id, ...doc.data() }));

      const usersArray: any[] = [];

      usersSnap.forEach((docSnap) => {
        const userData = docSnap.data();
        const uid = docSnap.id;

        const userLoans = allLoans.filter(loan => loan.userId === uid);
        let activeCount = 0;
        let totalAmount = 0;

        userLoans.forEach(loan => {
           if (loan.status === 'approved') {
              activeCount++;
              const amount = parseInt(loan.formData?.jumlahPinjaman?.replace(/[^0-9]/g, '') || "0");
              totalAmount += amount;
           } else if (loan.status === 'pending') {
              activeCount++; 
           }
        });

        usersArray.push({
          id: uid,
          name: userData.nama || 'Tanpa Nama',
          nik: userData.nik || '-',
          email: userData.email || '-',
          phone: userData.telp || '-',
          status: userData.status || 'Aktif',
          joinDate: userData.createdAt ? new Date(userData.createdAt.toDate()).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Baru bergabung',
          totalLoan: `Rp ${totalAmount.toLocaleString('id-ID')}`,
          activeLoan: activeCount,
        });
      });

      // Filter pengguna asli (menghindari duplikasi bila ada data test bernama jeonghan dll)
      const filteredRealUsers = usersArray.filter(u => {
        const name = (u.name || "").toLowerCase();
        return !name.includes('jeonghan'); 
      });

      // Gabungkan DUMMY_USERS di atas dan pengguna asli (Firebase) di bawahnya
      setList([...DUMMY_USERS, ...filteredRealUsers]);
      
    } catch (error) {
      console.log("Firebase error:", error);
      // ✅ KALAU FIREBASE ERROR, TETAP TAMPILKAN SEMUA DUMMY!
      setList(DUMMY_USERS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsersAndLoans();
  }, []);

  const filteredList = list.filter(user => {
    const namaUser = user.name || "";
    const nikUser = user.nik || "";
    return namaUser.toLowerCase().includes(searchQuery.toLowerCase()) || nikUser.includes(searchQuery);
  });

  const handleToggleBlock = (user: any) => {
    const isBlocked = user.status === 'Diblokir';
    const actionText = isBlocked ? 'Membuka blokir' : 'Memblokir';
    
    Alert.alert(
      "Konfirmasi Tindakan",
      `Apakah Anda yakin ingin ${actionText} pengguna ${user.name}?`,
      [
        { text: "Batal", style: "cancel" },
        { 
          text: "Ya", 
          style: isBlocked ? "default" : "destructive",
          onPress: async () => {
            try {
              const newStatus = isBlocked ? 'Aktif' : 'Diblokir';
              // Cek apakah ini dummy. Kalau dummy, id-nya pasti mengandung kata "dummy"
              if (!user.id.includes("dummy")) {
                  await updateDoc(doc(db, "users", user.id), { status: newStatus });
              }
              setList(prev => prev.map(u => u.id === user.id ? { ...u, status: newStatus } : u));
              setSelectedUser(null);
            } catch (error) {
              console.log(error);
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
        <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Kelola Pengguna</Text>
            <TouchableOpacity onPress={fetchUsersAndLoans}>
                <Ionicons name="refresh" size={22} color="#fff" />
            </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#9CA3AF" />
            <TextInput 
                style={styles.searchInput}
                placeholder="Cari nama atau NIK..."
                placeholderTextColor="#9CA3AF"
                value={searchQuery}
                onChangeText={setSearchQuery} 
            />
        </View>
      </View>

      <View style={styles.content}>
        {loading ? (
            <ActivityIndicator size="large" color="#2263BE" style={{ marginTop: 50 }} />
        ) : (
            <FlatList
            data={filteredList}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingBottom: 20 }}
            renderItem={({ item }) => (
                <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={() => setSelectedUser(item)}>
                <View style={styles.cardHeader}>
                    <View style={styles.userInfoRow}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{(item.name || "U").charAt(0).toUpperCase()}</Text>
                    </View>
                    <View>
                        <Text style={styles.userName} numberOfLines={1}>{item.name}</Text>
                        <Text style={styles.userNik}>{item.nik}</Text>
                    </View>
                    </View>
                    <View style={[styles.badge, item.status === 'Aktif' ? styles.badgeAktif : styles.badgeBlokir]}>
                    <Text style={[styles.badgeText, item.status === 'Aktif' ? styles.badgeTextAktif : styles.badgeTextBlokir]}>{item.status}</Text>
                    </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Total Pinjaman</Text>
                        <Text style={styles.statValue}>{item.totalLoan}</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Pinjaman Aktif</Text>
                        <Text style={styles.statValue}>{item.activeLoan}</Text>
                    </View>
                </View>
                </TouchableOpacity>
            )}
            />
        )}
      </View>

      <Modal visible={!!selectedUser} animationType="slide" transparent={true} statusBarTranslucent={true} onRequestClose={() => setSelectedUser(null)}>
        <View style={styles.modalOverlay}>
          {selectedUser && (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Detail Pengguna</Text>
                <TouchableOpacity onPress={() => setSelectedUser(null)}>
                  <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
                <View style={styles.profileSection}>
                    <View style={styles.avatarLarge}>
                        <Text style={styles.avatarTextLarge}>{(selectedUser.name || "U").charAt(0).toUpperCase()}</Text>
                    </View>
                    <Text style={styles.profileName}>{selectedUser.name}</Text>
                    <View style={[styles.badge, selectedUser.status === 'Aktif' ? styles.badgeAktif : styles.badgeBlokir, {marginTop: 8}]}>
                        <Text style={[styles.badgeText, selectedUser.status === 'Aktif' ? styles.badgeTextAktif : styles.badgeTextBlokir]}>Akun {selectedUser.status}</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>INFORMASI AKUN</Text>
                    <DataRow icon="id-card-outline" label="NIK" value={selectedUser.nik} />
                    <DataRow icon="mail-outline" label="Email" value={selectedUser.email} />
                    <DataRow icon="call-outline" label="No Handphone" value={selectedUser.phone} />
                    <DataRow icon="calendar-outline" label="Tanggal Bergabung" value={selectedUser.joinDate} />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>RIWAYAT PEMBIAYAAN</Text>
                    <DataRow icon="cash-outline" label="Total Pinjaman" value={selectedUser.totalLoan} />
                    <DataRow icon="document-text-outline" label="Jumlah Pinjaman Aktif" value={`${selectedUser.activeLoan} Pengajuan`} />
                </View>

                <View style={styles.actionRow}>
                  <TouchableOpacity style={styles.btnContact}>
                    <Ionicons name="logo-whatsapp" size={18} color="#fff" />
                    <Text style={styles.btnContactText}>Hubungi User</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.btnBlock, selectedUser.status === 'Diblokir' && { backgroundColor: '#10B981', borderColor: '#10B981' }]} onPress={() => handleToggleBlock(selectedUser)}>
                    <Ionicons name={selectedUser.status === 'Diblokir' ? "checkmark-circle-outline" : "ban-outline"} size={18} color={selectedUser.status === 'Diblokir' ? "#fff" : "#EF4444"} />
                    <Text style={[styles.btnBlockText, selectedUser.status === 'Diblokir' && { color: '#fff' }]}>{selectedUser.status === 'Diblokir' ? 'Buka Blokir' : 'Blokir Akun'}</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function DataRow({ icon, label, value }: { icon: string, label: string, value: string }) {
    return (
        <View style={styles.dataRow}>
            <View style={styles.dataRowIcon}><Ionicons name={icon as any} size={18} color="#6B7280" /></View>
            <View style={styles.dataRowContent}>
                <Text style={styles.label}>{label}</Text>
                <Text style={styles.value}>{value}</Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F4F6" },
  header: { backgroundColor: "#2263BE", paddingHorizontal: 20, paddingTop: 50, paddingBottom: 25, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  backBtn: { padding: 4 },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  searchContainer: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 12, paddingHorizontal: 15, height: 45 },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: "#111827" },
  content: { flex: 1, padding: 20 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 15, elevation: 2 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  userInfoRow: { flexDirection: "row", alignItems: "center", flex: 1, paddingRight: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#EBF2FA", justifyContent: "center", alignItems: "center", marginRight: 12 },
  avatarText: { fontSize: 16, fontWeight: "bold", color: "#2263BE" },
  userName: { fontSize: 15, fontWeight: "bold", color: "#111827", textTransform: 'capitalize' },
  userNik: { fontSize: 11, color: "#6B7280", marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeAktif: { backgroundColor: "#D1FAE5" },
  badgeBlokir: { backgroundColor: "#FEE2E2" },
  badgeText: { fontSize: 10, fontWeight: "bold" },
  badgeTextAktif: { color: "#059669" },
  badgeTextBlokir: { color: "#DC2626" },
  divider: { height: 1, backgroundColor: "#F3F4F6", marginVertical: 12 },
  statsRow: { flexDirection: "row", justifyContent: "space-between" },
  statBox: { flex: 1 },
  statLabel: { fontSize: 11, color: "#6B7280", marginBottom: 2 },
  statValue: { fontSize: 14, fontWeight: "bold", color: "#2263BE" },
  empty: { alignItems: "center", marginTop: 100 },
  emptyText: { marginTop: 10, color: "#999", fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end", margin: 0 },
  modalCard: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, height: "85%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: "bold" },
  profileSection: { alignItems: "center", marginBottom: 25 },
  avatarLarge: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#EBF2FA", justifyContent: "center", alignItems: "center", marginBottom: 10 },
  avatarTextLarge: { fontSize: 32, fontWeight: "bold", color: "#2263BE" },
  profileName: { fontSize: 20, fontWeight: "bold", color: "#111827", textTransform: 'capitalize' },
  section: { marginBottom: 20, backgroundColor: "#F9FAFB", padding: 15, borderRadius: 12, borderWidth: 1, borderColor: "#E5E7EB" },
  sectionTitle: { fontSize: 12, fontWeight: "bold", color: "#6B7280", letterSpacing: 1, marginBottom: 16 },
  dataRow: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  dataRowIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: "#fff", justifyContent: "center", alignItems: "center", marginRight: 12, borderWidth: 1, borderColor: "#E5E7EB" },
  dataRowContent: { flex: 1 },
  label: { fontSize: 11, color: "#6B7280", marginBottom: 2 },
  value: { fontSize: 14, fontWeight: "600", color: "#111827" },
  actionRow: { flexDirection: "row", gap: 10, marginTop: 10 },
  btnContact: { flex: 1, flexDirection: "row", backgroundColor: "#25D366", paddingVertical: 15, borderRadius: 12, alignItems: "center", justifyContent: "center", gap: 8 },
  btnContactText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  btnBlock: { flex: 1, flexDirection: "row", justifyContent: "center", paddingVertical: 15, borderRadius: 12, borderWidth: 1, borderColor: "#EF4444", alignItems: "center", gap: 8 },
  btnBlockText: { color: "#EF4444", fontWeight: "bold", fontSize: 14 },
});