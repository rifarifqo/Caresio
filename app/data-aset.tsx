import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, Stack } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

const DOCUMENT_PENDING = [
  { 
    id: '1', 
    name: 'Yoon Jeonghan', 
    submittedAt: '27 Apr 2026, 10:30',
    amount: 'Rp 5.000.000',
    nik: '3278012345678900',
    tglLahir: '03/03/2026',
    gender: 'Laki-laki',
    phone: '0812-3456-7890',
    statusNikah: 'Belum Menikah',
    pekerjaan: 'Karyawan Swasta',
    alamat: 'Jalan Kenangan, RT 01/RW 02, Kelurahan Suka Maju, Kecamatan Suka Ramai, Tasikmalaya',
    penghasilan: 'Rp 5.000.000',
    keluarga: [
      { nama: 'Choi Seungcheol', nik: '3278011122233344', phone: '0821-9876-5432', hubungan: 'Saudara Kandung' },
      { nama: 'Joshua Hong', nik: '3278055566677788', phone: '0813-1122-3344', hubungan: 'Teman' }
    ],
    pasien: 'Yoon Jeonghan',
    tindakan: 'Rawat Inap',
    estimasiRS: 'Rp 8.500.000',
    docMedis: ['Surat_Dokter.pdf', 'Estimasi_Biaya.pdf', 'Hasil_Lab.jpg', 'Kartu_Berobat.jpg'],
    jenisAset: 'Sertifikat Tanah / Bangunan',
    namaAset: 'Rumah tinggal 2 lantai',
    lokasiAset: 'Jl. Bunga Mawar Blok 36, Tasikmalaya',
    noDokumen: 'SHM 123456789',
    pemilikAset: 'Saya Sendiri',
    docAset: ['Sertifikat_SHM.pdf', 'Foto_Rumah.jpg'],
    tenor: '12 bln'
  }
];

