import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, Stack } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// --- TEMA WARNA ---
const C = {
  primary: "#2862B8",
  primaryDark: "#1A4E99",
  primaryLight: "#EBF2FA",
  dark: "#1A202C",
  mid: "#3B5270",
  gray: "#6B7FA0",
  grayDark: "#4B5563",
  border: "#E2E8F0",
  bg: "#F8FAFC",
  white: "#FFFFFF",
  green: "#10B981",
  greenLight: "#ECFDF5",
};

export default function SyaratKetentuan() {
  const [readPct, setReadPct] = useState<number>(0);
  const [agreed, setAgreed] = useState<boolean>(false);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);

  const handleScroll = (event: any) => {
    const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent;
    if (contentSize.height <= layoutMeasurement.height) {
      setReadPct(100);
      return;
    }
    const progress = (contentOffset.y / (contentSize.height - layoutMeasurement.height)) * 100;
    setReadPct(Math.min(Math.max(Math.round(progress), 0), 100));
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* ══ HEADER ══════════════════════════════════════════ */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => (router as any).back()}>
            <Ionicons name="chevron-back" size={28} color={C.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Syarat & Ketentuan</Text>
          <View style={{ width: 28 }} />
        </View>
      </View>

      {/* ══ KONTEN SCROLL LEGAL PARAGRAPH ═══════════════════ */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={true}
      >
        <View style={styles.documentHeader}>
          <Text style={styles.docTitle}>Perjanjian Layanan Pembiayaan Medis CARESIO</Text>
          <Text style={styles.docDate}>Pembaruan Terakhir: 11 Mei 2026</Text>
        </View>

        <Text style={styles.paragraph}>
          Selamat datang di platform CARESIO. Dokumen Syarat dan Ketentuan ini merupakan bentuk perjanjian sah dan mengikat secara hukum antara Anda sebagai ("Pengguna" atau "Peminjam") dan PT Caresio Digital Nusantara sebagai penyedia platform layanan pembiayaan kesehatan ("CARESIO"). Dengan mencentang kotak persetujuan, mengakses, atau menggunakan layanan CARESIO, Anda menyatakan bahwa Anda telah membaca, memahami, dan menyetujui seluruh isi dari Syarat dan Ketentuan ini serta Kebijakan Privasi CARESIO. Pengguna yang tidak menyetujui Syarat dan Ketentuan ini diharapkan untuk tidak menggunakan layanan aplikasi kami.
        </Text>

        <Text style={styles.sectionTitle}>Pasal 1. Layanan Pembiayaan Utama</Text>
        <Text style={styles.paragraph}>
          CARESIO adalah fasilitas pembiayaan khusus untuk keperluan kesehatan dan tindakan medis. Layanan ini memungkinkan Pengguna untuk mendapatkan fasilitas limit pembiayaan hingga Rp 50.000.000 (Lima Puluh Juta Rupiah) yang pencairannya akan ditransfer secara LANGSUNG oleh pihak CARESIO ke rekening Rumah Sakit Rekanan (Mitra RS). Fasilitas pembiayaan ini meliputi operasi, rawat inap, kemoterapi, perawatan ICU/ICCU, serta tindakan medis lain yang disetujui. Dana pembiayaan dari CARESIO tidak dapat dicairkan dalam bentuk uang tunai ke rekening pribadi Pengguna dalam situasi dan kondisi apa pun guna memastikan dana digunakan tepat sasaran.
        </Text>

        <Text style={styles.sectionTitle}>Pasal 2. Aset Jaminan (Agunan)</Text>
        <Text style={styles.paragraph}>
          Untuk pengajuan pembiayaan tertentu, CARESIO mensyaratkan agunan berupa aset non-likuid milik Peminjam atau Pihak Penjamin. Aset yang dapat diterima meliputi tanah dan/atau bangunan dengan bukti kepemilikan Sertifikat Hak Milik (SHM) atau Hak Guna Bangunan (HGB) yang sah, serta kendaraan bermotor dengan Buku Pemilik Kendaraan Bermotor (BPKB) yang sah. Peminjam memberikan wewenang kepada CARESIO untuk memverifikasi keabsahan dokumen agunan tersebut ke instansi terkait.
        </Text>

        <Text style={styles.sectionTitle}>Pasal 3. Bunga, Tenor, dan Biaya Layanan</Text>
        <Text style={styles.paragraph}>
          Setiap pengajuan yang disetujui akan dikenakan suku bunga tetap (Flat Rate) sebesar 2% (dua persen) per bulan dari total nilai pokok pinjaman. Tenor pelunasan yang tersedia adalah 12 (dua belas) bulan hingga 60 (enam puluh) bulan. Tagihan bulanan Anda merupakan akumulasi dari pembagian pokok pinjaman ditambah dengan persentase bunga tersebut. Kami tidak memungut biaya provisi, biaya administrasi, atau biaya terselubung lainnya di luar rincian yang telah disetujui pada saat penandatanganan pengajuan.
        </Text>

        <Text style={styles.sectionTitle}>Pasal 4. Mekanisme Limit Dinamis dan Skor Kredit</Text>
        <Text style={styles.paragraph}>
          Setiap Pengguna yang lolos verifikasi dasar akan mendapatkan limit awal yang bersifat dinamis. Ketika Anda memiliki pinjaman berjalan, limit akan dikurangi sesuai dengan plafon pokok yang dicairkan. CARESIO menerapkan sistem Credit Scoring mandiri di mana setiap pelunasan yang dilakukan tepat waktu (sebelum tanggal jatuh tempo) akan memberikan Anda poin kredit positif. Poin ini dapat memicu kenaikan limit otomatis (Limit Reward) sebesar Rp 2.000.000 (Dua Juta Rupiah) pada akun Anda setelah pinjaman dinyatakan lunas.
        </Text>

        <Text style={styles.sectionTitle}>Pasal 5. Kewajiban Peminjam, Keterlambatan, dan Denda</Text>
        <Text style={styles.paragraph}>
          Pengguna wajib memberikan data dan dokumen yang benar, lengkap, dan tidak menyesatkan, serta membayar tagihan cicilan selambat-lambatnya pada tanggal jatuh tempo yang tertera pada aplikasi. Keterlambatan pembayaran akan dikenakan denda harian sebesar 0.1% (nol koma satu persen) dari total tagihan tertunggak, yang akan terus berakumulasi hingga batas maksimal yang ditentukan oleh regulasi OJK. CARESIO berhak membekukan sementara akun dan limit Anda (Status: Diblokir) apabila terjadi keterlambatan pembayaran lebih dari 30 (tiga puluh) hari kalender.
        </Text>

        <Text style={styles.sectionTitle}>Pasal 6. Privasi dan Keamanan Rekam Medis</Text>
        <Text style={styles.paragraph}>
          CARESIO sangat menghormati privasi Anda. Pengumpulan data berupa identitas kependudukan, dokumen aset, dan surat keterangan tindakan medis dari Rumah Sakit digunakan semata-mata untuk keperluan verifikasi Know Your Customer (KYC) dan mitigasi risiko pembiayaan. CARESIO menerapkan standar keamanan enkripsi tingkat tinggi dan menjamin bahwa seluruh data medis Anda bersifat rahasia, serta tidak akan diperjualbelikan kepada pihak ketiga untuk tujuan pemasaran, sesuai dengan kepatuhan penuh terhadap UU Perlindungan Data Pribadi (UU PDP) No. 27 Tahun 2022.
        </Text>

        <Text style={styles.sectionTitle}>Pasal 7. Penyelesaian Sengketa</Text>
        <Text style={styles.paragraph}>
          Segala bentuk perselisihan atau sengketa yang timbul dari pelaksanaan Syarat dan Ketentuan ini akan diselesaikan terlebih dahulu secara musyawarah untuk mufakat dalam jangka waktu 30 (tiga puluh) hari kalender. Apabila tidak tercapai kesepakatan, maka kedua belah pihak sepakat untuk menyelesaikan sengketa tersebut melalui yurisdiksi Pengadilan Negeri Tasikmalaya, Jawa Barat. CARESIO sewaktu-waktu berhak mengubah, menambah, atau menghapus ketentuan dalam perjanjian ini dengan pemberitahuan sebelumnya.
        </Text>

        <View style={styles.footerSpacing} />
      </ScrollView>

      {/* ══ STICKY FOOTER ════════════════════════════════════════ */}
      <View style={styles.footer}>
        {readPct < 85 && (
           <View style={{alignItems: 'center', marginBottom: 10}}>
              <Text style={{fontSize: 12, color: C.gray}}>↓ Scroll ke bawah untuk menyetujui ({readPct}%)</Text>
           </View>
        )}

        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.checkboxRow, agreed && styles.checkboxRowActive]}
          onPress={() => {
            if (readPct >= 85 || agreed) {
              setAgreed(!agreed);
            } else {
              Alert.alert("Perhatian", "Mohon scroll dan baca dokumen syarat & ketentuan hingga bagian bawah terlebih dahulu untuk mengaktifkan persetujuan.");
            }
          }}
        >
          <View style={[styles.checkbox, agreed && styles.checkboxActive]}>
            {agreed && <Ionicons name="checkmark" size={16} color={C.white} />}
          </View>
          <Text style={[styles.checkboxText, agreed && { color: C.green, fontWeight: "bold" }]}>
            Saya telah membaca, memahami, dan menyetujui seluruh <Text style={{ fontWeight: "bold" }}>Syarat & Ketentuan</Text> serta <Text style={{ fontWeight: "bold" }}>Kebijakan Privasi</Text> CARESIO.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.submitBtn, !agreed && styles.submitBtnDisabled]}
          disabled={!agreed}
          onPress={() => setShowConfirm(true)}
        >
          <Text style={styles.submitBtnText}>Setuju & Lanjutkan Pengajuan</Text>
        </TouchableOpacity>
      </View>

      {/* ══ MODAL KONFIRMASI ═════════════════════════════════════ */}
      <Modal visible={showConfirm} transparent animationType="fade" statusBarTranslucent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            
            <View style={styles.modalIconWrap}>
              <Ionicons name="checkmark-circle" size={60} color={C.green} />
            </View>
            <Text style={styles.modalTitle}>Konfirmasi Persetujuan</Text>
            <Text style={styles.modalDesc}>
              Dengan melanjutkan, Anda menyatakan telah memahami dan mengikatkan diri secara hukum terhadap seluruh Syarat & Ketentuan CARESIO.
            </Text>

            <TouchableOpacity
              style={styles.modalBtnPrimary}
              onPress={async () => {
                setShowConfirm(false);
                await AsyncStorage.setItem("status_pengajuan_baru", "1");
                (router as any).replace("/Cpinjam/tagihan-saya");
              }}
            >
              <Text style={styles.modalBtnPrimaryText}>Ya, Kirim Pengajuan</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalBtnSecondary}
              onPress={() => setShowConfirm(false)}
            >
              <Text style={styles.modalBtnSecondaryText}>Batal</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ══════════════════════════════════════════════════════════════
