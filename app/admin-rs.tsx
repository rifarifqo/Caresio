import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const INITIAL_DATA = [
  { 
    id: '1', 
    name: 'Budi Santoso', 
    medicalService: 'Operasi Apendistis',
    date: '01 Mei 2026',
    estimatedCost: 'Rp 8.500.000',
    status: 'Perlu Verifikasi RS', 
    patientId: 'P-88219',
    notes: 'Mohon kroscek tindakan medis dengan rekam medis RS.'
  },
  { 
    id: '2', 
    name: 'Siti Aminah', 
    medicalService: 'Persalinan Caesar',
    date: '30 Apr 2026',
    estimatedCost: 'Rp 12.000.000',
    status: 'Menunggu Cair', 
    patientId: 'P-88215',
    notes: '-'
  },
  { 
    id: '3', 
    name: 'Ahmad Wijaya', 
    medicalService: 'Rawat Inap Tipes',
    date: '28 Apr 2026',
    estimatedCost: 'Rp 4.200.000',
    status: 'Dana Telah Cair', 
    patientId: 'P-88102',
    notes: '-'
  }
];

export default function AdminRSDashboard() {
  const [listPasien, setListPasien] = useState(INITIAL_DATA);
  const [selectedPasien, setSelectedPasien] = useState<any>(null);
  const [activePage, setActivePage] = useState<'DASHBOARD' | 'INBOX'>('DASHBOARD');

  // FUNGSI UNTUK MENDAPATKAN TANGGAL SEKARANG (INDONESIA)
  const getTodayDate = () => {
    const date = new Date();
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const listInbox = listPasien.filter(p => p.status === 'Perlu Verifikasi RS');
  const totalCair = listPasien
    .filter(p => p.status === 'Dana Telah Cair')
    .reduce((acc, curr) => acc + parseInt(curr.estimatedCost.replace(/[^0-9]/g, '')), 0);

  const handleVerifyAction = (pasien: any) => {
    Alert.alert(
      "Konfirmasi Validasi",
      `Apakah data medis ${pasien.name} sudah sesuai? Status akan berubah menjadi 'Menunggu Cair'.`,
      [
        { text: "Cek Lagi", style: "cancel" },
        { 
          text: "Ya, Sesuai", 
          onPress: () => {
            setListPasien(prev => prev.map(p => 
              p.id === pasien.id ? { ...p, status: 'Menunggu Cair' } : p
            ));
            setSelectedPasien(null);
            Alert.alert("Berhasil", "Status diperbarui ke Menunggu Cair.");
            if (activePage === 'INBOX' && listInbox.length === 1) {
              setActivePage('DASHBOARD');
            }
          } 
        }
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert("Keluar", "Anda akan keluar dari Portal Admin.", [
      { text: "Batal" },
      { text: "Keluar", style: "destructive", onPress: () => router.replace("/login" as any) }
    ]);
  };

  // --- HALAMAN INBOX ---
  const renderInboxPage = () => (
    <View style={{ flex: 1 }}>
      <View style={[styles.header, { paddingBottom: 25 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => setActivePage('DASHBOARD')} style={styles.closeBtn}>
            <Ionicons name="close-circle" size={32} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1, marginLeft: 5 }}>
            <Text style={styles.dateText}>{getTodayDate()}</Text>
            <Text style={styles.headerSubtitle}>Antrean Verifikasi</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {listInbox.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="mail-open-outline" size={80} color="#CBD5E1" />
            <Text style={styles.emptyText}>Tidak ada permintaan verifikasi baru.</Text>
            <TouchableOpacity onPress={() => setActivePage('DASHBOARD')} style={{marginTop: 20}}>
                <Text style={{color: '#2263BE', fontWeight: 'bold'}}>Kembali ke Dashboard</Text>
            </TouchableOpacity>
          </View>
        ) : (
          listInbox.map(item => (
            <PatientItem key={item.id} item={item} onPress={() => setSelectedPasien(item)} />
          ))
        )}
      </ScrollView>
    </View>
  );

  // --- HALAMAN DASHBOARD UTAMA ---
  const renderDashboardPage = () => (
    <View style={{ flex: 1 }}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.hospitalIcon}>
            <Ionicons name="business" size={20} color="#2263BE" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.dateText}>{getTodayDate()}</Text>
            <Text style={styles.headerSubtitle}>RS Jasa Kartini</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.statsRow}>
          <TouchableOpacity 
            style={[styles.statCard, { borderBottomColor: '#F59E0B' }]} 
            onPress={() => setActivePage('INBOX')}
            activeOpacity={0.8}
          >
            <View style={styles.statHeader}>
                <Ionicons name="mail-unread" size={20} color="#F59E0B" />
                <Ionicons name="arrow-forward" size={16} color="#CBD5E1" />
            </View>
            <Text style={[styles.statValue, { color: '#F59E0B' }]}>{listInbox.length}</Text>
            <Text style={styles.statLabel}>Inbox Verifikasi</Text>
          </TouchableOpacity>

          <View style={[styles.statCard, { borderBottomColor: '#10B981' }]}>
            <Ionicons name="cash" size={20} color="#10B981" />
            <Text style={[styles.statValue, { color: '#10B981' }]}>{(totalCair/1000000).toFixed(1)} Jt</Text>
            <Text style={styles.statLabel}>Total Terbayar</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Riwayat Semua Pasien</Text>
        {listPasien.map(item => (
          <PatientItem key={item.id} item={item} onPress={() => setSelectedPasien(item)} />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      {activePage === 'DASHBOARD' ? renderDashboardPage() : renderInboxPage()}

      {/* MODAL DETAIL */}
      <Modal visible={!!selectedPasien} animationType="slide" transparent statusBarTranslucent>
        <View style={styles.modalOverlay}>
          {selectedPasien && (
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Detail Pasien</Text>
                <TouchableOpacity onPress={() => setSelectedPasien(null)}>
                  <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>
              <View style={styles.notesBox}>
                <Text style={styles.notesLabel}>Catatan Admin Inti:</Text>
                <Text style={styles.notesContent}>"{selectedPasien.notes}"</Text>
              </View>
              <DataInfo label="Nama Lengkap" value={selectedPasien.name} />
              <DataInfo label="Tindakan" value={selectedPasien.medicalService} />
              <DataInfo label="Estimasi Tagihan" value={selectedPasien.estimatedCost} isBold color="#2263BE" />
              <View style={{ marginTop: 30 }}>
                {selectedPasien.status === 'Perlu Verifikasi RS' ? (
                  <TouchableOpacity style={styles.btnAction} onPress={() => handleVerifyAction(selectedPasien)}>
                    <Text style={styles.btnActionText}>Konfirmasi Data Benar</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.btnLocked}>
                    <Ionicons name="checkmark-circle" size={20} color="#9CA3AF" />
                    <Text style={styles.btnLockedText}>Sudah Diverifikasi</Text>
                  </View>
                )}
              </View>
            </View>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function PatientItem({ item, onPress }: any) {
  const getStatusStyle = () => {
    if (item.status === 'Perlu Verifikasi RS') return { bg: '#FEF3C7', txt: '#D97706' };
    if (item.status === 'Dana Telah Cair') return { bg: '#D1FAE5', txt: '#059669' };
    return { bg: '#DBEAFE', txt: '#2563EB' }; 
  };
  const style = getStatusStyle();
  return (
    <TouchableOpacity style={styles.pCard} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.pHeader}>
        <View>
          <Text style={styles.pName}>{item.name}</Text>
          <Text style={styles.pId}>ID: {item.patientId}</Text>
        </View>
        <View style={[styles.pBadge, { backgroundColor: style.bg }]}>
          <Text style={[styles.pBadgeText, { color: style.txt }]}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.pDivider} />
      <View style={styles.pFooter}>
        <Text style={styles.pService}>{item.medicalService}</Text>
        <Text style={styles.pCost}>{item.estimatedCost}</Text>
      </View>
    </TouchableOpacity>
  );
}

function DataInfo({ label, value, isBold, color }: any) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, isBold && { fontWeight: 'bold' }, color && { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  header: { backgroundColor: "#2263BE", paddingHorizontal: 20, paddingTop: 50, paddingBottom: 40, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  headerTop: { flexDirection: "row", alignItems: "center" },
  closeBtn: { marginRight: 8 },
  hospitalIcon: { width: 35, height: 35, borderRadius: 8, backgroundColor: "#fff", justifyContent: "center", alignItems: "center", marginRight: 12 },
  dateText: { color: "#EBF2FA", fontSize: 12, fontWeight: "500", marginBottom: 2 },
  headerSubtitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  logoutBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 10 },
  scrollContent: { padding: 20 },
  statsRow: { flexDirection: "row", justifyContent: "space-between", gap: 15, marginBottom: 25 },
  statCard: { flex: 1, backgroundColor: "#fff", padding: 18, borderRadius: 20, elevation: 3, borderBottomWidth: 4 },
  statHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  statValue: { fontSize: 26, fontWeight: "bold" },
  statLabel: { fontSize: 11, color: "#6B7280", marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#111827", marginBottom: 15 },
  pCard: { backgroundColor: "#fff", borderRadius: 20, padding: 18, marginBottom: 15, elevation: 2, borderWidth: 1, borderColor: '#F1F5F9' },
  pHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  pName: { fontSize: 16, fontWeight: 'bold', color: '#1E293B' },
  pId: { fontSize: 11, color: '#94A3B8' },
  pBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  pBadgeText: { fontSize: 9, fontWeight: 'bold' },
  pDivider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 12 },
  pFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pService: { fontSize: 13, color: '#475569', flex: 1 },
  pCost: { fontSize: 15, fontWeight: 'bold', color: '#2263BE' },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end" },
  modalCard: { backgroundColor: "#fff", borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, height: "65%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: "bold" },
  notesBox: { backgroundColor: '#F8FAFC', padding: 15, borderRadius: 15, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 20 },
  notesLabel: { fontSize: 10, fontWeight: 'bold', color: '#94A3B8', marginBottom: 5 },
  notesContent: { fontSize: 13, color: '#475569', fontStyle: 'italic' },
  infoRow: { marginBottom: 15 },
  infoLabel: { fontSize: 12, color: '#94A3B8' },
  infoValue: { fontSize: 16, color: '#1E293B' },
  btnAction: { backgroundColor: '#2263BE', padding: 18, borderRadius: 15, alignItems: 'center' },
  btnActionText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  btnLocked: { backgroundColor: '#F1F5F9', padding: 18, borderRadius: 15, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 10 },
  btnLockedText: { color: '#94A3B8', fontWeight: 'bold' },
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyText: { marginTop: 20, color: '#94A3B8', fontSize: 14 }
});