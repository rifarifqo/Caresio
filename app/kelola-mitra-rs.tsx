import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Clipboard,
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

// --- DATA MASTER RS ---
const namaRSTasik = [
  "RSUD dr. Soekardjo Tasikmalaya", "RS Jasa Kartini", "RS TMC (Tasik Medika Citratama)",
  "RS Prasetya Bunda", "RS Islam Hj. Siti Muniroh", "RSIA Bunda Aisyah",
  "RS Syifa Medina", "RS Permata Bunda Tasikmalaya", "RS Mata Tasikmalaya",
  "Klinik Utama Jantung Hasna Medika", "RSIA Sayang Ibu", "RSK Tuberkulosis Paru Tasik",
  "Klinik Cipto Husada", "Klinik Karunia Sehat", "Klinik Utama dr. Yulius",
  "Klinik As-Syifa Tasikmalaya", "Klinik Mutiara Hati Tasikmalaya", "Klinik Galunggung Medika",
  "Klinik Bhakti Husada", "RSIA Ummi Tasikmalaya", "Klinik Kosambi Sehat",
  "Klinik Cibeureum Medika", "Klinik Indihiang Husada", "Klinik Mangkubumi Sehat",
  "Klinik Kawalu Sejahtera", "RSUD Ciamis", "RS Dadi Keluarga Ciamis",
  "RS Permata Bunda Ciamis", "Klinik Al-Ikhlas Ciamis", "RS Bersalin Harapan Bunda",
  "Klinik Utama Sehat Ciamis", "RS Mitra Idaman Banjar", "RSUD Kota Banjar",
  "RSU Banjar Medika", "RS Asih Husada Langensari", "RSUD dr. Slamet Garut",
  "RS Intan Husada Garut", "RS Annisa Queen Garut", "RS Nurhayati Garut",
  "RS Medina Garut", "Klinik Tarogong Sehat", "Klinik Cisurupan Medika",
  "Klinik Cibatu Husada Garut", "Klinik Kadungora Sehat", "Klinik Utama Garut Medika"
];

const INITIAL_DATA = namaRSTasik.map((namaRS, index) => {
  const isRS = namaRS.includes("RS") || namaRS.includes("Rumah Sakit");
  return {
    id: (index + 1).toString(),
    name: namaRS,
    type: isRS ? 'Rumah Sakit Umum' : 'Klinik Pratama',
    address: `Jl. Raya Priangan No. ${index + 10}, Jawa Barat`,
    email: `info@${namaRS.toLowerCase().replace(/[^a-z0-9]/g, '')}.co.id`,
    phone: `0265-${(Math.floor(Math.random() * 900000) + 100000)}`,
    status: index % 12 === 0 ? 'Nonaktif' : 'Aktif',
    // ✅ Dana Cair Awal 0 (Menunggu approve dari halaman Aset Jaminan)
    totalFunds: 0, 
    bankName: index % 3 === 0 ? 'Bank BJB' : (index % 2 === 0 ? 'Bank Mandiri' : 'Bank BCA'),
    accountName: `YAYASAN ${namaRS.toUpperCase()}`,
    accountNumber: `0987654${index.toString().padStart(3, '0')}`
  };
});