// STYLING CSS
// ══════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { backgroundColor: C.primary, paddingTop: 50, paddingBottom: 20, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  headerTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20 },
  headerTitle: { fontSize: 20, fontWeight: "bold", color: C.white },
  scrollContent: { padding: 24, paddingBottom: 60, backgroundColor: C.white, margin: 16, borderRadius: 12, elevation: 2, shadowColor: C.dark, shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  documentHeader: { marginBottom: 25, borderBottomWidth: 2, borderBottomColor: C.primary, paddingBottom: 15 },
  docTitle: { fontSize: 20, fontWeight: "900", color: C.dark, lineHeight: 28, marginBottom: 8 },
  docDate: { fontSize: 12, color: C.gray, fontWeight: "600", fontStyle: "italic" },
  sectionTitle: { fontSize: 15, fontWeight: "800", color: C.dark, marginTop: 25, marginBottom: 10 },
  paragraph: { fontSize: 13, color: C.grayDark, lineHeight: 22, textAlign: "justify", letterSpacing: 0.2 },
  footerSpacing: { height: 20 },
  footer: { backgroundColor: C.white, padding: 20, paddingBottom: Platform.OS === 'ios' ? 30 : 20, borderTopWidth: 1, borderTopColor: C.border, elevation: 15, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: -4 } },
  checkboxRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, backgroundColor: C.bg, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: C.border, marginBottom: 16 },
  checkboxRowActive: { backgroundColor: C.greenLight, borderColor: "#A7F3D0" },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: C.primary, alignItems: "center", justifyContent: "center", marginTop: 2 },
  checkboxActive: { backgroundColor: C.green, borderColor: C.green },
  checkboxText: { flex: 1, fontSize: 13, color: C.mid, lineHeight: 20 },
  submitBtn: { backgroundColor: C.primary, padding: 16, borderRadius: 12, alignItems: "center" },
  submitBtnDisabled: { backgroundColor: "#94A3B8" },
  submitBtnText: { color: C.white, fontSize: 16, fontWeight: "bold" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center", paddingHorizontal: 24 },
  modalContent: { backgroundColor: C.white, borderRadius: 24, padding: 24, alignItems: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.25, shadowRadius: 20, elevation: 10 },
  modalIconWrap: { marginBottom: 12 },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: C.dark, marginBottom: 8, textAlign: "center" },
  modalDesc: { fontSize: 14, color: C.gray, textAlign: "center", lineHeight: 22, marginBottom: 24 },
  modalBtnPrimary: { width: "100%", backgroundColor: C.primary, paddingVertical: 16, borderRadius: 12, alignItems: "center", marginBottom: 12 },
  modalBtnPrimaryText: { color: C.white, fontSize: 16, fontWeight: "bold" },
  modalBtnSecondary: { width: "100%", paddingVertical: 16, borderRadius: 12, alignItems: "center" },
  modalBtnSecondaryText: { color: C.grayDark, fontSize: 16, fontWeight: "bold" },
});