export default function ReviewDokumen() {
  const [list, setList] = useState(DOCUMENT_PENDING);
  const [selectedItem, setSelectedItem] = useState<any>(null);

  const handleApproveDocs = (item: any) => {
    Alert.alert(
      "Dokumen Valid?",
      `Apakah semua data & dokumen milik ${item.name} sudah sesuai?`,
      [
        { text: "Batal", style: "cancel" },
        { 
          text: "Ya, Valid", 
          onPress: async () => {
            if(item.name === 'Yoon Jeonghan') {
                await AsyncStorage.setItem("status_pengajuan_baru", "2");
            }
            
            // 1. Simpan aksi hapus list & tutup modal dulu
            setSelectedItem(null);
            setList(prev => prev.filter(data => data.id !== item.id));

            // 2. Beri notif sukses lalu navigasi
            Alert.alert("Sukses", "Dokumen disetujui.", [
              {
                text: "OK",
                onPress: () => {
                  // ✅ Pakai 'as any' biar tidak merah kalau file tujuannya belum terdaftar di Expo Router
                  router.push("/data-aset-jaminan" as any); 
                }
              }
            ]);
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
        <Text style={styles.headerTitle}> Data Aset Jaminan </Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.infoText}>Periksa kelengkapan data diri, medis, dan aset jaminan sebelum menyetujui pengajuan.</Text>
        
        <FlatList
          data={list}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={() => setSelectedItem(item)}>
              <View style={styles.cardHeader}>
                <View style={{flex: 1}}>
                  <Text style={styles.userName}>{item.name}</Text>
                  <Text style={styles.dateText}>Diajukan: {item.submittedAt}</Text>
                </View>
                <View style={styles.badgePending}>
                  <Text style={styles.badgeText}>Review</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <Text style={styles.amountLabel}>Total Pengajuan:</Text>
              <Text style={styles.amountValue}>{item.amount}</Text>

              <View style={styles.docRow}>
                 <View style={styles.docChip}>
                     <Ionicons name="person-outline" size={12} color="#2263BE" />
                     <Text style={styles.docChipText}>Data Lengkap</Text>
                 </View>
                 <View style={styles.docChip}>
                     <Ionicons name="document-attach" size={12} color="#2263BE" />
                     <Text style={styles.docChipText}>{((item.docMedis?.length || 0) + (item.docAset?.length || 0))} File Terlampir</Text>
                 </View>
              </View>

              <View style={styles.btnReview}>
                <Text style={styles.btnReviewText}>Periksa Detail Data</Text>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="documents-outline" size={80} color="#ccc" />
              <Text style={styles.emptyText}>Belum ada pengajuan baru.</Text>
            </View>
          }
        />
      </View>

      <Modal 
        visible={!!selectedItem} 
        animationType="slide" 
        transparent={true} 
        statusBarTranslucent={true} 
        onRequestClose={() => setSelectedItem(null)}
      >
        <View style={styles.modalOverlay}>
          {selectedItem && (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Detail Pengajuan</Text>
                <TouchableOpacity onPress={() => setSelectedItem(null)}>
                  <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>1. DATA DIRI PEMINJAM</Text>
                    <DataRow label="Nama Lengkap" value={selectedItem.name} />
                    <DataRow label="NIK" value={selectedItem.nik} />
                    <DataRow label="Tanggal Lahir" value={selectedItem.tglLahir} />
                    <DataRow label="Jenis Kelamin" value={selectedItem.gender} />
                    <DataRow label="No Handphone" value={`+62 ${selectedItem.phone}`} />
                    <DataRow label="Status Pernikahan" value={selectedItem.statusNikah} />
                    <DataRow label="Pekerjaan" value={selectedItem.pekerjaan} />
                    <DataRow label="Penghasilan /Bulan" value={selectedItem.penghasilan} />
                    <DataRow label="Alamat Lengkap" value={selectedItem.alamat} />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>2. DATA PIHAK KELUARGA</Text>
                    {selectedItem.keluarga?.map((k: any, idx: number) => (
                      <View key={idx} style={{ marginBottom: 12 }}>
                        <Text style={styles.subTitleFamily}>Pihak {idx === 0 ? "Kedua" : "Ketiga"}</Text>
                        <DataRow label="Nama Lengkap" value={k.nama} />
                        <DataRow label="NIK" value={k.nik} />
                        <DataRow label="No Handphone" value={`+62 ${k.phone}`} />
                        <DataRow label="Hubungan dengan peminjam" value={k.hubungan} />
                      </View>
                    ))}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>3. DATA MEDIS & RUMAH SAKIT</Text>
                    <DataRow label="Nama Pasien" value={selectedItem.pasien} />
                    <DataRow label="Jenis Tindakan Medis" value={selectedItem.tindakan} />
                    <DataRow label="Estimasi Biaya Medis" value={selectedItem.estimasiRS} />
                    
                    <Text style={styles.labelFile}>Dokumen Medis Terlampir:</Text>
                    {selectedItem.docMedis?.map((file: string, i: number) => (
                      <TouchableOpacity key={`medis-${i}`} style={styles.fileBox}>
                          <Ionicons name={file.includes('.pdf') ? "document-text-outline" : "image-outline"} size={24} color="#2E64B3" />
                          <Text style={styles.fileText}>{file}</Text>
                          <Ionicons name="eye-outline" size={20} color="#9CA3AF" />
                      </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>4. DATA ASET JAMINAN</Text>
                    <DataRow label="Jenis Aset Jaminan" value={selectedItem.jenisAset} />
                    <DataRow label="Nama / Deskripsi Aset" value={selectedItem.namaAset} />
                    <DataRow label="Lokasi / Alamat Aset" value={selectedItem.lokasiAset} />
                    <DataRow label="No. Dokumen Kepemilikan" value={selectedItem.noDokumen} />
                    <DataRow label="Pemilik Aset" value={selectedItem.pemilikAset} />
                    
                    <Text style={styles.labelFile}>Dokumen Aset Terlampir:</Text>
                    {selectedItem.docAset?.map((file: string, i: number) => (
                      <TouchableOpacity key={`aset-${i}`} style={styles.fileBox}>
                          <Ionicons name={file.includes('.pdf') ? "document-text-outline" : "image-outline"} size={24} color="#2E64B3" />
                          <Text style={styles.fileText}>{file}</Text>
                          <Ionicons name="eye-outline" size={20} color="#9CA3AF" />
                      </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>5. RINCIAN BIAYA PINJAMAN</Text>
                    <DataRow label="Jumlah Pinjaman" value={selectedItem.amount} />
                    <DataRow label="Tenor Cicilan" value={selectedItem.tenor} />
                </View>

                <View style={styles.actionRow}>
                  <TouchableOpacity style={styles.btnTolak} onPress={() => setSelectedItem(null)}>
                    <Text style={styles.textTolak}>Tolak Pengajuan</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.btnSetuju} onPress={() => handleApproveDocs(selectedItem)}>
                    <Text style={styles.textSetuju}>Setujui </Text>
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

// ✅ Komponen Helper (Pastikan ada di bagian bawah file)
function DataRow({ label, value }: { label: string, value: string }) {
    return (
        <View style={styles.dataRow}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
        </View>
    )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F4F6" },
  header: { backgroundColor: "#2263BE", height: 110, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingTop: 40, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  backBtn: { padding: 4 },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  content: { flex: 1, padding: 20 },
  infoText: { fontSize: 13, color: "#666", marginBottom: 20, lineHeight: 18 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 15, elevation: 3 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between" },
  userName: { fontSize: 16, fontWeight: "bold", color: "#111827" },
  dateText: { fontSize: 11, color: "#9CA3AF", marginTop: 2 },
  badgePending: { backgroundColor: "#FEF3C7", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  badgeText: { color: "#D97706", fontSize: 10, fontWeight: "bold" },
  divider: { height: 1, backgroundColor: "#F3F4F6", marginVertical: 12 },
  amountLabel: { fontSize: 12, color: "#6B7280" },
  amountValue: { fontSize: 18, fontWeight: "bold", color: "#2263BE", marginTop: 2 },
  docRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 12 },
  docChip: { flexDirection: "row", alignItems: "center", backgroundColor: "#EBF2FA", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  docChipText: { fontSize: 10, color: "#2263BE", marginLeft: 4, fontWeight: "600" },
  btnReview: { backgroundColor: "#2263BE", marginTop: 15, paddingVertical: 10, borderRadius: 10, alignItems: "center" },
  btnReviewText: { color: "#fff", fontWeight: "bold", fontSize: 13 },
  empty: { alignItems: "center", marginTop: 100 },
  emptyText: { marginTop: 10, color: "#999", fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end", margin: 0 },
  modalCard: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, height: "90%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: "bold" },
  section: { marginBottom: 20, backgroundColor: "#F9FAFB", padding: 15, borderRadius: 12, borderWidth: 1, borderColor: "#E5E7EB" },
  sectionTitle: { fontSize: 14, fontWeight: "bold", color: "#2263BE", letterSpacing: 0.5, marginBottom: 16 },
  subTitleFamily: { fontSize: 13, fontWeight: "bold", color: "#4B5563", marginBottom: 12, borderBottomWidth: 1, borderBottomColor: "#E5E7EB", paddingBottom: 6 },
  dataRow: { marginBottom: 12 },
  label: { fontSize: 11, color: "#6B7280", marginBottom: 4 },
  value: { fontSize: 14, fontWeight: "600", color: "#111827" },
  labelFile: { fontSize: 12, fontWeight: "bold", color: "#4B5563", marginTop: 10, marginBottom: 8 },
  fileBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 10, padding: 12, marginBottom: 8 },
  fileText: { flex: 1, marginLeft: 12, fontSize: 13, color: "#374151", fontWeight: "500" },
  actionRow: { flexDirection: "row", gap: 10, marginTop: 10 },
  btnTolak: { flex: 1, justifyContent: "center", paddingVertical: 15, borderRadius: 12, borderWidth: 1, borderColor: "#EF4444", alignItems: "center" },
  textTolak: { color: "#EF4444", fontWeight: "bold", fontSize: 14 },
  btnSetuju: { flex: 1, backgroundColor: "#2263BE", paddingVertical: 15, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  textSetuju: { color: "#fff", fontWeight: "bold", fontSize: 14 }
});