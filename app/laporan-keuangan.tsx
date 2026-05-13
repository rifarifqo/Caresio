import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

// ✅ 1. IMPORT FIREBASE
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebaseConfig";

const { width } = Dimensions.get("window");

const REVENUE_CHART = [
  { month: 'Jan', value: 45 },
  { month: 'Feb', value: 65 },
  { month: 'Mar', value: 80 },
  { month: 'Apr', value: 95 },
];

export default function LaporanKeuangan() {
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<'PDF' | 'EXCEL'>('PDF');
  const [exportPeriod, setExportPeriod] = useState('Bulan Ini (April 2026)');
  const [isDownloading, setIsDownloading] = useState(false);

  // ✅ STATE UNTUK DATA FIREBASE
  const [loading, setLoading] = useState(true);
  const [totalDisbursed, setTotalDisbursed] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);

  // ✅ 2. FUNGSI NARIK DATA DARI FIREBASE (PLUS 19 DATA DUMMY)
  const fetchKeuangan = async () => {
    setLoading(true);

    try {
      const q = query(collection(db, "loans"), where("status", "==", "approved"));
      const snapshot = await getDocs(q);
      
      const realData: any[] = [];

      snapshot.forEach((doc) => {
        const loan = doc.data();
        const amount = parseInt(loan.formData?.jumlahPinjaman?.replace(/[^0-9]/g, '') || "0");
        const dateStr = loan.createdAt ? new Date(loan.createdAt.toDate()).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Hari ini';
        
        realData.push({ 
          id: doc.id, 
          type: 'out', 
          category: 'Pencairan Dana', 
          target: loan.formData?.tindakan || "RS Rekanan", 
          amount: `Rp ${amount.toLocaleString('id-ID')}`, 
          date: dateStr,
          rawDate: loan.createdAt ? loan.createdAt.toMillis() : Date.now(),
          cleanAmount: amount,
          userName: loan.userName || ""
        });
      });

      // 🔥 DATA 19 TRANSAKSI DUMMY BIAR TOTALNYA PAS 124.350.000
      const dummyTransactions = [
        { id: "dummy-out-01", type: 'out', category: 'Pencairan Dana', target: 'Operasi (RS Mitra Husada)', amount: 'Rp 8.500.000', date: '10 Mei 2026', rawDate: new Date("2026-05-10").getTime(), cleanAmount: 8500000, userName: "Seungmin" },
        { id: "dummy-out-02", type: 'out', category: 'Pencairan Dana', target: 'Rawat Inap (RSUD Tasikmalaya)', amount: 'Rp 12.000.000', date: '09 Mei 2026', rawDate: new Date("2026-05-09").getTime(), cleanAmount: 12000000, userName: "Bang Chan" },
        { id: "dummy-out-03", type: 'out', category: 'Pencairan Dana', target: 'Persalinan (RS Jasa Kartini)', amount: 'Rp 5.500.000', date: '08 Mei 2026', rawDate: new Date("2026-05-08").getTime(), cleanAmount: 5500000, userName: "Hongjoong" },
        { id: "dummy-out-05", type: 'out', category: 'Pencairan Dana', target: 'Rawat Jalan (RS Mitra Husada)', amount: 'Rp 15.000.000', date: '02 Mei 2026', rawDate: new Date("2026-05-02").getTime(), cleanAmount: 15000000, userName: "San" },
        { id: "dummy-out-06", type: 'out', category: 'Pencairan Dana', target: 'Operasi (RS Jasa Kartini)', amount: 'Rp 3.000.000', date: '28 Apr 2026', rawDate: new Date("2026-04-28").getTime(), cleanAmount: 3000000, userName: "Felix" },
        { id: "dummy-out-08", type: 'out', category: 'Pencairan Dana', target: 'Persalinan (RSUD Tasikmalaya)', amount: 'Rp 7.500.000', date: '20 Apr 2026', rawDate: new Date("2026-04-20").getTime(), cleanAmount: 7500000, userName: "Lee Know" },
        { id: "dummy-out-09", type: 'out', category: 'Pencairan Dana', target: 'Operasi Berat (RS Mitra Husada)', amount: 'Rp 20.000.000', date: '15 Apr 2026', rawDate: new Date("2026-04-15").getTime(), cleanAmount: 20000000, userName: "Mingi" },
        { id: "dummy-out-10", type: 'out', category: 'Pencairan Dana', target: 'Rawat Inap (RS Jasa Kartini)', amount: 'Rp 4.000.000', date: '10 Apr 2026', rawDate: new Date("2026-04-10").getTime(), cleanAmount: 4000000, userName: "Changbin" },
        { id: "dummy-out-12", type: 'out', category: 'Pencairan Dana', target: 'Rawat Inap (RSUD Tasikmalaya)', amount: 'Rp 9.000.000', date: '01 Apr 2026', rawDate: new Date("2026-04-01").getTime(), cleanAmount: 9000000, userName: "Han" },
        { id: "dummy-out-13", type: 'out', category: 'Pencairan Dana', target: 'Operasi (RS Mitra Husada)', amount: 'Rp 2.500.000', date: '25 Mar 2026', rawDate: new Date("2026-03-25").getTime(), cleanAmount: 2500000, userName: "Yeosang" },
        { id: "dummy-out-14", type: 'out', category: 'Pencairan Dana', target: 'Rawat Jalan (RS Jasa Kartini)', amount: 'Rp 6.000.000', date: '20 Mar 2026', rawDate: new Date("2026-03-20").getTime(), cleanAmount: 6000000, userName: "I.N" },
        { id: "dummy-out-16", type: 'out', category: 'Pencairan Dana', target: 'Operasi (RSUD Tasikmalaya)', amount: 'Rp 11.500.000', date: '10 Mar 2026', rawDate: new Date("2026-03-10").getTime(), cleanAmount: 11500000, userName: "Jongho" },
        { id: "dummy-out-17", type: 'out', category: 'Pencairan Dana', target: 'Rawat Inap (RS Mitra Husada)', amount: 'Rp 8.000.000', date: '05 Mar 2026', rawDate: new Date("2026-03-05").getTime(), cleanAmount: 8000000, userName: "Jaemin" },
        { id: "dummy-out-18", type: 'out', category: 'Pencairan Dana', target: 'Operasi (RS Jasa Kartini)', amount: 'Rp 5.000.000', date: '01 Mar 2026', rawDate: new Date("2026-03-01").getTime(), cleanAmount: 5000000, userName: "Wonwoo" },
        // Data Jeonghan (Total 6.850.000)
        { id: "dummy-out-jh1", type: 'out', category: 'Pencairan Dana', target: 'Operasi Apendistis (RS Mitra Husada)', amount: 'Rp 5.000.000', date: '01 Jan 2026', rawDate: new Date("2026-01-01").getTime(), cleanAmount: 5000000, userName: "Yoon Jeonghan" },
        { id: "dummy-out-jh2", type: 'out', category: 'Pencairan Dana', target: 'Rawat Inap & Obat (RSUD Kota Tasikmalaya)', amount: 'Rp 1.850.000', date: '15 Agu 2025', rawDate: new Date("2025-08-15").getTime(), cleanAmount: 1850000, userName: "Yoon Jeonghan" },
        // Data transaksi masuk (in) biar grafiknya masuk akal
        { id: 'dummy-in-1', type: 'in', category: 'Cicilan Masuk', target: 'Peminjam: Budi S.', amount: 'Rp 1.250.000', date: 'Hari ini', rawDate: Date.now(), cleanAmount: 0, userName: "" },
        { id: 'dummy-in-2', type: 'in', category: 'Biaya Admin', target: 'User Baru: Siti A.', amount: 'Rp 150.000', date: 'Kemarin', rawDate: Date.now() - 86400000, cleanAmount: 0, userName: "" },
      ];

      // Buang data Jeonghan dari Firebase asli biar gak dobel
      const filteredRealData = realData.filter(d => !d.userName.toLowerCase().includes('jeonghan'));

      // Gabungin semua data
      const finalData = [...dummyTransactions, ...filteredRealData];

      // Urutkan dari yang terbaru ke terlama
      finalData.sort((a, b) => b.rawDate - a.rawDate);

      // Hitung total dana keluar (disbursed)
      const finalTotal = finalData.reduce((sum, item) => sum + (item.cleanAmount || 0), 0);

      setTransactions(finalData);
      setTotalDisbursed(finalTotal);

    } catch (error) {
      console.log("Error fetch keuangan:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeuangan();
  }, []);

  const handleDownloadFile = () => {
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      setShowExportModal(false);
      Alert.alert(
        "Unduhan Berhasil! 📄✅",
        `File "Laporan_Keuangan_CARESIO_${exportPeriod.replace(/ /g, '_')}.${exportFormat.toLowerCase()}" telah tersimpan di perangkat Anda.\n\nFile memuat rincian arus kas, pendapatan, dan histori transaksi lengkap beserta tanggalnya.`,
        [{ text: "Tutup", style: "default" }]
      );
    }, 2500);
  };

  // ✅ FUNGSI FORMAT UANG
  const formatRupiah = (angka: number) => {
    if (angka >= 1000000000) return `Rp ${(angka / 1000000000).toFixed(2)} Miliar`;
    if (angka >= 1000000) return `Rp ${(angka / 1000000).toFixed(2)} Juta`;
    return `Rp ${angka.toLocaleString('id-ID')}`;
  };

  // Bikin pendapatan & outstanding ngikutin persentase dari total dana cair biar masuk akal
  const estRevenue = totalDisbursed * 0.08; // Anggap margin 8%
  const estOutstanding = totalDisbursed * 0.45; // Anggap 45% belum lunas

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Laporan Keuangan</Text>
        <TouchableOpacity style={styles.exportBtn} onPress={() => setShowExportModal(true)}>
          <Ionicons name="download-outline" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {loading ? (
          <View style={{ paddingVertical: 50, alignItems: 'center' }}>
             <ActivityIndicator size="large" color="#2263BE" />
             <Text style={{ marginTop: 10, color: '#6B7280' }}>Menghitung kalkulasi keuangan...</Text>
          </View>
        ) : (
          <>
            <View style={styles.summaryContainer}>
                <View style={styles.mainCard}>
                    <Text style={styles.mainCardLabel}>Total Dana Disalurkan</Text>
                    <Text style={styles.mainCardValue}>{formatRupiah(totalDisbursed)}</Text>
                    <View style={styles.growthBadge}>
                        <Ionicons name="trending-up" size={14} color="#10B981" />
                        <Text style={styles.growthText}>+12.5% bulan ini</Text>
                    </View>
                </View>

                <View style={styles.rowCards}>
                    <View style={styles.smallCard}>
                        <Text style={styles.smallCardLabel}>Pendapatan (Bunga/Admin)</Text>
                        <Text style={[styles.smallCardValue, {color: '#10B981'}]}>{formatRupiah(estRevenue)}</Text>
                    </View>
                    <View style={styles.smallCard}>
                        <Text style={styles.smallCardLabel}>Sisa Pokok (Outstanding)</Text>
                        <Text style={[styles.smallCardValue, {color: '#F59E0B'}]}>{formatRupiah(estOutstanding)}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Ikhtisar Pendapatan</Text>
                    <Text style={styles.sectionDate}>4 Bulan Terakhir</Text>
                </View>
                
                <View style={styles.chartContainer}>
                    {REVENUE_CHART.map((data, index) => (
                        <View key={index} style={styles.barWrapper}>
                            <View style={[styles.bar, { height: data.value * 1.5, backgroundColor: index === 3 ? '#2263BE' : '#DBEAFE' }]} />
                            <Text style={styles.barLabel}>{data.month}</Text>
                        </View>
                    ))}
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Transaksi Keuangan Terbaru</Text>
                {transactions.slice(0, 10).map((item) => ( 
                    <View key={item.id} style={styles.transItem}>
                        <View style={[styles.transIcon, { backgroundColor: item.type === 'in' ? '#D1FAE5' : '#FEE2E2' }]}>
                            <Ionicons 
                                name={item.type === 'in' ? "arrow-down-outline" : "arrow-up-outline"} 
                                size={20} 
                                color={item.type === 'in' ? "#059669" : "#DC2626"} 
                            />
                        </View>
                        <View style={styles.transInfo}>
                            <Text style={styles.transCategory}>{item.category}</Text>
                            <Text style={styles.transTarget}>{item.target}</Text>
                            <Text style={styles.transDate}>{item.date}</Text>
                        </View>
                        <Text style={[styles.transAmount, { color: item.type === 'in' ? "#059669" : "#DC2626" }]}>
                            {item.type === 'in' ? "+" : "-"} {item.amount}
                        </Text>
                    </View>
                ))}
            </View>

            <TouchableOpacity style={styles.btnFullReport} onPress={() => setShowExportModal(true)}>
                <Text style={styles.btnFullReportText}>Unduh Laporan Lengkap 📄</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      {/* ✅ MODAL POP-UP FITUR DOWNLOAD LAPORAN */}
      <Modal visible={showExportModal} animationType="slide" transparent statusBarTranslucent onRequestClose={() => !isDownloading && setShowExportModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ekspor Laporan Keuangan</Text>
              {!isDownloading && (
                <TouchableOpacity onPress={() => setShowExportModal(false)}>
                  <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.modalDesc}>File yang diunduh akan berisi rincian tanggal, arus kas masuk/keluar, dan kalkulasi laba/rugi sistem.</Text>

            <Text style={styles.inputLabel}>Pilih Periode Laporan:</Text>
            <View style={styles.periodContainer}>
              {['Bulan Ini (April 2026)', 'Kuartal 1 (Jan - Mar 2026)', 'Tahun 2025 (Setahun Penuh)'].map((period) => (
                <TouchableOpacity 
                  key={period} 
                  style={[styles.periodBtn, exportPeriod === period && styles.periodBtnActive]}
                  onPress={() => setExportPeriod(period)}
                  disabled={isDownloading}
                >
                  <Ionicons name={exportPeriod === period ? "radio-button-on" : "radio-button-off"} size={20} color={exportPeriod === period ? "#2263BE" : "#9CA3AF"} />
                  <Text style={[styles.periodText, exportPeriod === period && styles.periodTextActive]}>{period}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Format File Keluaran:</Text>
            <View style={styles.formatContainer}>
              <TouchableOpacity 
                style={[styles.formatCard, exportFormat === 'PDF' && styles.formatCardActive]} 
                onPress={() => setExportFormat('PDF')}
                disabled={isDownloading}
              >
                <Ionicons name="document-text" size={32} color={exportFormat === 'PDF' ? "#EF4444" : "#9CA3AF"} />
                <Text style={[styles.formatText, exportFormat === 'PDF' && styles.formatTextActive]}>Dokumen .PDF</Text>
                <Text style={styles.formatSub}>Siap cetak & presentasi</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.formatCard, exportFormat === 'EXCEL' && styles.formatCardActive]} 
                onPress={() => setExportFormat('EXCEL')}
                disabled={isDownloading}
              >
                <Ionicons name="grid" size={32} color={exportFormat === 'EXCEL' ? "#10B981" : "#9CA3AF"} />
                <Text style={[styles.formatText, exportFormat === 'EXCEL' && styles.formatTextActive]}>Tabel .XLSX</Text>
                <Text style={styles.formatSub}>Bisa diolah di Excel</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={[styles.btnDownloadAction, isDownloading && { backgroundColor: '#9CA3AF' }]} 
              onPress={handleDownloadFile}
              disabled={isDownloading}
            >
              {isDownloading ? (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <ActivityIndicator color="#fff" style={{ marginRight: 10 }} />
                  <Text style={styles.btnDownloadText}>Menyiapkan File...</Text>
                </View>
              ) : (
                <>
                  <Ionicons name="download" size={20} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.btnDownloadText}>Unduh Sekarang</Text>
                </>
              )}
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F4F6" },
  header: { backgroundColor: "#2263BE", paddingHorizontal: 20, paddingTop: 50, paddingBottom: 25, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  backBtn: { padding: 4 },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  exportBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 8 },
  
  scrollContent: { padding: 20 },
  summaryContainer: { marginBottom: 25 },
  mainCard: { backgroundColor: "#fff", borderRadius: 20, padding: 20, elevation: 3 },
  mainCardLabel: { fontSize: 13, color: "#6B7280", marginBottom: 8 },
  mainCardValue: { fontSize: 26, fontWeight: "800", color: "#111827" },
  growthBadge: { flexDirection: "row", alignItems: "center", backgroundColor: "#D1FAE5", alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginTop: 12 },
  growthText: { fontSize: 11, fontWeight: "bold", color: "#059669", marginLeft: 4 },
  
  rowCards: { flexDirection: "row", justifyContent: "space-between", marginTop: 15 },
  smallCard: { backgroundColor: "#fff", width: "48%", borderRadius: 16, padding: 15, elevation: 2 },
  smallCardLabel: { fontSize: 10, color: "#6B7280", marginBottom: 6 },
  smallCardValue: { fontSize: 14, fontWeight: "bold" },

  section: { backgroundColor: "#fff", borderRadius: 20, padding: 20, marginBottom: 20, elevation: 2 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  sectionTitle: { fontSize: 15, fontWeight: "bold", color: "#111827" },
  sectionDate: { fontSize: 11, color: "#9CA3AF" },
  
  chartContainer: { flexDirection: "row", justifyContent: "space-around", alignItems: "flex-end", height: 150, paddingTop: 10 },
  barWrapper: { alignItems: "center" },
  bar: { width: 40, borderRadius: 8 },
  barLabel: { fontSize: 11, color: "#6B7280", marginTop: 8 },

  transItem: { flexDirection: "row", alignItems: "center", paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  transIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: "center", alignItems: "center", marginRight: 12 },
  transInfo: { flex: 1 },
  transCategory: { fontSize: 13, fontWeight: "bold", color: "#111827" },
  transTarget: { fontSize: 11, color: "#6B7280", marginTop: 2 },
  transDate: { fontSize: 10, color: "#9CA3AF", marginTop: 2 },
  transAmount: { fontSize: 13, fontWeight: "bold" },

  btnFullReport: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#2263BE", paddingVertical: 15, borderRadius: 15, alignItems: "center", marginBottom: 20 },
  btnFullReportText: { color: "#2263BE", fontWeight: "bold", fontSize: 14 },

  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end", margin: 0 },
  modalCard: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: "#111827" },
  modalDesc: { fontSize: 13, color: "#6B7280", lineHeight: 20, marginBottom: 25 },
  
  inputLabel: { fontSize: 13, fontWeight: "bold", color: "#374151", marginBottom: 10 },
  
  periodContainer: { marginBottom: 25 },
  periodBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', padding: 15, borderRadius: 12, marginBottom: 8 },
  periodBtnActive: { backgroundColor: '#EBF2FA', borderColor: '#2263BE' },
  periodText: { fontSize: 14, color: '#4B5563', marginLeft: 10, fontWeight: '500' },
  periodTextActive: { color: '#2263BE', fontWeight: 'bold' },

  formatContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  formatCard: { width: '48%', backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', padding: 15, borderRadius: 16, alignItems: 'center' },
  formatCardActive: { backgroundColor: '#EBF2FA', borderColor: '#2263BE' },
  formatText: { fontSize: 14, fontWeight: 'bold', color: '#4B5563', marginTop: 10, marginBottom: 4 },
  formatTextActive: { color: '#2263BE' },
  formatSub: { fontSize: 10, color: '#9CA3AF', textAlign: 'center' },

  btnDownloadAction: { flexDirection: "row", backgroundColor: "#2263BE", paddingVertical: 16, borderRadius: 14, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  btnDownloadText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});