// Helper Format Rupiah
const formatIDR = (amount: number) => {
  return "Rp " + amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

export default function KelolaMitraRS() {
  const [list, setList] = useState(INITIAL_DATA);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRS, setSelectedRS] = useState<any>(null);

  const filteredList = list.filter(rs => 
    rs.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    rs.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const copyToClipboard = (text: string) => {
    Clipboard.setString(text);
    Alert.alert("Berhasil Salin", "Nomor rekening telah disalin.");
  };

  // ✅ Fungsi Kirim/Transfer Dana Langsung
  const handleTransferDirect = (rs: any) => {
    if (rs.totalFunds <= 0) {
      Alert.alert("Dana Kosong", "Belum ada dana masuk dari hasil persetujuan jaminan untuk RS ini.");
      return;
    }

    Alert.alert(
      "Konfirmasi Transfer",
      `Kirim dana sebesar ${formatIDR(rs.totalFunds)} ke:\n\n${rs.bankName}\n${rs.accountNumber}\na/n ${rs.accountName}`,
      [
        { text: "Batal", style: "cancel" },
        { 
          text: "Kirim Sekarang", 
          onPress: () => {
            // Logika: Setelah di TF, dana di aplikasi kembali jadi 0
            setList(prev => prev.map(item => 
              item.id === rs.id ? { ...item, totalFunds: 0 } : item
            ));
            
            if(selectedRS?.id === rs.id) setSelectedRS({ ...selectedRS, totalFunds: 0 });

            Alert.alert("Transfer Berhasil", `Dana telah dikirim ke sistem bank ${rs.bankName}.`);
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
            <Text style={styles.headerTitle}>Manajemen Dana Mitra</Text>
            <View style={{ width: 28 }} />
        </View>

        <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#9CA3AF" />
            <TextInput 
                style={styles.searchInput}
                placeholder="Cari RS / Klinik..."
                placeholderTextColor="#9CA3AF"
                value={searchQuery}
                onChangeText={setSearchQuery}
            />
        </View>
      </View>

      <View style={styles.content}>
        <FlatList
          data={filteredList}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={() => setSelectedRS(item)}>
              <View style={styles.cardHeader}>
                <View style={styles.rsInfoRow}>
                  <View style={styles.iconBox}>
                    <Ionicons name="business" size={22} color="#2263BE" />
                  </View>
                  <View style={{flex: 1}}>
                    <Text style={styles.rsName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.rsType}>{item.type}</Text>
                  </View>
                </View>
                {/* Info status aktif/tidak */}
                <View style={[styles.badge, item.status === 'Aktif' ? styles.badgeAktif : styles.badgeNonaktif]}>
                  <Text style={[styles.badgeText, item.status === 'Aktif' ? styles.badgeTextAktif : styles.badgeTextNonaktif]}>{item.status}</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                    <Text style={styles.statLabel}>Dana Siap Cair (Dari Jaminan)</Text>
                    <Text style={[styles.statValue, {color: item.totalFunds > 0 ? '#10B981' : '#9CA3AF'}]}>
                        {formatIDR(item.totalFunds)}
                    </Text>
                </View>
                
                <TouchableOpacity 
                    style={[styles.btnTfSmall, { opacity: item.totalFunds > 0 ? 1 : 0.5 }]} 
                    onPress={() => handleTransferDirect(item)}
                >
                    <Ionicons name="paper-plane" size={14} color="#fff" />
                    <Text style={styles.btnTfSmallText}>Kirim</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Modal Detail & Rekening */}
      <Modal visible={!!selectedRS} animationType="slide" transparent statusBarTranslucent>
        <View style={styles.modalOverlay}>
          {selectedRS && (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Detail Pengiriman Dana</Text>
                <TouchableOpacity onPress={() => setSelectedRS(null)}>
                  <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.profileSection}>
                    <Text style={styles.profileName}>{selectedRS?.name}</Text>
                    <Text style={styles.label}>Saldo Saat Ini</Text>
                    <Text style={[styles.statValue, {color: '#10B981', fontSize: 26, marginTop: 5}]}>
                        {formatIDR(selectedRS?.totalFunds)}
                    </Text>
                </View>

                <View style={styles.sectionBank}>
                    <Text style={styles.sectionTitle}>INFORMASI REKENING TUJUAN</Text>
                    
                    <View style={styles.bankDetailCard}>
                        <View style={styles.bankHeader}>
                            <Text style={styles.bankNameLabel}>{selectedRS?.bankName}</Text>
                            <Ionicons name="card" size={24} color="#fff" />
                        </View>
                        <Text style={styles.bankNumberLabel}>{selectedRS?.accountNumber}</Text>
                        <Text style={styles.accountNameLabel}>A/N: {selectedRS?.accountName}</Text>
                        
                        <TouchableOpacity style={styles.copyFloat} onPress={() => copyToClipboard(selectedRS?.accountNumber)}>
                            <Ionicons name="copy" size={18} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </View>

                <TouchableOpacity 
                    style={[styles.btnFullTransfer, { backgroundColor: selectedRS.totalFunds > 0 ? '#2263BE' : '#9CA3AF' }]} 
                    onPress={() => handleTransferDirect(selectedRS)}
                >
                    <Ionicons name="send" size={20} color="#fff" />
                    <Text style={styles.btnFullTransferText}>Kirim Dana Sekarang</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { backgroundColor: "#2263BE", paddingHorizontal: 20, paddingTop: 50, paddingBottom: 25, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  backBtn: { padding: 4 },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  searchContainer: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 12, paddingHorizontal: 15, height: 48 },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: "#111827" },
  content: { flex: 1, padding: 20 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 15, elevation: 1, borderWidth: 1, borderColor: '#F3F4F6' },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  rsInfoRow: { flexDirection: "row", alignItems: "center", flex: 1, marginRight: 10 },
  iconBox: { width: 40, height: 40, borderRadius: 10, backgroundColor: "#EBF2FA", justifyContent: "center", alignItems: "center", marginRight: 12 },
  rsName: { fontSize: 14, fontWeight: "bold", color: "#111827" },
  rsType: { fontSize: 11, color: "#6B7280" },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeAktif: { backgroundColor: "#D1FAE5" },
  badgeNonaktif: { backgroundColor: "#FEE2E2" },
  badgeText: { fontSize: 10, fontWeight: "bold" },
  badgeTextAktif: { color: "#059669" },
  badgeTextNonaktif: { color: "#DC2626" },
  divider: { height: 1, backgroundColor: "#F3F4F6", marginVertical: 12 },
  statsRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statBox: { flex: 1 },
  statLabel: { fontSize: 10, color: "#6B7280", marginBottom: 2 },
  statValue: { fontSize: 15, fontWeight: "bold" },
  btnTfSmall: { backgroundColor: "#2263BE", flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 10, gap: 6 },
  btnTfSmallText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" },
  modalCard: { backgroundColor: "#fff", borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 24, height: "70%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 25 },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: "#111827" },
  profileSection: { alignItems: "center", marginBottom: 30 },
  profileName: { fontSize: 18, fontWeight: "bold", color: "#111827", textAlign: 'center' },
  label: { fontSize: 12, color: "#6B7280", marginTop: 15 },
  sectionBank: { marginBottom: 30 },
  sectionTitle: { fontSize: 11, fontWeight: "bold", color: "#9CA3AF", letterSpacing: 1, marginBottom: 12 },
  bankDetailCard: { backgroundColor: "#4338CA", borderRadius: 20, padding: 20, position: 'relative', overflow: 'hidden' },
  bankHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  bankNameLabel: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  bankNumberLabel: { color: '#fff', fontSize: 22, fontWeight: 'bold', letterSpacing: 2, marginBottom: 15 },
  accountNameLabel: { color: '#E0E7FF', fontSize: 14 },
  copyFloat: { position: 'absolute', right: 20, bottom: 20, backgroundColor: 'rgba(255,255,255,0.2)', padding: 8, borderRadius: 10 },
  btnFullTransfer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 16, gap: 10 },
  btnFullTransferText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});